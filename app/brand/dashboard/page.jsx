// app/brand/dashboard/page.jsx
'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Target, Users, TrendingUp, DollarSign } from 'lucide-react';
import Chart from 'chart.js/auto';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

// accept props injected from layout (activeTab, setActiveTab)
export default function BrandDashboardPage({ activeTab, setActiveTab }) {
  const performanceChartRef = useRef(null);
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [campaignTab, setCampaignTab] = useState('all');

  useEffect(() => {
    let mounted = true;
    async function init() {
      if (activeTab !== 'overview') return;
      setLoading(true);
      try {
        const { data: ud, error: userErr } = await supabase.auth.getUser();
        if (userErr) {
          console.error('[dashboard] getUser error', userErr);
          return router.push('/login');
        }
        const currentUser = ud?.user ?? null;
        if (!currentUser) return router.push('/login');
        if (!mounted) return;
        setUser(currentUser);
        await loadCampaigns(currentUser.id);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => (mounted = false);
  }, [activeTab, router]);

  async function loadCampaigns(brandId) {
    try {
      const { data, error: fetchErr } = await supabase
        .from('campaigns')
        .select('id, title, description, platforms, category, status, budget, start_date, end_date, created_at, brand_id')
        .eq('brand_id', brandId)
        .order('created_at', { ascending: false });

      if (fetchErr) {
        console.error('[dashboard] fetch campaigns', fetchErr);
        setCampaigns([]);
        return;
      }
      setCampaigns(data || []);
    } catch (err) {
      console.error(err);
      setCampaigns([]);
    }
  }

  const filteredCampaigns = useMemo(() => {
    if (campaignTab === 'all') return campaigns;
    return campaigns.filter(c => (campaignTab === 'active' ? c.status === 'active' : c.status === 'draft'));
  }, [campaigns, campaignTab]);

  const activeCampaignsCount = useMemo(() => campaigns.filter(c => c.status === 'active').length, [campaigns]);
  const totalInvested = useMemo(() => {
    return campaigns.reduce((sum, c) => sum + (Number(c.budget) || 0), 0);
  }, [campaigns]);

  useEffect(() => {
    if (activeTab !== 'overview') return;

    if (performanceChartRef.current) {
      // create a chart; destroy previous instance if any
      const ctx = performanceChartRef.current.getContext('2d');
      const chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [
            {
              label: 'Reach',
              data: [120000, 190000, 150000, 220000, 180000, 240000],
              borderColor: '#111827',
              backgroundColor: 'rgba(17, 24, 39, 0.1)',
              tension: 0.4,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: true,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: (value) => `${value / 1000}K` },
            },
          },
        },
      });

      return () => {
        chart.destroy();
      };
    }
  }, [activeTab]);

  // This file only renders the "overview" content; the layout's BrandSidebar controls activeTab.
  return (
    <div id="dashboard-overview">
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight mb-2">Welcome back!</h1>
          <p className="text-gray-600">Here's what's happening with your campaigns today.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">+12%</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900 mb-1">{activeCampaignsCount}</div>
            <div className="text-sm text-gray-600">Active Campaigns</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">+8%</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900 mb-1">{campaigns.length}</div>
            <div className="text-sm text-gray-600">Total Campaigns</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">+24%</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900 mb-1">2.4M</div>
            <div className="text-sm text-gray-600">Total Reach</div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-orange-600" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">+16%</span>
            </div>
            <div className="text-2xl font-semibold text-gray-900 mb-1">${(totalInvested / 1000).toFixed(1)}K</div>
            <div className="text-sm text-gray-600">Total Invested</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold tracking-tight">Recent Campaigns</h2>
          </div>
          
          <div className="mb-4">
            <div className="inline-flex rounded-lg bg-white border">
              <button onClick={() => setCampaignTab('all')} className={`px-4 py-2 ${campaignTab === 'all' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>All</button>
              <button onClick={() => setCampaignTab('active')} className={`px-4 py-2 ${campaignTab === 'active' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Active</button>
              <button onClick={() => setCampaignTab('draft')} className={`px-4 py-2 ${campaignTab === 'draft' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Draft</button>
            </div>
          </div>

          <div className="divide-y">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading campaigns…</div>
            ) : (
              <>
                {filteredCampaigns.length === 0 && (
                  <div className="p-6 text-center text-gray-500">No campaigns</div>
                )}
                {filteredCampaigns.map(c => (
                  <div key={c.id} className="p-4 flex gap-4 items-start hover:bg-gray-50">
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-lg font-semibold">{c.title}</div>
                          <div className="text-xs text-gray-500 mt-1">{(Array.isArray(c.platforms) ? c.platforms.join(' • ') : c.platforms) || '—'}</div>
                        </div>

                        <div className="text-right text-xs text-gray-500">
                          <div>Start</div>
                          <div className="mt-1 font-medium">{c.start_date ? new Date(c.start_date).toLocaleDateString() : (c.created_at ? new Date(c.created_at).toLocaleDateString() : '—')}</div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-6">
                        <div className="flex items-center gap-4 text-sm">
                          <div>
                            <div className="text-xs text-gray-500">Timeline</div>
                            <div className="text-sm">
                              {c.start_date ? new Date(c.start_date).toLocaleDateString() : '—'} — {c.end_date ? new Date(c.end_date).toLocaleDateString() : '—'}
                            </div>
                          </div>

                          <div>
                            <div className="text-xs text-gray-500">Category</div>
                            <div className="text-sm">{c.category || '—'}</div>
                          </div>
                        </div>

                        <div className="ml-auto flex items-center gap-4">
                          <div className="text-xs text-gray-500">
                            <div className="text-[10px] text-gray-400 uppercase">Reach</div>
                            <div className="font-semibold">850K</div>
                          </div>
                          <div className="text-xs text-gray-500">
                            <div className="text-[10px] text-gray-400 uppercase">Engagement</div>
                            <div className="font-semibold">5.2%</div>
                          </div>
                          <div className="text-xs text-gray-500">
                            <div className="text-[10px] text-gray-400 uppercase">Submissions</div>
                            <div className="font-semibold">8/12</div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="text-sm text-gray-500">Budget: {c.budget ? `$${Number(c.budget).toLocaleString()}` : '—'}</div>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                            {c.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <canvas ref={performanceChartRef} id="performanceChart" />
        </div>
      </div>
    </div>
  );
}
