'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function getCreators() {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, username, full_name, avatar_url, categories, role')
      .eq('role', 'creator')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[getCreators] db error', error);
      return { error: error.message };
    }
    return { ok: true, creators: data };
  } catch (err) {
    console.error('[getCreators] unexpected', err);
    return { error: err.message };
  }
}

export async function getCreatorProfile(id) {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('id, username, full_name, bio, avatar_url, categories, social')
      .eq('id', id)
      .single();

    if (error) {
      console.error('[getCreatorProfile] db error', error);
      return { error: error.message };
    }
    return { ok: true, profile: data };
  } catch (err) {
    console.error('[getCreatorProfile] unexpected', err);
    return { error: err.message };
  }
}
