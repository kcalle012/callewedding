/**
 * Netlify Function: spotify-search
 * Proxies Spotify track search so client secret is never exposed to browser.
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

  const url = new URL(request.url);
  const query = (url.searchParams.get('q') || url.searchParams.get('query') || '').trim();
  const limit = parseInt(url.searchParams.get('limit') || '10', 10);

  if (!query) {
    return new Response(
      JSON.stringify({ success: true, tracks: [] }),
      { status: 200, headers }
    );
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return new Response(
      JSON.stringify({
        success: false,
        message: 'Spotify credentials (SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET) are not configured on server.',
        tracks: [],
      }),
      { status: 500, headers }
    );
  }

  try {
    const token = await getClientCredentialsToken(clientId, clientSecret);
    const searchRes = await fetch(
      `${SPOTIFY_API_BASE}/search?type=track&limit=${Math.min(limit, 20)}&q=${encodeURIComponent(query)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!searchRes.ok) {
      const errText = await searchRes.text();
      return new Response(
        JSON.stringify({ success: false, message: 'Spotify search error', error: errText }),
        { status: searchRes.status, headers }
      );
    }

    const data = await searchRes.json();
    const items = data?.tracks?.items || [];

    const tracks = items.map((track) => ({
      id: track.id,
      uri: track.uri,
      name: track.name,
      artist: track.artists.map((a) => a.name).join(', '),
      artists: track.artists.map((a) => a.name),
      album: track.album.name,
      albumArt: track.album.images?.[0]?.url || '',
      albumArtSmall: track.album.images?.[2]?.url || track.album.images?.[0]?.url || '',
      previewUrl: track.preview_url || '',
      externalUrl: track.external_urls?.spotify || '',
      durationMs: track.duration_ms,
    }));

    return new Response(
      JSON.stringify({ success: true, tracks }),
      { status: 200, headers }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, message: error.message }),
      { status: 500, headers }
    );
  }
};
