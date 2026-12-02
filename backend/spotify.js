/**
 * Spotify API Integration Service
 * Handles Client Credentials search proxying, OAuth authorization,
 * automatic wedding playlist creation, and adding song requests.
 */

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
const SPOTIFY_ACCOUNTS_BASE = 'https://accounts.spotify.com/api/token';

let cachedClientToken = null;
let clientTokenExpiresAt = 0;

let cachedUserToken = null;
let userTokenExpiresAt = 0;

let dynamicPlaylistId = null;
let dynamicRefreshToken = null;

/**
 * Set active refresh token in runtime
 */
function setRefreshToken(token) {
  if (token) {
    dynamicRefreshToken = token.trim().replace(/^["']|["']$/g, '');
    process.env.SPOTIFY_REFRESH_TOKEN = dynamicRefreshToken;
    cachedUserToken = null;
    userTokenExpiresAt = 0;
  }
}

/**
 * Get Spotify Client ID & Secret from environment
 */
function getCredentials() {
  const clientId = (process.env.SPOTIFY_CLIENT_ID || '').trim().replace(/^["']|["']$/g, '');
  const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || '').trim().replace(/^["']|["']$/g, '');
  const refreshToken = (dynamicRefreshToken || process.env.SPOTIFY_REFRESH_TOKEN || '').trim().replace(/^["']|["']$/g, '');
  let playlistId = (process.env.SPOTIFY_PLAYLIST_ID || dynamicPlaylistId || '').trim().replace(/^["']|["']$/g, '');

  // Ignore placeholder playlist IDs
  if (playlistId.includes('your_') || playlistId.includes('your-') || playlistId.includes('YOUR_')) {
    playlistId = dynamicPlaylistId || '';
  }

  return { clientId, clientSecret, refreshToken, playlistId };
}

/**
 * Get Basic Auth Header for Spotify Accounts API
 */
function getBasicAuthHeader(clientId, clientSecret) {
  return 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
}

/**
 * Get App Access Token (Client Credentials flow)
 * Used for searching tracks without requiring user OAuth.
 */
async function getClientCredentialsToken() {
  const { clientId, clientSecret } = getCredentials();

  if (!clientId || !clientSecret) {
    throw new Error('SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET must be configured.');
  }

  // Return cached token if valid (with 60s buffer)
  if (cachedClientToken && Date.now() < clientTokenExpiresAt - 60000) {
    return cachedClientToken;
  }

  const response = await fetch(SPOTIFY_ACCOUNTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(clientId, clientSecret),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to get Spotify client token (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  cachedClientToken = data.access_token;
  clientTokenExpiresAt = Date.now() + (data.expires_in * 1000);

  return cachedClientToken;
}

/**
 * Get User Access Token (via Refresh Token)
 * Required for creating user playlists and adding tracks.
 */
async function getUserAccessToken() {
  const { clientId, clientSecret, refreshToken } = getCredentials();

  if (!clientId || !clientSecret) {
    throw new Error('SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are required.');
  }

  if (!refreshToken) {
    throw new Error('SPOTIFY_REFRESH_TOKEN is not configured. Authorize Spotify first.');
  }

  // Return cached token if valid (with 60s buffer)
  if (cachedUserToken && Date.now() < userTokenExpiresAt - 60000) {
    return cachedUserToken;
  }

  const response = await fetch(SPOTIFY_ACCOUNTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(clientId, clientSecret),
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

  // Handle Token Rotation if Spotify issues a new refresh token
  if (data.refresh_token) {
    setRefreshToken(data.refresh_token);
    console.log('Spotify rotated the refresh token — updated active token.');
  }

  return cachedUserToken;
}

/**
 * Search tracks on Spotify (Backend Search Proxy)
 * Keeps client secret off the browser.
 */
async function searchTracks(query, limit = 10) {
  if (!query || !query.trim()) {
    return [];
  }

  const token = await getClientCredentialsToken();
  const searchUrl = `${SPOTIFY_API_BASE}/search?type=track&limit=${Math.min(limit, 20)}&q=${encodeURIComponent(query.trim())}`;

  const response = await fetch(searchUrl, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Spotify search error (${response.status}): ${errorText}`);
  }

  const data = await response.json();
  const items = data?.tracks?.items || [];

  return items.map((track) => ({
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
}

/**
 * Create a new Wedding Playlist on Spotify
 */
async function createPlaylist(name = "Kevin & Gabriela's Wedding Playlist", description = "Songs requested by our wedding guests ❤️", isPublic = true) {
  const token = await getUserAccessToken();

  // Get current user profile ID
  const meRes = await fetch(`${SPOTIFY_API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!meRes.ok) {
    const errText = await meRes.text();
    throw new Error(`Failed to fetch Spotify user profile (${meRes.status}): ${errText}`);
  }

  const meData = await meRes.json();
  const userId = meData.id;

  // Try creating playlist via /me/playlists or /users/{userId}/playlists
  let createRes = await fetch(`${SPOTIFY_API_BASE}/me/playlists`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      description,
      public: isPublic,
    }),
  });

  if (!createRes.ok && userId) {
    createRes = await fetch(`${SPOTIFY_API_BASE}/users/${userId}/playlists`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        description,
        public: isPublic,
      }),
    });
  }

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Failed to create playlist (${createRes.status}): ${errText}`);
  }

  const playlist = await createRes.json();
  dynamicPlaylistId = playlist.id;

  return {
    id: playlist.id,
    name: playlist.name,
    description: playlist.description,
    externalUrl: playlist.external_urls?.spotify,
    uri: playlist.uri,
  };
}

/**
 * Add a track to the wedding playlist
 */
async function addTrackToPlaylist(trackUriOrId) {
  if (!trackUriOrId) {
    throw new Error('Track URI or ID is required.');
  }

  const uri = trackUriOrId.startsWith('spotify:track:')
    ? trackUriOrId
    : `spotify:track:${trackUriOrId}`;

  const { playlistId } = getCredentials();
  let targetPlaylistId = playlistId;

  // If no playlist ID configured yet, auto-create one
  if (!targetPlaylistId) {
    console.log('No SPOTIFY_PLAYLIST_ID configured. Auto-creating wedding playlist...');
    const created = await createPlaylist();
    targetPlaylistId = created.id;
  }

  const token = await getUserAccessToken();

  // Try /items first (new Spotify API format), fallback to /tracks
  let response = await fetch(`${SPOTIFY_API_BASE}/playlists/${targetPlaylistId}/items`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      uris: [uri],
    }),
  });

  if (!response.ok) {
    response = await fetch(`${SPOTIFY_API_BASE}/playlists/${targetPlaylistId}/tracks`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        uris: [uri],
      }),
    });
  }

  // If 403 or 404 on configured playlist (e.g. not owned or invalid ID), create a new playlist under this account
  if (response.status === 403 || response.status === 404) {
    console.warn(`Playlist ${targetPlaylistId} returned ${response.status}. Creating a new wedding playlist owned by this user...`);
    const created = await createPlaylist();
    targetPlaylistId = created.id;

    response = await fetch(`${SPOTIFY_API_BASE}/playlists/${targetPlaylistId}/items`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        uris: [uri],
      }),
    });
  }

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to add track to playlist (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return {
    success: true,
    playlistId: targetPlaylistId,
    snapshotId: data.snapshot_id,
  };
}

/**
 * Get Playlist Details
 */
async function getPlaylistDetails() {
  const { playlistId, clientId, clientSecret, refreshToken } = getCredentials();
  const targetPlaylistId = playlistId;

  if (!targetPlaylistId) {
    return null;
  }

  let token;
  try {
    token = refreshToken ? await getUserAccessToken() : await getClientCredentialsToken();
  } catch (err) {
    if (clientId && clientSecret) {
      token = await getClientCredentialsToken();
    } else {
      throw err;
    }
  }

  const response = await fetch(`${SPOTIFY_API_BASE}/playlists/${targetPlaylistId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    description: data.description,
    externalUrl: data.external_urls?.spotify,
    image: data.images?.[0]?.url || '',
    totalTracks: data.tracks?.total || 0,
  };
}

/**
 * Generate Spotify OAuth Authorize URL for couple to authorize the app
 */
function getAuthorizeUrl(redirectUri, state = 'wedding_invite_auth') {
  const { clientId } = getCredentials();
  if (!clientId) {
    throw new Error('SPOTIFY_CLIENT_ID is not configured.');
  }

  const scopes = [
    'playlist-modify-public',
    'playlist-modify-private',
  ].join(' ');

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    scope: scopes,
    redirect_uri: redirectUri,
    state,
  });

  return `https://accounts.spotify.com/authorize?${params.toString()}`;
}

/**
 * Exchange Authorization Code for Access & Refresh Tokens
 */
async function exchangeCodeForTokens(code, redirectUri) {
  const { clientId, clientSecret } = getCredentials();

  const response = await fetch(SPOTIFY_ACCOUNTS_BASE, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(clientId, clientSecret),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Failed to exchange code for tokens (${response.status}): ${errText}`);
  }

  return await response.json();
}

module.exports = {
  getCredentials,
  setRefreshToken,
  getClientCredentialsToken,
  getUserAccessToken,
  searchTracks,
  createPlaylist,
  addTrackToPlaylist,
  getPlaylistDetails,
  getAuthorizeUrl,
  exchangeCodeForTokens,
};
