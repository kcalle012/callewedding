require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const bodyParser = require('body-parser');
const Busboy = require('busboy');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const spotify = require('./spotify');
const { sendRsvpConfirmation } = require('./rsvpEmail');

const app = express();
const PORT = process.env.PORT || 5002;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

// Enable CORS for communication with the frontend
// In development, allow any localhost origin to avoid port-mismatch issues
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === CORS_ORIGIN || /^http:\/\/localhost(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: origin ${origin} not allowed`));
    }
  },
}));
app.use(bodyParser.json()); // Parse JSON body for blessings

// Validate required environment variables
if (!process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
  console.error('ERROR: GOOGLE_SERVICE_ACCOUNT_JSON environment variable is required');
  console.error('Please set it in your .env file. See .env.example for reference.');
  process.exit(1);
}

if (!process.env.GOOGLE_DRIVE_FOLDER_ID) {
  console.error('ERROR: GOOGLE_DRIVE_FOLDER_ID environment variable is required');
  console.error('Please set it in your .env file. See .env.example for reference.');
  process.exit(1);
}

if (!process.env.GOOGLE_SPREADSHEET_ID) {
  console.error('ERROR: GOOGLE_SPREADSHEET_ID environment variable is required');
  console.error('Please set it in your .env file. See .env.example for reference.');
  process.exit(1);
}

// Google Auth setup
let credentials;
try {
  credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
} catch (error) {
  console.error('ERROR: Failed to parse GOOGLE_SERVICE_ACCOUNT_JSON');
  console.error('Please ensure it is a valid JSON string in your .env file.');
  process.exit(1);
}

const auth = new google.auth.GoogleAuth({
  credentials: credentials,
  scopes: [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/spreadsheets',
  ],
});

const drive = google.drive({ version: 'v3', auth });
const sheets = google.sheets({ version: 'v4', auth });

// Google Drive and Sheets configuration
const FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;
const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;

// Upload files to Google Drive
app.post('/upload', (req, res) => {
  const busboy = Busboy({ headers: req.headers });
  const fileIds = [];
  const uploadPromises = [];

  req.pipe(busboy);

  busboy.on('file', (fieldname, file, fileDetails, encoding, mimetype) => {
    const uploadPromise = new Promise((resolve, reject) => {
      const filename = fileDetails?.filename || `unknown_${Date.now()}`;
      console.log('Received file:', { fieldname, filename, encoding, mimetype });

      const tempFilePath = path.join(__dirname, 'uploads', filename);
      const writeStream = fs.createWriteStream(tempFilePath);
      file.pipe(writeStream);

      file.on('end', async () => {
        try {
          const fileMetadata = {
            name: filename,
            parents: [FOLDER_ID],
          };
          const media = {
            mimeType: mimetype || 'application/octet-stream',
            body: fs.createReadStream(tempFilePath),
          };
          const response = await drive.files.create({
            resource: fileMetadata,
            media: media,
            fields: 'id',
          });

          fileIds.push(response.data.id);
          console.log(`File uploaded: ${filename} (ID: ${response.data.id})`);
          fs.unlinkSync(tempFilePath);
          resolve();
        } catch (error) {
          console.error(`Error uploading file ${filename}:`, error.message);
          reject(error);
        }
      });

      file.on('error', (error) => {
        console.error(`Error processing file ${filename}:`, error.message);
        reject(error);
      });
    });

    uploadPromises.push(uploadPromise);
  });

  busboy.on('finish', () => {
    Promise.all(uploadPromises)
      .then(() => {
        console.log('All files processed.');
        res.status(200).json({
          success: true,
          message: fileIds.length
            ? `Files uploaded successfully!`
            : 'No files were uploaded.',
          fileIds,
        });
      })
      .catch((error) => {
        console.error('Error processing files:', error.message);
        res.status(500).json({ success: false, message: 'File upload failed' });
      });
  });

  req.on('error', (err) => {
    console.error('Request error:', err.message);
    res.status(500).json({ success: false, message: 'File upload failed' });
  });
});

// Submit blessings to Google Sheets
app.post('/submit-blessing', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res
      .status(400)
      .json({ success: false, message: 'All fields are required.' });
  }

  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Sheet1!A1:D1',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[name, email, message, new Date().toLocaleString()]],
      },
    });

    res.status(200).json({ success: true, message: 'Blessing submitted successfully!' });
  } catch (error) {
    console.error('Error submitting blessing:', error.message);
    res.status(500).json({ success: false, message: 'Failed to submit blessing.' });
  }
});

// ============================================================
// RSVP — Guest list lookup
// Sheet "GuestList" columns: A=Email, B=Names (comma-separated)
// e.g.  john@doe.com  |  John Doe, Jane Doe
// ============================================================
app.get('/rsvp/lookup', async (req, res) => {
  const email = (req.query.email || '').trim().toLowerCase();
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'GuestList!A:B',
    });

    const rows = response.data.values || [];
    const match = rows.find(
      (row) => row[0] && row[0].trim().toLowerCase() === email
    );

    if (!match) {
      return res.status(404).json({ success: false, message: 'Email not found on the guest list.' });
    }

    const names = (match[1] || '')
      .split(',')
      .map((n) => n.trim())
      .filter(Boolean);

    return res.json({ success: true, names });
  } catch (error) {
    console.error('Error looking up guest:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to look up guest.' });
  }
});

// ============================================================
// RSVP — Submit attendance
// Upserts sheet "RSVPs": Timestamp | Email | Attending | Declined | Events | Performance |
//   Contact | Song | Song requested by | Dietary | Phone E.164 | Channel | Notify Opt-In
// If a row for this email already exists, it is overwritten.
// ============================================================

// Normalizes the form's country code + phone to E.164 (all numbers are sent by SMS).
// Only +1 (USA) and +593 (Ecuador) are offered by the form.
// Returns { phone: '', channel: '' } if the number can't be normalized.
function normalizePhone(countryCode, contact) {
  const cc = String(countryCode || '').replace(/\D/g, '');
  let digits = String(contact || '').replace(/\D/g, '');
  if (!cc || !digits) return { phone: '', channel: '' };

  if (cc === '593') {
    if (digits.startsWith('593')) digits = digits.slice(3);
    digits = digits.replace(/^0+/, ''); // 09XXXXXXXX -> 9XXXXXXXX
    // Ecuador mobiles are 9 digits starting with 9; anything else can't receive SMS
    return /^9\d{8}$/.test(digits)
      ? { phone: `+593${digits}`, channel: 'sms' }
      : { phone: '', channel: '' };
  }

  if (cc === '1') {
    if (digits.length === 11 && digits.startsWith('1')) digits = digits.slice(1);
    return /^\d{10}$/.test(digits)
      ? { phone: `+1${digits}`, channel: 'sms' }
      : { phone: '', channel: '' };
  }

  return { phone: '', channel: '' };
}

app.post('/rsvp/submit', async (req, res) => {
  const { email, attending, declined, events, performance, countryCode, contact, notifyOptIn, dietaryRestrictions, song, songNote } = req.body;

  if (!email || !Array.isArray(attending) || !Array.isArray(declined)) {
    return res.status(400).json({ success: false, message: 'Invalid payload.' });
  }

  if (song && !(songNote || '').trim()) {
    return res.status(400).json({ success: false, message: 'A note is required when selecting a song.' });
  }

  let spotifyAdded = false;
  let spotifyError = null;

  // If a song was selected, try adding it to the Spotify playlist
  if (song && (song.uri || song.id)) {
    try {
      const trackUri = song.uri || `spotify:track:${song.id}`;
      await spotify.addTrackToPlaylist(trackUri);
      spotifyAdded = true;
      console.log(`Successfully added song ${song.name || trackUri} to Spotify playlist.`);
    } catch (err) {
      console.error('Failed to add song to Spotify playlist:', err.message);
      spotifyError = err.message;
    }
  }

  try {
    const songSummary = song
      ? `${song.name} - ${song.artist}${songNote ? ` (Note: ${songNote})` : ''}${song.externalUrl ? ` [${song.externalUrl}]` : ''}`
      : '';

    // Who/which couple requested the song (guest names on this RSVP, plus email)
    const requesterNames = (attending.length ? attending : declined).join(', ');
    const songRequestedBy = song
      ? `${requesterNames ? `${requesterNames} ` : ''}(${email})`.trim()
      : '';

    // Read all existing rows to find if this email already has an entry
    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'RSVPs!A:M',
    });

    const rows = existing.data.values || [];
    // Row index in the sheet (1-based); row 1 is the header
    const existingRowIndex = rows.findIndex(
      (row) => row[1] && row[1].trim().toLowerCase() === email.trim().toLowerCase()
    );

    const { phone, channel } = normalizePhone(countryCode, contact);
    const newRow = [
      new Date().toLocaleString(),
      email,
      attending.join(', '),
      declined.join(', '),
      Array.isArray(events) ? events.join(', ') : (events || ''),
      performance ? 'Yes' : 'No',
      contact ? `${countryCode || ''} ${contact}`.trim() : '',
      songSummary,
      songRequestedBy,
      (dietaryRestrictions || '').trim(),
      // Leading apostrophe forces text under USER_ENTERED so Sheets keeps the "+"
      phone ? `'${phone}` : '',
      channel,
      notifyOptIn === true ? 'Yes' : 'No',
    ];

    if (existingRowIndex !== -1) {
      // Overwrite the existing row (existingRowIndex is 0-based; sheet rows are 1-based)
      const sheetRow = existingRowIndex + 1;
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `RSVPs!A${sheetRow}:M${sheetRow}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [newRow] },
      });
    } else {
      // No existing entry — append a new row
      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: 'RSVPs!A:M',
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [newRow] },
      });
    }

    // Confirmation email on every RSVP submission where someone is attending.
    // A failed email never fails the RSVP.
    if (attending.length) {
      try {
        const id = await sendRsvpConfirmation({ email: email.trim(), names: attending.join(', ') });
        if (id) console.log(`RSVP confirmation email sent to ${email.trim()} (${id})`);
      } catch (err) {
        console.error(`RSVP confirmation email failed for ${email.trim()}:`, err.message);
      }
    }

    return res.json({
      success: true,
      message: 'RSVP submitted successfully!',
      spotifyAdded,
      spotifyError: spotifyError ? 'Song recorded on RSVP, but Spotify sync failed' : null,
    });
  } catch (error) {
    console.error('Error submitting RSVP:', error.message);
    return res.status(500).json({ success: false, message: 'Failed to submit RSVP.' });
  }
});

// ============================================================
// Spotify Search Proxy & Playlist Management
// ============================================================

// Search tracks proxy (keeps Spotify secret on the backend)
app.get('/spotify/search', async (req, res) => {
  const query = (req.query.q || req.query.query || '').trim();
  const limit = parseInt(req.query.limit, 10) || 10;

  if (!query) {
    return res.json({ success: true, tracks: [] });
  }

  try {
    const tracks = await spotify.searchTracks(query, limit);
    return res.json({ success: true, tracks });
  } catch (error) {
    console.error('Spotify search error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to search Spotify tracks',
      error: error.message,
    });
  }
});

// Add track directly to the wedding playlist
app.post('/spotify/add-track', async (req, res) => {
  const { uri, trackId, name, artist, guestName, note } = req.body;
  const target = uri || trackId;

  if (!target) {
    return res.status(400).json({ success: false, message: 'Track uri or trackId is required.' });
  }

  try {
    const result = await spotify.addTrackToPlaylist(target);
    return res.json({
      success: true,
      message: `Added "${name || 'track'}" to wedding playlist!`,
      ...result,
    });
  } catch (error) {
    console.error('Spotify add track error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to add track to Spotify playlist',
      error: error.message,
    });
  }
});

// Create a new wedding playlist
app.post('/spotify/create-playlist', async (req, res) => {
  const { name, description, isPublic } = req.body;

  try {
    const playlist = await spotify.createPlaylist(name, description, isPublic);
    return res.json({
      success: true,
      message: 'Wedding playlist created successfully!',
      playlist,
    });
  } catch (error) {
    console.error('Spotify create playlist error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create Spotify playlist',
      error: error.message,
    });
  }
});

// Get playlist info / link
app.get('/spotify/playlist', async (req, res) => {
  try {
    const playlist = await spotify.getPlaylistDetails();
    return res.json({ success: true, playlist });
  } catch (error) {
    console.error('Spotify get playlist error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to get Spotify playlist info',
      error: error.message,
    });
  }
});

// Spotify OAuth helper to get Refresh Token
app.get('/spotify/auth', (req, res) => {
  try {
    const host = req.get('host');
    const protocol = req.protocol;
    const redirectUri = process.env.SPOTIFY_REDIRECT_URI || `${protocol}://${host}/spotify/callback`;
    const authUrl = spotify.getAuthorizeUrl(redirectUri);
    res.redirect(authUrl);
  } catch (error) {
    res.status(500).send(`Spotify Auth Error: ${error.message}`);
  }
});

