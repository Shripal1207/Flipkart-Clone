'use client';
/** My Orders: fetch api.orders.list(), show list of order cards linking to /order/[id]. */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.orders
      .list()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Orders</h1>
      <p className="text-gray-500 text-sm mb-6">
        {user ? `View and track orders for ${user.name}.` : 'Your order history.'}
      </p>

      {orders.length === 0 ? (
        <div className="bg-white rounded-lg border shadow-sm p-12 text-center">
          <p className="text-gray-600 mb-4">You haven&apos;t placed any orders yet.</p>
          <Link
            href="/"
            className="inline-block bg-[#2874f0] text-white font-semibold py-2 px-6 rounded hover:bg-[#1c5bb8]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const orderDate = order.created_at
              ? new Date(order.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : '—';
            return (
              <li key={order.id}>
                <Link
                  href={`/order/${order.id}`}
                  className="block bg-white rounded-lg border shadow-sm hover:shadow-md transition-shadow p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono font-semibold text-gray-900">
                        {order.order_number || `Order #${order.id}`}
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">{orderDate}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 capitalize">
                        {order.status || 'Placed'}
                      </span>
                      <span className="font-bold text-gray-900">
                        ₹{Number(order.total_amount).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-[#2874f0] mt-2">View details →</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
