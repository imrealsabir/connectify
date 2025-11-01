'use client';
import React, { useEffect, useState } from 'react';
import { getCreators, getCreatorProfile } from './actions';
import { Eye, User, MessageCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DiscoverCreatorsPage() {
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const { ok, creators, error } = await getCreators();
      if (ok) setCreators(creators);
      else setError(error);
      setLoading(false);
    }
    load();
  }, []);

  async function openProfileModal(creator) {
    setModalOpen(true);
    setProfile(null);
    const { ok, profile, error } = await getCreatorProfile(creator.id);
    if (ok) setProfile(profile);
    else setError(error);
  }

  function parseCategories(c) {
    if (!c) return 'General';
    if (Array.isArray(c)) return c.join(', ');
    if (typeof c === 'object') return Object.values(c).join(', ');
    return c;
  }

  return (
    <main className="flex-1 overflow-y-auto p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Discover Creators</h1>
            <p className="text-gray-600 mt-1">Find and message creators for collaboration.</p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading creators...</div>
        ) : error ? (
          <div className="p-4 bg-red-50 text-red-700 rounded">{error}</div>
        ) : creators.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No creators found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators.map((creator) => (
              <div
                key={creator.id}
                className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-gray-100 rounded-full overflow-hidden flex items-center justify-center">
                    {creator.avatar_url ? (
                      <img src={creator.avatar_url} alt={creator.username} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{creator.full_name || 'Unnamed'}</h3>
                    <p className="text-sm text-gray-500">@{creator.username}</p>
                  </div>
                </div>

                <div className="text-sm text-gray-600 mb-3">
                  <span className="font-medium">Categories:</span> {parseCategories(creator.categories)}
                </div>

                <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                  <div>
                    <div className="text-lg font-semibold">250K</div>
                    <div className="text-xs text-gray-500">Followers</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold">4.8%</div>
                    <div className="text-xs text-gray-500">Engagement</div>
                  </div>
                  <div>
                    <div className="text-lg font-semibold">5</div>
                    <div className="text-xs text-gray-500">Rating</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => openProfileModal(creator)}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white py-2 rounded-lg hover:bg-gray-800 transition"
                  >
                    <Eye className="w-4 h-4" /> View Profile
                  </button>
                  <button
                    onClick={() => router.push(`/brand/messages?to=${creator.id}`)}
                    className="flex-1 flex items-center justify-center gap-2 border border-gray-300 py-2 rounded-lg hover:bg-gray-100 transition"
                  >
                    <MessageCircle className="w-4 h-4" /> Message
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && profile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-start gap-6 mb-6">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-100">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400 m-auto mt-7" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-semibold">{profile.full_name}</h2>
                <p className="text-gray-600">@{profile.username}</p>
                <p className="text-sm text-gray-500 mb-3">{profile.bio || 'No bio available.'}</p>
                <p className="text-sm"><span className="font-medium">Categories:</span> {parseCategories(profile.categories)}</p>
              </div>
            </div>

            <button
              onClick={() => router.push(`/brand/messages?to=${profile.id}`)}
              className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium hover:bg-gray-800"
            >
              Message Creator
            </button>

            <div className="flex justify-end mt-6">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
