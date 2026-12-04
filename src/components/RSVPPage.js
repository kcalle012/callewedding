import React, { useState } from 'react';
import Card from './ui/Card';
import Button from './ui/Button';
import Input from './ui/Input';
import SongSearch from './SongSearch';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5002';

function RSVPPage() {
  const [formData, setFormData] = useState({ name: '', email: '', attending: true, contact: '', dietaryRestrictions: '' });
  const [selectedSong, setSelectedSong] = useState(null);
  const [songNote, setSongNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${BACKEND_URL}/rsvp/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email.trim(),
          attending: formData.attending ? [formData.name.trim()] : [],
          declined: !formData.attending ? [formData.name.trim()] : [],
          contact: formData.contact,
          dietaryRestrictions: formData.dietaryRestrictions,
          song: selectedSong,
          songNote,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        setError(data.message || 'Something went wrong submitting your RSVP.');
      }
    } catch (err) {
      setError('Could not connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white pt-24 pb-20">
        <div className="section-container max-w-lg mx-auto">
          <Card className="p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-semibold text-apple-gray-900 mb-2">
              Thank you, {formData.name}!
            </h2>
            <p className="text-apple-gray-600 mb-4">
              {formData.attending
                ? "Your RSVP has been confirmed. We can't wait to celebrate together!"
                : 'Thank you for letting us know. You will be missed!'}
            </p>

            {selectedSong && (
              <div className="my-6 p-4 bg-apple-gray-50 rounded-2xl border border-apple-gray-200 text-left">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1DB954] bg-[#1DB954]/10 px-2 py-0.5 rounded-full">
                  🎵 Added to Wedding Playlist
                </span>
                <div className="flex items-center gap-3 mt-3">
                  {selectedSong.albumArt && (
                    <img
                      src={selectedSong.albumArt}
                      alt={selectedSong.name}
                      className="w-12 h-12 rounded-lg object-cover shadow-xs"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-apple-gray-900 truncate">
                      {selectedSong.name}
                    </p>
                    <p className="text-xs text-apple-gray-600 truncate">
                      {selectedSong.artist}
                    </p>
                  </div>
                </div>
                {songNote && (
                  <p className="text-xs text-apple-gray-500 mt-2 italic border-t border-apple-gray-200 pt-2">
                    &ldquo;{songNote}&rdquo;
                  </p>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-24 pb-20">
      <div className="section-container max-w-lg mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-semibold text-apple-gray-900 mb-2">
            RSVP
          </h1>
          <p className="text-apple-gray-600">
            Please let us know if you will be joining our special day.
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-apple-gray-700 mb-2">
                Your Full Name
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Jane & John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-apple-gray-700 mb-2">
                Email Address
              </label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-apple-gray-700 mb-2">
                Phone Number
              </label>
              <Input
                type="tel"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                placeholder="+1 (555) 000-0000"
              />
            </div>

            <div>
              <label className="flex items-center gap-3 p-4 rounded-xl border border-apple-gray-200 cursor-pointer hover:bg-apple-gray-50 transition-colors">
                <input
                  type="checkbox"
                  name="attending"
                  checked={formData.attending}
                  onChange={handleChange}
                  className="w-5 h-5 accent-apple-gray-900 rounded"
                />
                <span className="text-apple-gray-900 font-medium">
                  Joyfully accepts / Attending
                </span>
              </label>
            </div>

            {/* Dietary Restrictions */}
            <div>
              <label className="block text-sm font-medium text-apple-gray-700 mb-1">
                Dietary Restrictions / Food Allergies
              </label>
              <p className="text-xs text-apple-gray-500 mb-2">
                Please let us know if you have any dietary restrictions, allergies, or special food requirements (optional).
              </p>
              <textarea
                name="dietaryRestrictions"
                value={formData.dietaryRestrictions}
                onChange={handleChange}
                placeholder="e.g., Vegetarian, Vegan, Gluten-Free, Nut allergy, None..."
                rows={3}
                className="input-apple w-full resize-none text-sm"
              />
            </div>

            {/* Spotify Song Request for Wedding Playlist */}
            <div className="pt-4 border-t border-apple-gray-200">
              <SongSearch
                selectedSong={selectedSong}
                onSelectSong={setSelectedSong}
                onClearSong={() => { setSelectedSong(null); setSongNote(''); }}
                songNote={songNote}
                onChangeNote={setSongNote}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Submitting...' : 'Submit RSVP'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default RSVPPage;
