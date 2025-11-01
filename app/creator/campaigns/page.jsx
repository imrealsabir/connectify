'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { MoreVertical } from 'lucide-react';
import Link from 'next/link';

export default function MyCampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    loadCampaigns();
  }, [activeTab]);

  async function loadCampaigns() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load orders where creator is involved
      let query = supabase
        .from('orders')
        .select(`
          *,
          brand:profiles!orders_brand_id_fkey(brand_name, username, avatar_url)
        `)
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (activeTab === 'active') {
        query = query.in('status', ['active', 'delivered']);
      } else if (activeTab === 'pending') {
        query = query.eq('status', 'pending');
      } else if (activeTab === 'completed') {
        query = query.eq('status', 'completed');
      }

      const { data, error } = await query;

      if (error) {
        setCampaigns([]);
      } else {
        setCampaigns(data || []);
      }
    } catch (error) {
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  }

  const getStatusBadge = (status) => {
    const badges = {
      pending: { label: 'Pending', class: 'bg-yellow-100 text-yellow-700' },
      active: { label: 'In Progress', class: 'bg-blue-100 text-blue-700' },
      delivered: { label: 'Submitted', class: 'bg-green-100 text-green-700' },
      completed: { label: 'Completed', class: 'bg-gray-100 text-gray-700' },
    };
    return badges[status] || { label: status, class: 'bg-gray-100 text-gray-700' };
  };

  const activeCount = campaigns.filter((c) => ['active', 'delivered'].includes(c.status)).length;
  const pendingCount = campaigns.filter((c) => c.status === 'pending').length;
  const completedCount = campaigns.filter((c) => c.status === 'completed').length;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">My Campaigns</h1>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'active'
                  ? 'text-gray-900 bg-gray-100'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'pending'
                  ? 'text-gray-900 bg-gray-100'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'completed'
                  ? 'text-gray-900 bg-gray-100'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Completed ({completedCount})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-600">Loading campaigns...</div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center text-gray-600">
            <p>No campaigns found</p>
            <Link
              href="/creator/browse"
              className="mt-4 inline-block text-sm text-gray-900 hover:underline"
            >
              Browse available campaigns →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {campaigns.map((campaign) => {
              const badge = getStatusBadge(campaign.status);
              return (
                <div
                  key={campaign.id}
                  className="flex items-center space-x-4 p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="w-14 h-14 bg-gray-200 rounded-lg flex items-center justify-center">
                    {campaign.brand?.avatar_url ? (
                      <img
                        src={campaign.brand.avatar_url}
                        alt={campaign.brand.brand_name}
                        className="w-full h-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="text-gray-400 text-xs">Brand</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{campaign.title || 'Campaign'}</h3>
                    <p className="text-sm text-gray-600">
                      {campaign.brand?.brand_name || 'Brand'} • {campaign.type || 'Collaboration'}
                    </p>
                  </div>
                  <div className="w-40 text-sm text-gray-600">
                    {campaign.due_date
                      ? `Due: ${new Date(campaign.due_date).toLocaleDateString()}`
                      : 'No due date'}
                  </div>
                  <div className="w-24 text-sm font-medium">${campaign.amount || 0}</div>
                  <div className="w-32 text-right">
                    <span className={`inline-block px-3 py-1 text-sm rounded-full ${badge.class}`}>
                      {badge.label}
                    </span>
                  </div>
                  <Link
                    href={`/creator/orders?id=${campaign.id}`}
                    className="text-gray-500 hover:text-gray-800"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

