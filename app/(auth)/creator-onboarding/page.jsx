'use client';

import React, { useEffect, useState } from 'react';
import { Camera, Instagram, Youtube, Twitter, Music } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client'; // client instance

const COUNTRIES = [
  'United States','United Kingdom','Canada','Australia','India','Pakistan','Germany','France','Netherlands',
  'Brazil','Mexico','Spain','Italy','Sweden','Norway','Denmark','Finland','Japan','South Korea','China',
  'South Africa','Nigeria','Egypt','Saudi Arabia','United Arab Emirates','Turkey','Indonesia','Philippines',
  'Malaysia','Thailand','Vietnam','Argentina','Chile','Colombia','Peru','Poland','Belgium','Switzerland',
  'Austria','Ireland','New Zealand','Russia'
];

export default function OnboardingCreatorPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Ensure user is signed-in and is a creator
  useEffect(() => {
    async function checkSession() {
      try {
        const {
          data: { user: currentUser },
          error,
        } = await supabase.auth.getUser();

        if (error || !currentUser) {
          router.push('/login');
          return;
        }

        setUser(currentUser);

        const { data: profile, error: profErr } = await supabase
          .from('profiles')
          .select('role, onboarding_complete, username, full_name')
          .eq('id', currentUser.id)
          .maybeSingle();

        if (profErr || !profile) {
          router.push('/creator-signup');
          return;
        }

        // Only creators can access onboarding
        if (profile.role !== 'creator') {
          router.push('/brand/dashboard');
          return;
        }

        // If already onboarded, send to dashboard
        if (profile.onboarding_complete) {
          router.push('/creator/dashboard');
        }
      } catch (err) {
        router.push('/login');
      }
    }
    checkSession();
  }, [router]);

  useEffect(() => {
    if (!profilePhoto) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(profilePhoto);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [profilePhoto]);

  const handleCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedCategories((prev) => {
      const exists = prev.includes(value);
      const next = exists ? prev.filter((c) => c !== value) : [...prev, value];
      if (next.length > 3) {
        // show small UX hint; do not add more
        return prev;
      }
      return next;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      setProfilePhoto(file);
    }
  };

  async function handleCreatorOnboarding(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) {
      setError('You are not signed in.');
      return;
    }

    const form = e.currentTarget;
    const fd = new FormData(form);

    const bio = (fd.get('bio') || '').toString().trim();
    const location = (fd.get('location') || '').toString().trim();
    const categories = selectedCategories;
    const instagram = (fd.get('instagram') || '').toString().trim();
    const youtube = (fd.get('youtube') || '').toString().trim();
    const twitter = (fd.get('twitter') || '').toString().trim();
    const tiktok = (fd.get('tiktok') || '').toString().trim();

    if (!bio) {
      setError('Please add a short bio.');
      return;
    }
    if (bio.length > 300) {
      setError('Bio must be 300 characters or less.');
      return;
    }
    if (!Array.isArray(categories) || categories.length === 0) {
      setError('Select at least one content category.');
      return;
    }
    if (categories.length > 3) {
      setError('Select up to 3 categories.');
      return;
    }
    if (!instagram && !youtube && !twitter && !tiktok) {
      setError('Add at least one social media account.');
      return;
    }
    if (!location) {
      setError('Please select your country.');
      return;
    }

    setLoading(true);

    try {
      // 1) upload avatar if exists
      let avatar_url = null;
      if (profilePhoto) {
        const ext = profilePhoto.name.split('.').pop();
        const key = `avatars/${user.id}_${Date.now()}.${ext}`;

        const { data: uploadData, error: uploadErr } = await supabase.storage
          .from('avatars')
          .upload(key, profilePhoto, {
            cacheControl: '3600',
            upsert: false,
            contentType: profilePhoto.type,
          });

        if (uploadErr) {
          throw new Error(uploadErr.message || 'Failed to upload image');
        }

        const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(key);
        avatar_url = urlData?.publicUrl ?? null;
      }

      // 2) update profiles row
      const updatePayload = {
        bio,
        location,
        categories,
        social: {
          instagram: instagram || null,
          youtube: youtube || null,
          twitter: twitter || null,
          tiktok: tiktok || null,
        },
        onboarding_complete: true,
        avatar_url,
        updated_at: new Date().toISOString(),
      };

      const { error: updErr } = await supabase
        .from('profiles')
        .update(updatePayload)
        .eq('id', user.id);

      if (updErr) {
        throw new Error(updErr.message || 'Failed to update profile');
      }

      setSuccess('Profile saved successfully! Redirecting...');
      setTimeout(() => {
        router.push('/creator/dashboard');
      }, 500);
    } catch (err) {
      setError(err?.message || 'Failed to complete onboarding. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-gray-50">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold tracking-tight mb-2">Build your creator profile</h1>
          <p className="text-gray-600">Showcase your work and reach to brands</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">{success}</div>}

          <form className="space-y-6" onSubmit={handleCreatorOnboarding} noValidate>
            <div className="flex items-center space-x-4">
              <div
                className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-300 transition-colors overflow-hidden"
                onClick={() => document.getElementById('profile-photo').click()}
                role="button"
                tabIndex={0}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="profile preview" className="w-full h-full object-cover" style={{ width: 128, height: 128 }} />
                ) : (
                  <Camera className="w-8 h-8 text-gray-500" />
                )}
              </div>

              <div>
                <div className="text-sm font-medium mb-1">Profile Photo</div>
                <div className="text-xs text-gray-500">Upload a clear face/portrait photo</div>
                <input type="file" id="profile-photo" accept="image/*" className="hidden" onChange={handleFileChange} />
                <button type="button" onClick={() => document.getElementById('profile-photo').click()} className="text-xs text-gray-900 hover:underline mt-1">
                  Choose file
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea name="bio" rows="3" maxLength={300} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200" placeholder="Tell brands about yourself..." required />
              <p className="text-xs text-gray-500 mt-1">Maximum 300 characters</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Content Categories (Select up to 3)</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['fashion','Fashion & Beauty'],
                  ['tech','Tech & Gaming'],
                  ['food','Food & Beverage'],
                  ['fitness','Fitness & Wellness'],
                  ['travel','Travel & Lifestyle'],
                  ['business','Business & Finance'],
                ].map(([val, label]) => (
                  <label key={val} className={`relative flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-200 ${selectedCategories.includes(val) ? 'border-gray-900 bg-gray-50' : 'border-gray-300'}`}>
                    <input type="checkbox" name="category" value={val} className="mr-3" onChange={handleCategoryChange} checked={selectedCategories.includes(val)} />
                    <span className="text-sm font-medium">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Social Media Accounts</label>
              <div className="space-y-3">
                <div className="flex items-center space-x-3"><Instagram className="w-5 h-5 text-black" /><input name="instagram" type="text" placeholder="Instagram" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200" /></div>
                <div className="flex items-center space-x-3"><Youtube className="w-5 h-5 text-black" /><input name="youtube" type="text" placeholder="YouTube channel" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200" /></div>
                <div className="flex items-center space-x-3"><Twitter className="w-5 h-5 text-black" /><input name="twitter" type="text" placeholder="Twitter/X" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200" /></div>
                <div className="flex items-center space-x-3"><Music className="w-5 h-5 text-black" /><input name="tiktok" type="text" placeholder="TikTok" className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200" /></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">Add at least one social media account</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
              <select name="location" required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 transition-all duration-200">
                <option value="">Select your country</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <button type="submit" disabled={loading} className="w-full px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-all duration-200 font-medium disabled:opacity-50">
                {loading ? 'Saving...' : 'Complete Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
