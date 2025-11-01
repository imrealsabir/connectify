// app/brand/campaigns/page.jsx
'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { createCampaign, updateCampaign, deleteCampaign } from './actions';
import { useRouter } from 'next/navigation';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function CampaignsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [platforms, setPlatforms] = useState([]);
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState('draft');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    let mounted = true;
    async function init() {
      setLoading(true);
      try {
        const { data: ud, error: userErr } = await supabase.auth.getUser();
        if (userErr) {
          console.error('[campaigns] getUser error', userErr);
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
  }, [router]);

  async function loadCampaigns(brandId) {
    setError('');
    try {
      const { data, error: fetchErr } = await supabase
        .from('campaigns')
        .select('id, title, description, platforms, category, status, budget, start_date, end_date, created_at, brand_id')
        .eq('brand_id', brandId)
        .order('created_at', { ascending: false });

      if (fetchErr) {
        console.error('[campaigns] fetch', fetchErr);
        setCampaigns([]);
        setError(fetchErr.message || 'Failed to load campaigns');
        return;
      }
      setCampaigns(data || []);
    } catch (err) {
      console.error(err);
      setCampaigns([]);
      setError('Failed to load campaigns');
    }
  }

  const filtered = useMemo(() => {
    if (tab === 'all') return campaigns;
    return campaigns.filter(c => (tab === 'active' ? c.status === 'active' : c.status === 'draft'));
  }, [campaigns, tab]);

  function openCreateModal() {
    setEditing(null);
    setTitle('');
    setDescription('');
    setPlatforms([]);
    setCategory('');
    setBudget('');
    setStatus('draft');
    setStartDate('');
    setEndDate('');
    setModalOpen(true);
  }

  function openEditModal(c) {
    setEditing(c);
    setTitle(c.title || '');
    setDescription(c.description || '');
    setPlatforms(Array.isArray(c.platforms) ? c.platforms : (c.platforms ? c.platforms : []));
    setCategory(c.category || '');
    setBudget(c.budget ? String(c.budget) : '');
    setStatus(c.status || 'draft');
    setStartDate(c.start_date ? new Date(c.start_date).toISOString().slice(0,10) : '');
    setEndDate(c.end_date ? new Date(c.end_date).toISOString().slice(0,10) : '');
    setModalOpen(true);
  }

  function togglePlatform(name) {
    setPlatforms(prev => (prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]));
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    if (!user) return setError('Not authenticated');
    if (!title.trim()) return setError('Title required');

    setSaving(true);
    try {
      const fd = new FormData();
      if (editing) fd.set('id', editing.id);
      // Always set brand_id from authenticated user
      fd.set('brand_id', user.id);
      fd.set('title', title.trim());
      fd.set('description', description.trim());
      fd.set('platforms', JSON.stringify(platforms));
      fd.set('category', category.trim());
      fd.set('budget', budget ? String(budget) : '');
      fd.set('status', status);
      if (startDate) fd.set('start_date', startDate);
      if (endDate) fd.set('end_date', endDate);

      const res = editing ? await updateCampaign(fd) : await createCampaign(fd);
      if (res?.error) throw new Error(res.error);
      await loadCampaigns(user.id);
      setModalOpen(false);
    } catch (err) {
      console.error('[campaigns] save', err);
      setError(err?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this campaign?')) return;
    try {
      setLoading(true);
      // pass brand_id as guard
      const res = await deleteCampaign(id, { brand_id: user?.id });
      if (res?.error) throw new Error(res.error);
      await loadCampaigns(user.id);
    } catch (err) {
      console.error('[campaigns] delete', err);
      setError(err?.message || 'Failed to delete');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex-1 overflow-y-auto p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Campaigns</h1>
            <p className="text-gray-600 mt-1">Create and manage your brand campaigns.</p>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={openCreateModal} className="inline-flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg">
              <Plus className="w-4 h-4" /> New campaign
            </button>
          </div>
        </div>

        <div className="mb-4">
          <div className="inline-flex rounded-lg bg-white border">
            <button onClick={() => setTab('all')} className={`px-4 py-2 ${tab === 'all' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>All</button>
            <button onClick={() => setTab('active')} className={`px-4 py-2 ${tab === 'active' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Active</button>
            <button onClick={() => setTab('draft')} className={`px-4 py-2 ${tab === 'draft' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}>Draft</button>
          </div>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          {loading ? (
            <div className="p-6 text-center text-gray-500">Loading campaigns…</div>
          ) : (
            <>
              {error && <div className="p-3 bg-red-50 text-red-700 border-b">{error}</div>}
              <div className="divide-y">
                {filtered.length === 0 && (
                  <div className="p-6 text-center text-gray-500">No campaigns</div>
                )}
                {filtered.map(c => (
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

                          <button onClick={() => openEditModal(c)} className="px-2 py-1 border rounded-md" title="Edit">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(c.id)} className="px-2 py-1 border rounded-md text-red-600" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{editing ? 'Edit Campaign' : 'Create Campaign'}</h2>
                <button onClick={() => setModalOpen(false)} className="text-gray-500">Close</button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Title</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg" required />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full px-4 py-2 border rounded-lg" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Platforms</label>
                  <div className="flex gap-4">
                    {['Instagram','TikTok','YouTube'].map(p => (
                      <label key={p} className="inline-flex items-center gap-2">
                        <input type="checkbox" checked={platforms.includes(p)} onChange={() => togglePlatform(p)} />
                        <span className="text-sm">{p}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <input value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Budget ($)</label>
                    <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg" />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg">
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Start date</label>
                    <input type="date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">End date</label>
                    <input type="date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} className="mt-1 w-full px-4 py-2 border rounded-lg" />
                  </div>
                </div>

                {error && <div className="p-3 bg-red-50 text-red-700 rounded">{error}</div>}

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                  <button type="submit" disabled={saving} className="px-4 py-2 bg-gray-900 text-white rounded-lg">{saving ? 'Saving…' : (editing ? 'Save changes' : 'Create campaign')}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
