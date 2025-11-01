// app/actions/authActions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * ensureProfile({ userId, email, role, metadata })
 * - upserts a profiles row with the given id using the service role
 * - returns { ok: true, profile } or { error: 'message' }
 */
export async function ensureProfile({ userId, email, role = 'brand', metadata = {} }) {
  try {
    if (!userId) return { error: 'Missing userId' };

    const now = new Date().toISOString();
    const payload = {
      id: userId,
      email: email || null,
      role: role || 'brand',
      username: metadata?.username || null,
      brand_name: metadata?.brand_name || null,
      onboarding_complete: role === 'brand' ? true : false,
      created_at: now,
      updated_at: now,
    };

    // Upsert so it creates or updates safely
    const { data, error } = await supabaseAdmin.from('profiles').upsert(payload, { returning: 'representation' });

    if (error) {
      console.error('[ensureProfile] db error', error);
      return { error: error.message || 'Failed to upsert profile' };
    }

    const profile = Array.isArray(data) ? data[0] : data;
    return { ok: true, profile };
  } catch (err) {
    console.error('[ensureProfile] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}

