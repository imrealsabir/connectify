// app/(auth)/brand-signup/actions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * Check if a username already exists.
 * Returns { available: true } or { available: false } or { error: '...' }
 */
export async function checkUsername(username) {
  try {
    if (!username || typeof username !== 'string') {
      return { error: 'Invalid username' };
    }

    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('username', username)
      .limit(1);

    if (error) {
      console.error('[checkUsername] db error', error);
      return { error: 'Database error while checking username' };
    }

    return { available: !data || data.length === 0 };
  } catch (err) {
    console.error('[checkUsername] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}

/**
 * Create a brand profile row (service role)
 * Accepts object: { userId, email, brandName, username }
 */
export async function createBrandProfile({ userId, email, brandName, username }) {
  try {
    if (!userId) return { error: 'Missing userId' };

    const insertPayload = {
      id: userId,
      email: email || null,
      role: 'brand',
      brand_name: brandName || null,
      username: username || null,
      onboarding_complete: true, // brands skip onboarding by requirement
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabaseAdmin.from('profiles').insert(insertPayload);

    if (error) {
      console.error('[createBrandProfile] insert error', error);
      return { error: error.message || 'Failed to create profile' };
    }

    return { ok: true };
  } catch (err) {
    console.error('[createBrandProfile] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}
