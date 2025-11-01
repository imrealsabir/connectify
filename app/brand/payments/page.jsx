'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { markPaymentPaid } from './actions'; // server action
import { DownloadCloud, Check, Eye } from 'lucide-react';

export default function BrandPaymentsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selected, setSelected] = useState(null); // payment details modal

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      try {
        const { data: authData } = await supabase.auth.getUser();
        const currentUser = authData?.user ?? null;
        if (!currentUser) {
          router.push('/login');
          return;
        }
        if (!mounted) return;
        setUser(currentUser);
        await fetchPayments(currentUser.id);
      } catch (err) {
        console.error('[payments] init error', err);
        setError('Failed to initialize payments');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => (mounted = false);
  }, [router]);

  async function fetchPayments(brandId) {
    setError('');
    try {
      const { data, error: fetchErr } = await supabase
        .from('transactions')
        .select('id, brand_id, creator_id, campaign_id, amount, currency, status, description, metadata, created_at, paid_at')
        .eq('brand_id', brandId)
        .order('created_at', { ascending: false });

      if (fetchErr) {
        console.error('[payments] fetch error', fetchErr);
        setError(fetchErr.message || 'Failed to load payments');
        setPayments([]);
        return;
      }
      setPayments(data || []);
    } catch (err) {
      console.error('[payments] fetch threw', err);
      setError('Failed to load payments');
      setPayments([]);
    }
  }

  const stats = useMemo(() => {
    const total = payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const paid = payments.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount || 0), 0);
    const pendingCount = payments.filter((p) => p.status === 'pending').length;
    const totalCount = payments.length;
    return { total, paid, pendingCount, totalCount };
  }, [payments]);

  async function handleMarkPaid(paymentId) {
    setError('');
    setSuccess('');
    setProcessingId(paymentId);
    try {
      // call server action to mark paid (service role)
      const res = await markPaymentPaid(paymentId, user?.id ?? null);
      console.log('[payments] markPaid result', res);
      if (res?.error) throw new Error(res.error);
      setSuccess('Payment marked as paid');
      // refresh list
      await fetchPayments(user.id);
      // close modal if it was showing
      setSelected(null);
    } catch (err) {
      console.error('[payments] mark paid error', err);
      setError(err?.message || 'Failed to mark payment paid');
    } finally {
      setProcessingId(null);
      // clear success after a short time
      setTimeout(() => setSuccess(''), 2500);
    }
  }

  function exportCSV() {
    if (!payments || payments.length === 0) return;
    const header = ['id', 'campaign_id', 'creator_id', 'amount', 'currency', 'status', 'description', 'created_at', 'paid_at'];
    const rows = payments.map((p) =>
      header.map((h) => {
        const v = p[h] ?? (p.metadata && p.metadata[h]) ?? '';
        // escape quotes
        return typeof v === 'object' ? JSON.stringify(v) : ('' + v).replace(/"/g, '""');
      }).map((cell) => `"${cell}"`).join(',')
    );
    const csv = [header.map((h) => `"${h}"`).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Payments</h1>
            <p className="text-gray-600 mt-1">View and manage payments for your brand campaigns.</p>
          </div>

          <div className="flex items-center space-x-3">
            <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 border rounded-lg bg-white hover:bg-gray-50">
              <DownloadCloud className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-4">
            <div className="text-sm text-gray-500">Total payments</div>
            <div className="text-xl font-semibold mt-1">{stats.totalCount}</div>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="text-sm text-gray-500">Amount (all)</div>
            <div className="text-xl font-semibold mt-1">${(stats.total || 0).toLocaleString()}</div>
          </div>
          <div className="bg-white rounded-xl border p-4">
            <div className="text-sm text-gray-500">Amount paid</div>
            <div className="text-xl font-semibold mt-1">${(stats.paid || 0).toLocaleString()}</div>
            <div className="text-xs text-gray-500 mt-1">{stats.pendingCount} pending</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border overflow-x-auto">
          {loading ? (
            <div className="p-6 text-center text-gray-500">Loading payments…</div>
          ) : (
            <>
              {error && <div className="p-3 bg-red-50 text-red-700 border-b">{error}</div>}
              {success && <div className="p-3 bg-green-50 text-green-700 border-b">{success}</div>}

              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-left text-xs text-gray-600 uppercase">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Campaign</th>
                    <th className="p-3">Creator</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Created</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-gray-500">No payments yet</td>
                    </tr>
                  )}
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-3">{p.id.slice(0,8)}</td>
                      <td className="p-3">{p.campaign_id ?? '—'}</td>
                      <td className="p-3">{p.creator_id ?? '—'}</td>
                      <td className="p-3">${Number(p.amount || 0).toFixed(2)} {p.currency}</td>
                      <td className="p-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${p.status === 'paid' ? 'bg-green-100 text-green-700' : p.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3">{new Date(p.created_at).toLocaleString()}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button title="View" onClick={() => setSelected(p)} className="px-2 py-1 rounded-md border hover:bg-gray-50">
                            <Eye className="w-4 h-4" />
                          </button>

                          {p.status !== 'paid' ? (
                            <button
                              disabled={processingId === p.id}
                              onClick={() => handleMarkPaid(p.id)}
                              className="flex items-center gap-2 px-3 py-1 rounded-md bg-gray-900 text-white hover:bg-gray-800 disabled:opacity-50"
                            >
                              <Check className="w-4 h-4" />
                              {processingId === p.id ? 'Processing...' : 'Mark paid'}
                            </button>
                          ) : (
                            <span className="text-xs text-gray-500 px-3 py-1 rounded-md">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>

        {/* Details modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl overflow-auto">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Payment {selected.id}</h2>
                    <p className="text-sm text-gray-500">Details</p>
                  </div>
                  <div className="text-sm text-gray-500">{new Date(selected.created_at).toLocaleString()}</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div>
                    <div className="text-xs text-gray-500">Amount</div>
                    <div className="text-lg font-medium">${Number(selected.amount || 0).toFixed(2)} {selected.currency}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Status</div>
                    <div className="text-sm">{selected.status}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Creator</div>
                    <div className="text-sm">{selected.creator_id ?? '—'}</div>
                  </div>

                  <div>
                    <div className="text-xs text-gray-500">Campaign</div>
                    <div className="text-sm">{selected.campaign_id ?? '—'}</div>
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-xs text-gray-500">Description</div>
                    <div className="text-sm">{selected.description ?? '—'}</div>
                  </div>

                  <div className="md:col-span-2">
                    <div className="text-xs text-gray-500">Metadata</div>
                    <pre className="text-xs bg-gray-50 p-3 rounded">{JSON.stringify(selected.metadata ?? {}, null, 2)}</pre>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-2">
                  <button onClick={() => setSelected(null)} className="px-4 py-2 border rounded-lg">Close</button>
                  {selected.status !== 'paid' && (
                    <button onClick={() => handleMarkPaid(selected.id)} disabled={processingId === selected.id} className="px-4 py-2 bg-gray-900 text-white rounded-lg">
                      {processingId === selected.id ? 'Processing...' : 'Mark paid'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
