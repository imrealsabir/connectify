'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase/client';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          brand:profiles!orders_brand_id_fkey(brand_name, username)
        `)
        .eq('creator_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setOrders([]);
      } else {
        setOrders(data || []);
      }
    } catch (error) {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitWork(orderId) {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'delivered' })
        .eq('id', orderId);
      
      if (error) throw error;
      loadOrders();
    } catch (error) {
      alert('Failed to submit work. Please try again.');
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-yellow-100 text-yellow-700',
      delivered: 'bg-blue-100 text-blue-700',
      completed: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold tracking-tight mb-6">Orders</h1>

      {loading ? (
        <div className="text-center py-12 text-gray-600">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-gray-600">No orders yet</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="divide-y divide-gray-200">
            {orders.map((order) => (
              <div key={order.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold mb-1">{order.title}</h3>
                    <p className="text-sm text-gray-600">{order.brand?.brand_name || 'Brand'}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-gray-900 mb-2">${order.amount}</div>
                    <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
                {order.status === 'active' && (
                  <button
                    onClick={() => handleSubmitWork(order.id)}
                    className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm"
                  >
                    Submit Work
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}