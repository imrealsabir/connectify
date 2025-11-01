'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { updateBrandSettings } from './actions'; // server action
import { ensureProfile } from '@/app/actions/authActions'; // optional ensure if you already have this

export default function BrandSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // form fields
  const [brandName, setBrandName] = useState('');
  const [username, setUsername] = useState('');
  const [website, setWebsite] = useState('');
  const [bio, setBio] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // avatar handling
  const [file, setFile] = useState(null); // File object
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function init() {
      setLoading(true);
      try {
        const { data: userData } = await supabase.auth.getUser();
        const currentUser = userData?.user ?? null;
        if (!currentUser) {
          router.push('/login');
          return;
        }
        if (!mounted) return;
        setUser(currentUser);

        // get profile row
        const { data: prof, error: profErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single();

        if (profErr) {
          console.warn('[brand-settings] profile fetch warning', profErr);
        }

        let finalProfile = prof ?? null;

        if (!finalProfile) {
          // create minimal profile if missing
          try {
            const ensureRes = await ensureProfile({
              userId: currentUser.id,
              email: currentUser.email,
              role: currentUser?.user_metadata?.role ?? 'brand',
              metadata: currentUser?.user_metadata ?? {},
            });
            if (ensureRes?.ok) finalProfile = ensureRes.profile;
          } catch (e) {
            console.warn('[brand-settings] ensureProfile failed', e);
          }
        }

        setProfile(finalProfile);
        setBrandName(finalProfile?.brand_name ?? '');
        setUsername(finalProfile?.username ?? (currentUser?.user_metadata?.username ?? ''));
        setWebsite(finalProfile?.website ?? '');
        setBio(finalProfile?.bio ?? '');
        setContactEmail(finalProfile?.email ?? currentUser?.email ?? '');

        // preview from existing avatar_url
        setPreviewUrl(finalProfile?.avatar_url ?? '');
      } catch (err) {
        console.error('[brand-settings] init error', err);
        setError('Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();
    return () => (mounted = false);
  }, [router]);

  // create/revoke preview URL when file changes
  useEffect(() => {
    if (!file) return setPreviewUrl((p) => p); // keep existing preview if no new file
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    // optional size/type checks:
    if (!f.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }
    setError('');
    setFile(f);
  }

  async function uploadAvatarAndGetUrl(userId) {
    if (!file) return profile?.avatar_url ?? null;
    try {
      setUploadingAvatar(true);
      const ext = file.name.split('.').pop();
      const key = `avatars/${userId}_${Date.now()}.${ext}`;

      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(key, file, { cacheControl: '3600', upsert: true, contentType: file.type });

      console.log('[brand-settings] storage upload result', { uploadData, uploadErr });
      if (uploadErr) {
        throw new Error(uploadErr.message || 'Failed to upload avatar');
      }

      const { data: urlData } = await supabase.storage.from('avatars').getPublicUrl(key);
      const publicUrl = urlData?.publicUrl ?? null;
      console.log('[brand-settings] avatar publicUrl', publicUrl);
      return publicUrl;
    } finally {
      setUploadingAvatar(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) {
      setError('Not authenticated');
      return;
    }
    if (!brandName.trim()) {
      setError('Brand name is required');
      return;
    }

    setSaving(true);
    try {
      // 1) upload avatar if a new file is selected
      let avatar_url = profile?.avatar_url ?? null;
      if (file) {
        avatar_url = await uploadAvatarAndGetUrl(user.id);
        if (!avatar_url) throw new Error('Avatar upload failed');
      }

      // 2) call server action to upsert profile (ensures service role used)
      const fd = new FormData();
      fd.set('user_id', user.id);
      fd.set('brand_name', brandName.trim());
      fd.set('website', website.trim());
      fd.set('bio', bio.trim());
      fd.set('email', contactEmail.trim());
      if (avatar_url) fd.set('avatar_url', avatar_url);

      const res = await updateBrandSettings(fd);
      console.log('[brand-settings] update result', res);
      if (res?.error) throw new Error(res.error);

      setProfile(res.profile ?? res.profile);
      setSuccess('Settings saved');

      // update preview (already set). Now trigger a full reload so your layout/sidebar reads updated profile.
      setTimeout(() => {
        // small delay so user sees success
        window.location.reload();
      }, 700);
    } catch (err) {
      console.error('[brand-settings] save error', err);
      setError(err?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex-1 overflow-y-auto p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="text-gray-600 mt-1">Update your brand profile and contact details.</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {loading ? (
            <div className="py-12 text-center text-gray-500">Loading profile...</div>
          ) : (
            <form onSubmit={handleSave} className="space-y-6">
              {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded">{error}</div>}
              {success && <div className="p-3 bg-green-50 border border-green-200 text-green-700 rounded">{success}</div>}

              <div className="flex items-center space-x-6">
                <div
                  className="w-32 h-32 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center cursor-pointer"
                  onClick={() => document.getElementById('avatar-input')?.click()}
                >
                  {previewUrl ? (
                    <img src={previewUrl} alt="avatar preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-gray-500">No avatar</div>
                  )}
                </div>

                <div>
                  <input id="avatar-input" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                  <button
                    type="button"
                    onClick={() => document.getElementById('avatar-input')?.click()}
                    className="text-sm text-gray-900 hover:underline"
                  >
                    Choose avatar
                  </button>
                  {uploadingAvatar && <div className="text-xs text-gray-500 mt-1">Uploading avatar…</div>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Brand name</label>
                <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} required className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Username</label>
                <input type="text" value={username} disabled className="mt-1 w-full px-4 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed" />
                <p className="text-xs text-gray-500 mt-1">Username is fixed. Contact support to change it.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Website</label>
                <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://example.com" className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Contact email</label>
                <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="contact@brand.com" className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Bio</label>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} maxLength={500} className="mt-1 w-full px-4 py-2 border border-gray-300 rounded-lg" placeholder="Short description about your brand..." />
              </div>

              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
