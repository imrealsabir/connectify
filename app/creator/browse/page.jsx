'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Search } from 'lucide-react';

export default function BrowseCampaignsPage() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [platform, setPlatform] = useState('all');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    loadCampaigns();
  }, [platform, category]);

  async function loadCampaigns() {
    try {
      let query = supabase
        .from('campaigns')
        .select(`
          *,
          brand:profiles!campaigns_brand_id_fkey(brand_name, username, avatar_url)
        `)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (platform !== 'all') {
        query = query.contains('platforms', [platform]);
      }

      if (category !== 'all') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) {
        // Handle error silently or show user-friendly message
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

  const filteredCampaigns = campaigns.filter(c =>
    c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight mb-2">Browse Campaigns</h1>
        <p className="text-gray-600">Find your next brand collaboration</p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 mb-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent"
            />
          </div>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900"
          >
            <option value="all">All Platforms</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="tiktok">TikTok</option>
            <option value="twitter">Twitter</option>
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-900"
          >
            <option value="all">All Categories</option>
            <option value="fashion">Fashion</option>
            <option value="tech">Tech</option>
            <option value="food">Food</option>
            <option value="fitness">Fitness</option>
            <option value="travel">Travel</option>
          </select>
        </div>
      </div>

      {/* Campaign Grid */}
      {loading ? (
        <div className="text-center py-12 text-gray-600">Loading campaigns...</div>
      ) : filteredCampaigns.length === 0 ? (
        <div className="text-center py-12 text-gray-600">No campaigns found</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCampaigns.map((campaign) => (
            <div key={campaign.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold mb-1">{campaign.title}</h3>
                  <p className="text-sm text-gray-600">{campaign.brand?.brand_name || 'Brand'}</p>
                </div>
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                  ${campaign.budget || 0}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{campaign.description}</p>
              <div className="flex items-center gap-2 mb-4">
                {campaign.category && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">{campaign.category}</span>
                )}
              </div>
              <a
                href={`/creator/messages?brand=${campaign.brand_id}`}
                className="block w-full py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium text-center"
              >
                Contact Brand
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
