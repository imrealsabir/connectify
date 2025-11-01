// app/creator-onboarding/actions.js
'use server';

import { createServerSupabaseClient } from '@/lib/supabase/serverClient';
import { supabaseAdmin } from '@/lib/supabase/server';
import { v4 as uuidv4 } from 'uuid';

export async function completeCreatorOnboarding(formData) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: userData, error: userErr } = await supabase.auth.getUser();

    if (userErr || !userData?.user) {
      return { error: 'Not authenticated' };
    }

    const user = userData.user;
    const userId = user.id;

    const bio = formData.get('bio')?.toString().trim() || null;
    const location = formData.get('location')?.toString().trim() || null;
    const categoriesRaw = formData.get('categories')?.toString() || '[]';
    let categories;
    try { categories = JSON.parse(categoriesRaw); } catch { categories = []; }
    const instagram = formData.get('instagram')?.toString().trim() || null;
    const youtube = formData.get('youtube')?.toString().trim() || null;
    const twitter = formData.get('twitter')?.toString().trim() || null;
    const tiktok = formData.get('tiktok')?.toString().trim() || null;

    if (!bio) return { error: 'Bio is required' };
    if (!location) return { error: 'Location is required' };
    if (!Array.isArray(categories) || categories.length === 0 || categories.length > 3) {
      return { error: 'Select 1 to 3 categories' };
    }
    if (!instagram && !youtube && !twitter && !tiktok) {
      return { error: 'Add at least one social account' };
    }

    // upload file to storage if present
    const uploadedFile = formData.get('profile_photo');
    let publicUrl = null;

    if (uploadedFile && uploadedFile.size && uploadedFile.name) {
      const arrayBuffer = await uploadedFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const ext = uploadedFile.name.split('.').pop();
      const filename = `${userId}_${uuidv4()}.${ext}`;
      const path = `avatars/${filename}`;

      const uploadRes = await supabaseAdmin.storage.from('avatars').upload(path, buffer, { 
        contentType: uploadedFile.type, 
        upsert: false 
      });

      if (uploadRes.error) {
        return { error: uploadRes.error.message || 'Failed to upload image' };
      }

      const { data: urlData } = supabaseAdmin.storage.from('avatars').getPublicUrl(path);
      publicUrl = urlData?.publicUrl || null;
    }

    const updatePayload = {
      bio,
      location,
      categories,
      social: { instagram, youtube, twitter, tiktok },
      onboarding_complete: true,
      avatar_url: publicUrl,
      updated_at: new Date().toISOString(),
    };

    const { error: updErr } = await supabaseAdmin.from('profiles').update(updatePayload).eq('id', userId);
    if (updErr) {
      return { error: updErr.message || 'Failed to update profile' };
    }

    return { ok: true };
  } catch (err) {
    return { error: err?.message || 'Server error' };
  }
}
