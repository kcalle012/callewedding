require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const bodyParser = require('body-parser');
const Busboy = require('busboy');
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const spotify = require('./spotify');
const { sendRsvpConfirmation, sendRsvpAdminNotification } = require('./rsvpEmail');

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
// Phone helper functions
// Normalizes country code + phone to E.164 (USA: +1, Ecuador: +593).
// Returns { phone: '', channel: '' } if the number can't be normalized.
// ============================================================
function normalizePhone(countryCode, contact) {
  let cc = String(countryCode || '').replace(/\D/g, '');
  let digits = String(contact || '').replace(/\D/g, '');
  if (!digits) return { phone: '', channel: '' };

  if (!cc) {
    if (digits.startsWith('593') && digits.length >= 11) {
      cc = '593';
      digits = digits.slice(3);
    } else if (digits.startsWith('1') && digits.length === 11) {
      cc = '1';
      digits = digits.slice(1);
    } else if (digits.length === 10) {
      cc = '1';
    } else if (digits.length === 9 && digits.startsWith('9')) {
      cc = '593';
    } else if (digits.length === 10 && digits.startsWith('09')) {
      cc = '593';
    }
  }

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

function phonesMatch(phoneA, phoneB, countryCodeA = '', countryCodeB = '') {
  if (!phoneA || !phoneB) return false;
  const digitsA = String(phoneA).replace(/\D/g, '');
  const digitsB = String(phoneB).replace(/\D/g, '');
  if (!digitsA || !digitsB) return false;
  if (digitsA === digitsB) return true;

  const e164A = normalizePhone(countryCodeA, phoneA).phone || normalizePhone('', phoneA).phone;
  const e164B = normalizePhone(countryCodeB, phoneB).phone || normalizePhone('', phoneB).phone;
  if (e164A && e164B && e164A === e164B) return true;

  // Check US 10 vs 11 digits (e.g. 15551234567 vs 5551234567)
  const usA = digitsA.length === 11 && digitsA.startsWith('1') ? digitsA.slice(1) : digitsA;
  const usB = digitsB.length === 11 && digitsB.startsWith('1') ? digitsB.slice(1) : digitsB;
  if (usA.length === 10 && usB.length === 10 && usA === usB) return true;

  // Check Ecuador (9 digits starting with 9 vs 09XXXXXXXX vs 5939XXXXXXXX)
  const ecA = digitsA.startsWith('593') ? digitsA.slice(3) : digitsA.replace(/^0+/, '');
  const ecB = digitsB.startsWith('593') ? digitsB.slice(3) : digitsB.replace(/^0+/, '');
  if (ecA.length === 9 && ecB.length === 9 && ecA === ecB) return true;

  return false;
}

// ============================================================
// RSVP — Guest list lookup
// Sheet "GuestList" columns: A=Phone, B=Names (comma-separated)
// e.g.  +15551234567  |  John Doe, Jane Doe
// ============================================================
app.get('/rsvp/lookup', async (req, res) => {
  const phone = (req.query.phone || req.query.contact || '').trim();
  const countryCode = (req.query.countryCode || '').trim();
  const email = (req.query.email || '').trim().toLowerCase();

  if (!phone && !email) {
    return res.status(400).json({ success: false, message: 'Phone number is required.' });
  }

  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'GuestList!A:B',
    });

    const rows = response.data.values || [];
    const match = rows.find((row) => {
      if (!row[0]) return false;
      if (phone && phonesMatch(row[0], phone, '', countryCode)) return true;
      if (email && row[0].trim().toLowerCase() === email) return true;
      return false;
    });

    if (!match) {
      return res.status(404).json({ success: false, message: 'Could not find reservation, please reach out to Kevin or Gabriela.' });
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
// If a row for this guest already exists, it is overwritten.
// ============================================================
app.post('/rsvp/submit', async (req, res) => {
  const { email, phone: rsvpPhone, countryCode, contact, attending, declined, events, performance, notifyOptIn, dietaryRestrictions, song, songNote } = req.body;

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
    const activePhone = contact || rsvpPhone || '';
    const { phone: normalizedPhone, channel } = normalizePhone(countryCode, activePhone);

    // Row index in the sheet (1-based); row 1 is the header
    const existingRowIndex = rows.findIndex((row) => {
      const rowEmail = (row[1] || '').trim().toLowerCase();
      const rowPhone = (row[10] || row[6] || '').trim();
      if (email && rowEmail && rowEmail === email.trim().toLowerCase()) return true;
      if (activePhone && rowPhone && phonesMatch(rowPhone, activePhone, '', countryCode)) return true;
      return false;
    });

    const newRow = [
      new Date().toLocaleString(),
      email.trim(),
      attending.join(', '),
      declined.join(', '),
      Array.isArray(events) ? events.join(', ') : (events || ''),
      performance ? 'Yes' : 'No',
      // Leading apostrophe stops Sheets from parsing "+1 973..." as a formula (#ERROR!)
      activePhone ? `'${countryCode || ''} ${activePhone}`.trim() : '',
      songSummary,
      songRequestedBy,
      (dietaryRestrictions || '').trim(),
      // Leading apostrophe forces text under USER_ENTERED so Sheets keeps the "+"
      normalizedPhone ? `'${normalizedPhone}` : (activePhone ? `'${activePhone}` : ''),
      channel,
      notifyOptIn === true ? 'Yes' : 'No',
    ];

    // Overwrite the existing row, or write to the first row after the last one read.
    // An explicit A:M range is used instead of values.append, whose "table detection"
    // can shift new rows to the right when other columns (e.g. Email Status) have data.
    // existingRowIndex is 0-based; sheet rows are 1-based.
    const sheetRow = existingRowIndex !== -1 ? existingRowIndex + 1 : rows.length + 1;
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `RSVPs!A${sheetRow}:M${sheetRow}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: { values: [newRow] },
    });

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

    // Admin notification email to callewedding27@gmail.com with details of the RSVP.
    // A failed email never fails the RSVP.
    try {
      const id = await sendRsvpAdminNotification({
        email: email.trim(),
        attending,
        declined,
        events,
        performance,
        phone: normalizedPhone || activePhone,
        countryCode,
        dietaryRestrictions,
        song,
        songNote,
        notifyOptIn,
        submittedAt: new Date(),
      });
      if (id) console.log(`RSVP notification email sent to admin (${id})`);
    } catch (err) {
      console.error('RSVP admin notification email failed:', err.message);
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