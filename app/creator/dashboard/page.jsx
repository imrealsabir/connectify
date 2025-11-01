'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Briefcase, DollarSign, TrendingUp, Star } from 'lucide-react';

const STAT_CARDS = [
  { key: 'activeCampaigns', icon: Briefcase, label: 'Active Campaigns', color: 'bg-blue-100 text-blue-600' },
  { key: 'totalEarnings', icon: DollarSign, label: 'Total Earnings', color: 'bg-green-100 text-green-600', format: (v) => `$${v.toFixed(2)}` },
  { key: 'avgEngagement', icon: TrendingUp, label: 'Avg Engagement', color: 'bg-purple-100 text-purple-600', format: (v) => v > 0 ? `${v}%` : 'N/A' },
  { key: 'rating', icon: Star, label: 'Rating', color: 'bg-yellow-100 text-yellow-600', format: (v) => v > 0 ? v.toFixed(1) : 'N/A' },
];

const STATUS_BADGES = {
  active: { label: 'In Progress', class: 'bg-yellow-100 text-yellow-700' },
  delivered: { label: 'Submitted', class: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', class: 'bg-blue-100 text-blue-700' },
};

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-2xl font-semibold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}

export default function CreatorDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    activeCampaigns: 0,
    totalEarnings: 0,
    avgEngagement: 0,
    rating: 0,
  });
  const [activeCampaigns, setActiveCampaigns] = useState([]);
  const [recommendedCampaigns, setRecommendedCampaigns] = useState([]);

  useEffect(() => {
    let mounted = true;
    
    // Ensure session is ready before loading data
    async function initSession() {
      try {
        // Wait for session to be available (with retry logic)
        let attempts = 0;
        let user = null;
        
        while (attempts < 5 && !user && mounted) {
          // Try to refresh session first if this is a retry
          if (attempts > 0) {
            await supabase.auth.refreshSession();
          }
          
          const { data: { user: currentUser }, error } = await supabase.auth.getUser();
          if (currentUser && !error) {
            user = currentUser;
            break;
          }
          
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 300 * (attempts + 1)));
          attempts++;
        }

        if (!mounted) return;

        if (!user) {
          // No user found after retries, redirect to login
          router.push('/login');
          return;
        }

        // Session is ready, load dashboard data
        await loadDashboardData(user.id);
      } catch (error) {
        if (mounted) {
          router.push('/login');
        }
      }
    }

    // Listen for auth state changes (in case session becomes available after mount)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user && mounted && loading) {
        await loadDashboardData(session.user.id);
      } else if (event === 'SIGNED_OUT' && mounted) {
        router.push('/login');
      }
    });

    initSession();

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, [router, loading]);

  async function loadDashboardData(userId) {
    try {
      // Load all data in parallel for better performance
      const [profileRes, ordersRes, transactionsRes, campaignsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase
          .from('orders')
          .select('*')
          .eq('creator_id', userId)
          .in('status', ['active', 'delivered'])
          .order('created_at', { ascending: false })
          .limit(5),
        supabase.from('transactions').select('amount').eq('creator_id', userId),
        supabase
          .from('campaigns')
          .select('*, brand:profiles!campaigns_brand_id_fkey(brand_name, username)')
          .eq('status', 'published')
          .order('created_at', { ascending: false })
          .limit(2),
      ]);

      if (profileRes.data && !profileRes.error) {
        setProfile(profileRes.data);
      }

      if (ordersRes.data && !ordersRes.error) {
        setActiveCampaigns(ordersRes.data);
        setStats((prev) => ({ ...prev, activeCampaigns: ordersRes.data.length }));
      }

      if (transactionsRes.data && !transactionsRes.error) {
        const total = transactionsRes.data.reduce((sum, t) => sum + (t.amount || 0), 0);
        setStats((prev) => ({ ...prev, totalEarnings: total }));
      }

      if (campaignsRes.data && !campaignsRes.error) {
        setRecommendedCampaigns(campaignsRes.data);
      }
    } catch (error) {
      // Error handling - silent fail for better UX
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  const displayName = profile?.full_name || profile?.username || 'Creator';

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight mb-2">
          Welcome back, {displayName}!
        </h1>
        <p className="text-gray-600">Here's your creator dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {STAT_CARDS.map(({ key, icon, label, color, format }) => (
          <StatCard
            key={key}
            icon={icon}
            label={label}
            value={format ? format(stats[key]) : stats[key]}
            color={color}
          />
        ))}
      </div>

      {/* Active Campaigns */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold tracking-tight mb-6">Active Campaigns</h2>
        {activeCampaigns.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            <p>No active campaigns yet</p>
            <Link
              href="/creator/browse"
              className="mt-4 inline-block text-sm text-gray-900 hover:underline"
            >
              Browse campaigns →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeCampaigns.map((campaign) => {
              const badge = STATUS_BADGES[campaign.status] || { label: campaign.status, class: 'bg-gray-100 text-gray-700' };
              return (
                <div
                  key={campaign.id}
                  className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <div className="w-14 h-14 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1 truncate">{campaign.title || 'Campaign'}</h3>
                    <p className="text-sm text-gray-600 mb-2 truncate">
                      {campaign.brand_name || 'Brand'} • {campaign.type || 'Collaboration'}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-600">
                      {campaign.due_date && (
                        <>
                          <span>Due: {new Date(campaign.due_date).toLocaleDateString()}</span>
                          <span>•</span>
                        </>
                      )}
                      <span>${campaign.amount || 0}</span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`inline-block px-3 py-1 text-sm rounded-full mb-2 ${badge.class}`}>
                      {badge.label}
                    </span>
                    <Link
                      href={`/creator/orders?id=${campaign.id}`}
                      className="block text-sm text-gray-600 hover:text-gray-900"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recommended Campaigns */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold tracking-tight">Recommended Campaigns</h2>
          <Link href="/creator/browse" className="text-sm text-gray-600 hover:text-gray-900">
            Browse all
          </Link>
        </div>
        {recommendedCampaigns.length === 0 ? (
          <div className="text-center py-8 text-gray-600">
            <p>No recommended campaigns available</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {recommendedCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1 truncate">{campaign.title}</h3>
                    <p className="text-sm text-gray-600 truncate">
                      {campaign.brand?.brand_name || 'Brand'}
                    </p>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium flex-shrink-0 ml-2">
                    ${campaign.budget || 0}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {campaign.description || 'Looking for creators to collaborate...'}
                </p>
                <Link
                  href={`/creator/browse?id=${campaign.id}`}
                  className="block w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium text-center"
                >
                  View & Apply
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
