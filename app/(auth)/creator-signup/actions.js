// app/(auth)/creator-signup/actions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server'; // service-role client

/**
 * Server action: create creator user + profile
 * Expects a FormData instance
 * Returns: { ok: true, userId } or { error: '...' }
 */
export async function creatorSignup(formData) {
  try {
    const full_name = formData.get('full_name')?.toString().trim();
    const username = formData.get('username')?.toString().trim();
    const email = formData.get('email')?.toString().trim();
    const password = formData.get('password')?.toString();

    if (!full_name || !username || !email || !password) {
      return { error: 'Please fill all required fields.' };
    }

    // Basic server-side validation
    if (username.length < 3 || username.length > 32) {
      return { error: 'Username must be between 3 and 32 characters.' };
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return { error: 'Username can contain only letters, numbers, dot, dash and underscore.' };
    }

    // Check username uniqueness
    const { data: existing, error: checkErr } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('username', username)
      .limit(1);

    if (checkErr) {
      return { error: 'Error checking username availability.' };
    }
    if (existing && existing.length > 0) {
      return { error: 'Username already taken. Choose another.' };
    }

    // Create the auth user using admin.createUser (service role)
    const { data: createData, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { role: 'creator', full_name, username },
      email_confirm: true, // optional: adjust if you need email confirmation flow
    });

    if (createErr) {
      return { error: createErr.message || 'Failed to create auth user.' };
    }

    const user = createData?.user ?? createData;
    if (!user?.id) {
      return { error: 'Failed to get created user id.' };
    }

    // Insert profile row; since this runs with service role, RLS is bypassed
    const { error: profileErr } = await supabaseAdmin.from('profiles').insert({
      id: user.id,
      full_name,
      username,
      email,
      role: 'creator',
      onboarding_complete: false, // key: creator must finish onboarding
      created_at: new Date().toISOString(),
    });

    if (profileErr) {
      // could be unique constraint violation or other DB error
      return { error: profileErr.message || 'Failed to create profile.' };
    }

    return { ok: true, userId: user.id };
  } catch (err) {
    return { error: err?.message || 'Server error during signup.' };
  }
}
