// app/brand/campaigns/actions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

function parsePlatforms(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw.toString().split(',').map(s => s.trim()).filter(Boolean);
  }
}

function toISO(val) {
  if (!val) return null;
  const d = new Date(val.toString());
  if (isNaN(d.getTime())) return null;
  return d.toISOString();
}

export async function createCampaign(formData) {
  try {
    const brand_id = formData.get('brand_id')?.toString();
    const title = formData.get('title')?.toString()?.trim();

    if (!brand_id) return { error: 'Missing brand_id (must be authenticated user id).' };
    if (!title) return { error: 'Title required' };

    const payload = {
      brand_id,
      title,
      description: formData.get('description')?.toString() ?? null,
      platforms: parsePlatforms(formData.get('platforms')?.toString()),
      category: formData.get('category')?.toString() ?? null,
      status: formData.get('status')?.toString() ?? 'draft',
      budget: formData.get('budget') ? parseFloat(formData.get('budget').toString()) : null,
      start_date: toISO(formData.get('start_date')),
      end_date: toISO(formData.get('end_date')),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    console.log('[createCampaign] payload preview', {
      brand_id: payload.brand_id,
      title: payload.title,
      start_date: payload.start_date,
      end_date: payload.end_date,
    });

    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .insert(payload)
      .select('*')
      .single();

    if (error) {
      console.error('[createCampaign] db error', error);
      return { error: error.message || 'DB error' };
    }

    return { ok: true, campaign: data };
  } catch (err) {
    console.error('[createCampaign] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}

export async function updateCampaign(formData) {
  try {
    const id = formData.get('id')?.toString();
    if (!id) return { error: 'Missing campaign id' };

    // fetch existing to optionally validate ownership or present better errors
    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from('campaigns')
      .select('id, brand_id')
      .eq('id', id)
      .single();

    if (fetchErr) {
      console.error('[updateCampaign] fetch existing error', fetchErr);
      return { error: fetchErr.message || 'Failed to fetch campaign' };
    }
    if (!existing) return { error: 'Campaign not found' };

    // We expect client to pass brand_id and to match existing brand_id (extra guard)
    const sentBrandId = formData.get('brand_id')?.toString();
    if (sentBrandId && sentBrandId !== existing.brand_id) {
      return { error: 'brand_id mismatch (unauthorized update attempt).' };
    }

    const title = formData.get('title')?.toString()?.trim();
    if (!title) return { error: 'Title required' };

    const payload = {
      title,
      description: formData.get('description')?.toString() ?? null,
      platforms: parsePlatforms(formData.get('platforms')?.toString()),
      category: formData.get('category')?.toString() ?? null,
      status: formData.get('status')?.toString() ?? 'draft',
      budget: formData.get('budget') ? parseFloat(formData.get('budget').toString()) : null,
      start_date: toISO(formData.get('start_date')) ?? existing.start_date ?? null,
      end_date: toISO(formData.get('end_date')) ?? existing.end_date ?? null,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      console.error('[updateCampaign] db error', error);
      return { error: error.message || 'DB error' };
    }
    return { ok: true, campaign: data };
  } catch (err) {
    console.error('[updateCampaign] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}

export async function deleteCampaign(campaignId, opts = {}) {
  try {
    if (!campaignId) return { error: 'Missing campaign id' };

    // optionally check ownership if client passes brand_id (extra guard)
    const sentBrandId = opts.brand_id;

    if (sentBrandId) {
      const { data: row, error: fetchErr } = await supabaseAdmin
        .from('campaigns')
        .select('id, brand_id')
        .eq('id', campaignId)
        .single();

      if (fetchErr) {
        console.error('[deleteCampaign] fetch error', fetchErr);
        return { error: fetchErr.message || 'Failed to fetch campaign' };
      }
      if (!row) return { error: 'Campaign not found' };
      if (row.brand_id !== sentBrandId) return { error: 'Not authorized to delete this campaign' };
    }

    const { data, error } = await supabaseAdmin
      .from('campaigns')
      .delete()
      .eq('id', campaignId)
      .select('*')
      .single();

    if (error) {
      console.error('[deleteCampaign] db error', error);
      return { error: error.message || 'DB error' };
    }
    return { ok: true, campaign: data };
  } catch (err) {
    console.error('[deleteCampaign] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}