// Spotify OAuth Callback
app.get('/spotify/callback', async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.status(400).send(`Spotify Authorization Denied: ${error}`);
  }

  if (!code) {
    return res.status(400).send('Missing authorization code.');
  }

  try {
    const host = req.get('host');
    const protocol = req.protocol;
    const redirectUri = process.env.SPOTIFY_REDIRECT_URI || `${protocol}://${host}/spotify/callback`;
    const tokens = await spotify.exchangeCodeForTokens(code, redirectUri);

    if (tokens.refresh_token) {
      spotify.setRefreshToken(tokens.refresh_token);
      console.log('Spotify refresh token successfully loaded into runtime!');
    }

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Spotify Connected</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 40px; background: #fafafa; color: #111; }
            .card { background: white; padding: 30px; border-radius: 12px; max-width: 650px; margin: 0 auto; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
            h2 { color: #1DB954; margin-top: 0; }
            pre { background: #f4f4f4; padding: 12px; border-radius: 6px; overflow-x: auto; word-break: break-all; white-space: pre-wrap; }
            .badge { display: inline-block; background: #e6f9ed; color: #107c41; padding: 4px 10px; border-radius: 20px; font-size: 13px; font-weight: 600; margin-bottom: 15px; }
          </style>
        </head>
        <body>
          <div class="card">
            <span class="badge">Connected Successfully</span>
            <h2>Spotify Authorization Complete!</h2>
            <p>Add this <code>SPOTIFY_REFRESH_TOKEN</code> to your <code>.env</code> file:</p>
            <pre>SPOTIFY_REFRESH_TOKEN=${tokens.refresh_token}</pre>
            <p>You can now close this page or return to your wedding website.</p>
          </div>
        </body>
      </html>
    `);
  } catch (err) {
    console.error('Spotify callback exchange error:', err.message);
    res.status(500).send(`Failed to exchange Spotify token: ${err.message}`);
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});