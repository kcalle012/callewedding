import React, { useState, useEffect, useRef, useCallback } from 'react';
import Button from './ui/Button';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5002';

/**
 * SongSearch component
 * Allows guests to search Spotify for their first dance song or favorite meaningful song,
 * preview audio snippets, and select it to be added to the wedding playlist.
 */
function SongSearch({
  selectedSong,
  onSelectSong,
  onClearSong,
  songNote = '',
  onChangeNote = () => {},
  className = '',
  label = '* If you are married * what was your first dance song? If you are in a couple what is one song that means something to you and your partner? Let us know!',
  subtitle = 'Search for a special first dance song, celebration anthem, or a song that means something to you and your partner.',
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [playingPreview, setPlayingPreview] = useState(null); // trackId

  const audioRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Stop audio preview when unmounting or changing tracks
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setPlayingPreview(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [stopAudio]);

  const togglePreview = (track, e) => {
    e.stopPropagation();
    if (!track.previewUrl) return;

    if (playingPreview === track.id) {
      stopAudio();
    } else {
      stopAudio();
      const audio = new Audio(track.previewUrl);
      audio.volume = 0.6;
      audio.onended = () => setPlayingPreview(null);
      audio.onerror = () => setPlayingPreview(null);
      audio.play().catch(() => setPlayingPreview(null));
      audioRef.current = audio;
      setPlayingPreview(track.id);
    }
  };

  // Perform search
  const performSearch = useCallback(async (searchTerm) => {
    if (!searchTerm || !searchTerm.trim()) {
      setResults([]);
      setLoading(false);
      setHasSearched(false);
      return;
    }

    setLoading(true);
    setError('');
    setHasSearched(true);

    try {
      let res = await fetch(`${BACKEND_URL}/spotify/search?q=${encodeURIComponent(searchTerm.trim())}&limit=8`).catch(() => null);

      if (!res || !res.ok || !res.headers.get('content-type')?.includes('application/json')) {
        res = await fetch(`/.netlify/functions/spotify-search?q=${encodeURIComponent(searchTerm.trim())}&limit=8`).catch(() => null);
      }

      if (!res || !res.headers.get('content-type')?.includes('application/json')) {
        setResults([]);
        setError(`Backend server is not reachable on ${BACKEND_URL}. Please ensure 'node backend/server.js' is running.`);
        return;
      }

      const data = await res.json();
      if (data && data.success && Array.isArray(data.tracks)) {
        setResults(data.tracks);
        if (data.tracks.length === 0) {
          setError(`No songs found matching "${searchTerm}".`);
        }
      } else {
        setResults([]);
        setError(data?.message || 'Could not find tracks.');
      }
    } catch (err) {
      console.warn('Spotify search error:', err);
      setError('Search failed. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      performSearch(val);
    }, 350);
  };

  const handleSelect = (track) => {
    stopAudio();
    onSelectSong(track);
    setQuery('');
    setResults([]);
    setHasSearched(false);
  };

  const handleClear = () => {
    stopAudio();
    onClearSong();
    setQuery('');
    setResults([]);
    setHasSearched(false);
  };

  return (
    <div className={`song-search-container ${className}`}>
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          {/* Spotify Green Icon */}
          <svg className="w-5 h-5 text-[#1DB954] flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.503 17.308c-.217.356-.677.469-1.033.252-2.83-1.728-6.392-2.119-10.589-1.162-.406.094-.809-.16-.903-.566-.094-.407.16-.809.566-.903 4.593-1.05 8.528-.609 11.707 1.346.356.217.469.677.252 1.033zm1.47-3.267c-.274.444-.858.586-1.302.312-3.24-1.992-8.179-2.568-12.01-1.405-.502.152-1.034-.134-1.186-.636-.152-.502.134-1.034.636-1.186 4.382-1.33 9.824-.693 13.55 1.603.444.274.586.858.312 1.302zm.126-3.41c-3.885-2.307-10.297-2.519-14.02-1.388-.596.18-1.226-.157-1.407-.753-.18-.596.157-1.226.753-1.407 4.277-1.298 11.354-1.05 15.823 1.603.536.318.71 1.011.392 1.547-.318.536-1.011.71-1.547.392z" />
          </svg>
          <label className="block text-sm font-semibold text-apple-gray-900 tracking-wide">
            {label}
          </label>
        </div>
        {subtitle && (
          <p className="text-xs text-apple-gray-600 mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {/* Selected Song Preview Card */}
      {selectedSong ? (
        <div className="p-4 bg-white rounded-2xl border-2 border-[#1DB954]/40 shadow-sm transition-all animate-scale-in">
          <div className="flex items-center gap-3">
            {selectedSong.albumArt ? (
              <img
                src={selectedSong.albumArt}
                alt={selectedSong.name}
                className="w-14 h-14 rounded-lg object-cover shadow-sm flex-shrink-0"
              />
            ) : (
              <div className="w-14 h-14 bg-apple-gray-100 rounded-lg flex items-center justify-center text-apple-gray-400 flex-shrink-0">
                🎵
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#1DB954] bg-[#1DB954]/10 px-2 py-0.5 rounded-full">
                  ✓ Selected for Playlist
                </span>
              </div>
              <h4 className="text-sm font-semibold text-apple-gray-900 truncate mt-0.5">
                {selectedSong.name}
              </h4>
              <p className="text-xs text-apple-gray-600 truncate">
                {selectedSong.artist} • <span className="text-apple-gray-400">{selectedSong.album}</span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              {selectedSong.previewUrl && (
                <button
                  type="button"
                  onClick={(e) => togglePreview(selectedSong, e)}
                  title={playingPreview === selectedSong.id ? 'Pause Preview' : 'Play 30s Preview'}
                  className="w-8 h-8 rounded-full bg-apple-gray-100 hover:bg-apple-gray-200 text-apple-gray-800 flex items-center justify-center transition-colors"
                >
                  {playingPreview === selectedSong.id ? '⏸' : '▶'}
                </button>
              )}
              <button
                type="button"
                onClick={handleClear}
                className="text-xs text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
              >
                Change
              </button>
            </div>
          </div>

          {/* Optional Note / Dedication Input */}
          <div className="mt-3 pt-3 border-t border-apple-gray-100">
            <label className="block text-xs font-medium text-apple-gray-700 mb-1">
              Note or Dedication (Optional):
            </label>
            <input
              type="text"
              value={songNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder="e.g. This is Ruth and Cesar's first dance song"
              className="w-full text-xs px-3 py-2 bg-apple-gray-50 border border-apple-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-apple-blue-500 transition-all"
            />
          </div>
        </div>
      ) : (
        /* Song Search Box */
        <div className="relative">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-apple-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={handleInputChange}
              placeholder="Search song title or artist (e.g., Can't Help Falling in Love)..."
              className="w-full pl-10 pr-10 py-3 bg-white border border-apple-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1DB954]/50 focus:border-[#1DB954] shadow-sm transition-all"
            />
            {loading ? (
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
                <div className="w-4 h-4 border-2 border-[#1DB954] border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : query ? (
              <button
                type="button"
                onClick={() => { setQuery(''); setResults([]); setHasSearched(false); }}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-apple-gray-400 hover:text-apple-gray-600"
              >
                ✕
              </button>
            ) : null}
          </div>

          {/* Search Results Dropdown */}
          {results.length > 0 && (
            <div className="mt-2 bg-white rounded-2xl border border-apple-gray-200 shadow-apple-lg overflow-hidden max-h-72 overflow-y-auto divide-y divide-apple-gray-100 z-30">
              {results.map((track) => (
                <div
                  key={track.id}
                  onClick={() => handleSelect(track)}
                  className="flex items-center gap-3 p-3 hover:bg-apple-gray-50 cursor-pointer transition-colors group"
                >
                  {track.albumArt ? (
                    <img
                      src={track.albumArt}
                      alt={track.name}
                      className="w-11 h-11 rounded-lg object-cover flex-shrink-0 shadow-xs"
                    />
                  ) : (
                    <div className="w-11 h-11 bg-apple-gray-100 rounded-lg flex items-center justify-center text-apple-gray-400 text-sm flex-shrink-0">
                      🎵
                    </div>
                  )}

                  <div className="flex-1 min-w-0 text-left">
                    <p className="text-sm font-semibold text-apple-gray-900 truncate group-hover:text-apple-blue-600 transition-colors">
                      {track.name}
                    </p>
                    <p className="text-xs text-apple-gray-600 truncate">
                      {track.artist}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                    {track.previewUrl && (
                      <button
                        type="button"
                        onClick={(e) => togglePreview(track, e)}
                        title={playingPreview === track.id ? 'Pause Preview' : 'Play 30s Audio Preview'}
                        className="w-7 h-7 rounded-full bg-apple-gray-100 hover:bg-apple-gray-200 text-apple-gray-700 flex items-center justify-center text-xs transition-colors"
                      >
                        {playingPreview === track.id ? '⏸' : '▶'}
                      </button>
                    )}

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSelect(track)}
                      className="!py-1 !px-3 !text-xs !bg-apple-gray-900 !text-white hover:!bg-apple-gray-800"
                    >
                      Choose
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* No results message */}
          {hasSearched && !loading && results.length === 0 && (
            <div className="mt-2 p-3 bg-apple-gray-50 rounded-xl border border-apple-gray-200 text-center text-xs text-apple-gray-600">
              {error ? error : `No songs found for "${query}". Try searching with artist name.`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SongSearch;
