// app/actions/paymentActions.js
'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

/**
 * markPaymentPaid(paymentId, by) - marks a payment as 'paid'
 * - paymentId: string
 * - by: optional string (actor id for audit)
 * Returns { ok: true, payment } or { error: '...' }
 */
export async function markPaymentPaid(paymentId, by = null) {
  try {
    if (!paymentId) return { error: 'Missing payment id' };

    const updated_at = new Date().toISOString();
    const payload = {
      status: 'paid',
      paid_at: updated_at,
      updated_at,
      last_updated_by: by,
    };

    const { data, error } = await supabaseAdmin
      .from('transactions')
      .update(payload)
      .eq('id', paymentId)
      .select('*')
      .single();

    if (error) {
      console.error('[markPaymentPaid] db error', error);
      return { error: error.message || 'Failed to mark paid' };
    }

    return { ok: true, payment: data };
  } catch (err) {
    console.error('[markPaymentPaid] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}

/**
 * createPayment(payload) - convenience to create a payment row (for testing)
 * Accepts an object with at least: brand_id, creator_id, amount, currency, campaign_id, description
 */
export async function createPayment(payload = {}) {
  try {
    if (!payload?.brand_id || !payload?.amount) {
      return { error: 'brand_id and amount required' };
    }
    const now = new Date().toISOString();
    const row = {
      brand_id: payload.brand_id,
      creator_id: payload.creator_id || null,
      campaign_id: payload.campaign_id || null,
      amount: payload.amount,
      currency: payload.currency || 'USD',
      description: payload.description || null,
      status: payload.status || 'pending',
      created_at: now,
      updated_at: now,
    };

    const { data, error } = await supabaseAdmin
      .from('transactions')
      .insert(row)
      .select('*')
      .single();

    if (error) {
      console.error('[createPayment] db error', error);
      return { error: error.message || 'Failed to create payment' };
    }
    return { ok: true, payment: data };
  } catch (err) {
    console.error('[createPayment] unexpected', err);
    return { error: err?.message || 'Server error' };
  }
}
