// app/brand/settings/actions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * updateBrandSettings(formData)
 * Expects FormData keys:
 *  - user_id (required)
 *  - brand_name
 *  - website
 *  - bio
 *  - email
 *  - avatar_url (optional)  <-- new
 *
 * Returns { ok: true, profile } or { error: '...' }
 */
export async function updateBrandSettings(formData) {
  try {
    const userId = formData.get('user_id')?.toString();
    if (!userId) return { error: 'Missing user id' };

    const brand_name = formData.get('brand_name')?.toString().trim() || null;
    const website = formData.get('website')?.toString().trim() || null;
    const bio = formData.get('bio')?.toString().trim() || null;
    const email = formData.get('email')?.toString().trim() || null;
    const avatar_url = formData.get('avatar_url')?.toString().trim() || null;

    if (!brand_name) return { error: 'Brand name is required' };

    const payload = {
      id: userId,
      brand_name,
      website,
      bio,
      email,
      avatar_url,
      updated_at: new Date().toISOString(),
    };

    // Upsert: create if missing, update if exists
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .upsert(payload, { returning: 'representation' });

    if (error) {
      console.error('[updateBrandSettings] db error', error);
      return { error: error.message || 'Database error' };
    }

    const profile = Array.isArray(data) ? data[0] : data;
    return { ok: true, profile };
  } catch (err) {
    console.error('[updateBrandSettings] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}
