/**
 * Netlify Function: spotify-playlist
 * Returns public metadata of the wedding playlist.
 */

const SPOTIFY_ACCOUNTS_BASE = 'https://accounts.spotify.com/api/token';
const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

let cachedToken = null;
let tokenExpiresAt = 0;

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Content-Type': 'application/json',
};

async function getClientCredentialsToken(clientId, clientSecret) {
  if (cachedToken && Date.now() < tokenExpiresAt - 60000) {
    return cachedToken;
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const response = await fetch(SPOTIFY_ACCOUNTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify auth error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in * 1000);
  return cachedToken;
}

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers });
  }

  const playlistId = process.env.SPOTIFY_PLAYLIST_ID;
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!playlistId) {
    return new Response(
      JSON.stringify({ success: true, playlist: null }),
      { status: 200, headers }
    );
  }

  try {
    const token = await getClientCredentialsToken(clientId, clientSecret);
    const response = await fetch(`${SPOTIFY_API_BASE}/playlists/${playlistId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ success: true, playlist: null }),
        { status: 200, headers }
      );
    }

    const data = await response.json();
    const playlist = {
      id: data.id,
      name: data.name,
      description: data.description,
      externalUrl: data.external_urls?.spotify,
      image: data.images?.[0]?.url || '',
      totalTracks: data.tracks?.total || 0,
    };

    return new Response(
      JSON.stringify({ success: true, playlist }),
      { status: 200, headers }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500, headers }
    );
  }
};
