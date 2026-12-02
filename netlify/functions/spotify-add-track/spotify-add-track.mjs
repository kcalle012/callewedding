/**
 * Netlify Function: spotify-add-track
 * Adds a track to the wedding playlist on Spotify using refresh token.
 */

const SPOTIFY_ACCOUNTS_BASE = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

let cachedUserToken = null;
let userTokenExpiresAt = 0;

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

async function getUserAccessToken(clientId, clientSecret, refreshToken) {
  if (cachedUserToken && Date.now() < userTokenExpiresAt - 60000) {
    return cachedUserToken;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const response = await fetch(SPOTIFY_ACCOUNTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to refresh Spotify token (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  cachedUserToken = data.access_token;
  userTokenExpiresAt = Date.now() + (data.expires_in * 1000);
  if (data.refresh_token) {
    console.log('Spotify rotated the refresh token.');
  }
  return cachedUserToken;
}

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  if (request.method !== 'POST') {
    return new Response(
      JSON.stringify({ success: false, message: 'Method not allowed.' }),
      { status: 405, headers }
    );
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  let playlistId = process.env.SPOTIFY_PLAYLIST_ID;

  if (playlistId && (playlistId.includes('your_') || playlistId.includes('your-') || playlistId.includes('YOUR_'))) {
    playlistId = null;
  }

  if (!clientId || !clientSecret || !refreshToken || !playlistId) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Spotify is not fully configured (requires SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN, SPOTIFY_PLAYLIST_ID).',
      }),
      { status: 500, headers }
    );
  }

  try {
    const body = await request.json();
    const { uri, trackId, name } = body;
    const targetUri = uri || (trackId ? `spotify:track:${trackId}` : null);

    if (!targetUri) {
      return new Response(
        JSON.stringify({ success: false, message: 'Track uri or trackId is required.' }),
        { status: 400, headers }
      );
    }

    const token = await getUserAccessToken(clientId, clientSecret, refreshToken);

    let addRes = await fetch(`${SPOTIFY_API_BASE}/playlists/${playlistId}/items`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        uris: [targetUri],
      }),
    });

    if (!addRes.ok) {
      addRes = await fetch(`${SPOTIFY_API_BASE}/playlists/${playlistId}/tracks`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          uris: [targetUri],
        }),
      });
    }

    if (!addRes.ok) {
      const errText = await addRes.text();
      return new Response(
        JSON.stringify({ success: false, message: 'Failed to add track to playlist', error: errText }),
        { status: addRes.status, headers }
      );
    }

    const data = await addRes.json();
    return new Response(
      JSON.stringify({
        success: true,
        message: `Added "${name || 'track'}" to wedding playlist!`,
        playlistId,
        snapshotId: data.snapshot_id,
      }),
      { status: 200, headers }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500, headers }
    );
  }
};
