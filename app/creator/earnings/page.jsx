'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function EarningsPage() {
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ pending: 0, cleared: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEarnings();
  }, []);

  async function loadEarnings() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setTransactions([]);
        setStats({ pending: 0, cleared: 0, total: 0 });
      } else {
        setTransactions(data || []);
        
        const pending = (data || []).filter(t => t.status === 'pending').reduce((sum, t) => sum + (t.amount || 0), 0);
        const cleared = (data || []).filter(t => t.status === 'cleared').reduce((sum, t) => sum + (t.amount || 0), 0);
        
        setStats({ pending, cleared, total: pending + cleared });
      }
    } catch (error) {
      setTransactions([]);
      setStats({ pending: 0, cleared: 0, total: 0 });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">Earnings</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-2">Total Earnings</p>
          <p className="text-3xl font-semibold">${stats.total.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-2">Pending</p>
          <p className="text-3xl font-semibold">${stats.pending.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-600 mb-2">Cleared</p>
          <p className="text-3xl font-semibold text-green-600">${stats.cleared.toFixed(2)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold">Transaction History</h2>
        </div>
        {loading ? (
          <div className="p-12 text-center text-gray-600">Loading...</div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-gray-600">No transactions yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 text-xs text-gray-600 uppercase">
                <tr>
                  <th className="p-4 text-left">Date</th>
                  <th className="p-4 text-left">Description</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions.map((txn) => (
                  <tr key={txn.id}>
                    <td className="p-4">{new Date(txn.created_at).toLocaleDateString()}</td>
                    <td className="p-4 font-medium">{txn.description || 'Payment'}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        txn.status === 'cleared' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {txn.status}
                      </span>
                    </td>
                    <td className="p-4 text-right font-medium">${txn.amount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}