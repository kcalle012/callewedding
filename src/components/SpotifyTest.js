import React, { useState, useEffect } from 'react';
import Card from './ui/Card';
import Button from './ui/Button';
import SongSearch from './SongSearch';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5002';

function SpotifyTest() {
  const [selectedSong, setSelectedSong] = useState(null);
  const [songNote, setSongNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [playlistInfo, setPlaylistInfo] = useState(null);

  // Fetch playlist details on load
  const loadPlaylistDetails = async () => {
    try {
      let res = await fetch(`${BACKEND_URL}/spotify/playlist`).catch(() => null);

      if (!res || !res.ok) {
        res = await fetch('/.netlify/functions/spotify-playlist').catch(() => null);
      }

      if (res && res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        if (data && data.success && data.playlist) {
          setPlaylistInfo(data.playlist);
        }
      }
    } catch (_) {
      // Quietly ignore if playlist is not yet created
    }
  };

  useEffect(() => {
    loadPlaylistDetails();
  }, []);

  const handleAddDirectly = async () => {
    if (!selectedSong) return;

    setLoading(true);
    setStatusMessage(null);

    try {
      const payload = {
        uri: selectedSong.uri,
        trackId: selectedSong.id,
        name: selectedSong.name,
        artist: selectedSong.artist,
        note: songNote,
      };

      let res = await fetch(`${BACKEND_URL}/spotify/add-track`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => null);

      if (!res || !res.headers.get('content-type')?.includes('application/json')) {
        res = await fetch('/.netlify/functions/spotify-add-track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => null);
      }

      if (!res || !res.headers.get('content-type')?.includes('application/json')) {
        setStatusMessage({
          type: 'error',
          text: `Backend server is not reachable on ${BACKEND_URL}. Please start it with 'node backend/server.js'`,
        });
        return;
      }

      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMessage({
          type: 'success',
          text: `Success! Added "${selectedSong.name}" by ${selectedSong.artist} to the playlist! 🎉`,
        });
        loadPlaylistDetails();
      } else {
        setStatusMessage({
          type: 'error',
          text: data.message || 'Failed to add track. Check backend / refresh token.',
        });
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: `Error connecting to server: ${err.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-apple-gray-50 pt-28 pb-20">
      <div className="max-w-2xl mx-auto px-4">
        {/* Banner */}
        <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-xl text-center text-xs text-amber-800">
          ⚠️ <strong>Temporary Test Page:</strong> You can search songs and test adding them directly to Spotify without submitting the RSVP form.
        </div>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#1DB954]/10 rounded-2xl mb-3">
            <svg className="w-8 h-8 text-[#1DB954]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.503 17.308c-.217.356-.677.469-1.033.252-2.83-1.728-6.392-2.119-10.589-1.162-.406.094-.809-.16-.903-.566-.094-.407.16-.809.566-.903 4.593-1.05 8.528-.609 11.707 1.346.356.217.469.677.252 1.033zm1.47-3.267c-.274.444-.858.586-1.302.312-3.24-1.992-8.179-2.568-12.01-1.405-.502.152-1.034-.134-1.186-.636-.152-.502.134-1.034.636-1.186 4.382-1.33 9.824-.693 13.55 1.603.444.274.586.858.312 1.302zm.126-3.41c-3.885-2.307-10.297-2.519-14.02-1.388-.596.18-1.226-.157-1.407-.753-.18-.596.157-1.226.753-1.407 4.277-1.298 11.354-1.05 15.823 1.603.536.318.71 1.011.392 1.547-.318.536-1.011.71-1.547.392z" />
            </svg>
          </div>
          <h1 className="text-3xl font-semibold text-apple-gray-900 mb-2">
            Spotify Playlist Tester
          </h1>
          <p className="text-sm text-apple-gray-600">
            Search any track on Spotify, preview the audio, and test adding it to the wedding playlist.
          </p>
        </div>

        {/* Playlist Card (if available) */}
        {playlistInfo && (
          <div className="mb-6 p-4 bg-white rounded-2xl border border-apple-gray-200 shadow-sm flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {playlistInfo.image ? (
                <img src={playlistInfo.image} alt={playlistInfo.name} className="w-12 h-12 rounded-lg object-cover shadow-xs" />
              ) : (
                <div className="w-12 h-12 bg-[#1DB954]/10 text-[#1DB954] rounded-lg flex items-center justify-center font-bold">
                  ♫
                </div>
              )}
              <div>
                <h3 className="text-sm font-semibold text-apple-gray-900">{playlistInfo.name}</h3>
                <p className="text-xs text-apple-gray-500">{playlistInfo.totalTracks} songs in playlist</p>
              </div>
            </div>
            {playlistInfo.externalUrl && (
              <a
                href={playlistInfo.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#1DB954] text-white text-xs font-semibold rounded-full hover:bg-[#1aa34a] transition-colors"
              >
                Open in Spotify ↗
              </a>
            )}
          </div>
        )}

        {/* Search & Add Card */}
        <Card className="p-6 md:p-8 space-y-6">
          <SongSearch
            selectedSong={selectedSong}
            onSelectSong={setSelectedSong}
            onClearSong={() => { setSelectedSong(null); setSongNote(''); }}
            songNote={songNote}
            onChangeNote={setSongNote}
            label="Search Spotify Track"
            subtitle="Type artist or song title below to test the search proxy:"
          />

          {statusMessage && (
            <div
              className={`p-4 rounded-xl text-sm ${
                statusMessage.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {selectedSong && (
            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                size="lg"
                disabled={loading}
                onClick={handleAddDirectly}
                className="w-full !bg-[#1DB954] hover:!bg-[#1aa34a] text-white font-semibold"
              >
                {loading ? 'Adding to Spotify...' : '➕ Add This Song to Spotify Playlist'}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default SpotifyTest;
