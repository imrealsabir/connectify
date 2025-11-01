'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setPackages([]);
      } else {
        setPackages(data || []);
      }
    } catch (error) {
      setPackages([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    const packageData = {
      title: formData.get('title'),
      description: formData.get('description'),
      platform: formData.get('platform'),
      price: parseFloat(formData.get('price')),
      deliverables: formData.get('deliverables'),
      delivery_time: parseInt(formData.get('delivery_time')),
    };

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (editingPackage) {
        await supabase
          .from('packages')
          .update(packageData)
          .eq('id', editingPackage.id);
      } else {
        await supabase
          .from('packages')
          .insert({ ...packageData, creator_id: user.id });
      }

      setShowModal(false);
      setEditingPackage(null);
      loadPackages();
    } catch (error) {
      alert('Failed to save package. Please try again.');
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this package?')) return;

    try {
      const { error } = await supabase.from('packages').delete().eq('id', id);
      if (error) throw error;
      loadPackages();
    } catch (error) {
      alert('Failed to delete package. Please try again.');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight mb-2">My Packages</h1>
          <p className="text-gray-600">Manage your service offerings</p>
        </div>
        <button
          onClick={() => { setEditingPackage(null); setShowModal(true); }}
          className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Package
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-600">Loading packages...</div>
      ) : packages.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          <p className="mb-4">No packages yet</p>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
          >
            Create Your First Package
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold mb-1">{pkg.title}</h3>
                  <p className="text-sm text-gray-600">{pkg.platform}</p>
                </div>
                <div className="text-2xl font-bold text-gray-900">${pkg.price}</div>
              </div>
              <p className="text-sm text-gray-600 mb-4">{pkg.description}</p>
              <p className="text-xs text-gray-500 mb-4">Delivery: {pkg.delivery_time} days</p>
              <div className="flex gap-2">
                <button
                  onClick={() => { setEditingPackage(pkg); setShowModal(true); }}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(pkg.id)}
                  className="flex-1 px-3 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-lg w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">
              {editingPackage ? 'Edit Package' : 'Add New Package'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input
                  name="title"
                  required
                  defaultValue={editingPackage?.title}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Platform</label>
                <select
                  name="platform"
                  required
                  defaultValue={editingPackage?.platform || 'instagram'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="tiktok">TikTok</option>
                  <option value="twitter">Twitter</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  name="description"
                  rows="3"
                  required
                  defaultValue={editingPackage?.description}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price ($)</label>
                <input
                  name="price"
                  type="number"
                  required
                  defaultValue={editingPackage?.price}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Delivery Time (days)</label>
                <input
                  name="delivery_time"
                  type="number"
                  required
                  defaultValue={editingPackage?.delivery_time || 7}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingPackage(null); }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                >
                  {editingPackage ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}