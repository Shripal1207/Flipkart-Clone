'use client';

/**
 * Single order view: optional success banner, order number/date/status, address, items, total.
 */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function OrderDetail({ orderId, showSuccessBanner = false }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    api.orders
      .get(orderId)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-4 bg-gray-200 rounded w-full" />
          <div className="h-32 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">Order not found.</p>
        <Link href="/orders" className="text-[#2874f0] font-medium hover:underline">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const orderDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';
  const items = order.items || [];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {showSuccessBanner && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shrink-0">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-green-800">Order placed successfully!</p>
            <p className="text-sm text-green-700">Thank you for your purchase.</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        {/* Order header */}
        <div className="border-b bg-gray-50 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-gray-500">Order number</p>
            <p className="font-mono font-semibold text-gray-900">{order.order_number || `#${order.id}`}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Placed on</p>
            <p className="text-gray-900">{orderDate}</p>
          </div>
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-[#2874f0] text-white capitalize">
              {order.status || 'Placed'}
            </span>
          </div>
        </div>

        {/* Shipping address */}
        <div className="px-6 py-4 border-b">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Delivery address</h3>
          <p className="text-gray-900">{order.shipping_name}</p>
          <p className="text-gray-600 text-sm">
            {[order.shipping_address, order.shipping_city, order.shipping_state, order.shipping_pincode]
              .filter(Boolean)
              .join(', ')}
          </p>
          {order.shipping_phone && (
            <p className="text-gray-600 text-sm mt-1">Phone: {order.shipping_phone}</p>
          )}
        </div>

        {/* Order items */}
        <div className="px-6 py-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Items ({items.length})</h3>
          <ul className="space-y-4">
            {items.map((item) => (
              <li
                key={`${item.order_id}-${item.product_id}-${item.quantity}`}
                className="flex gap-4 py-3 border-b border-gray-100 last:border-0"
              >
                <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center text-gray-400 text-xs">
                  Item
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{item.product_name}</p>
                  <p className="text-sm text-gray-500">
                    Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="text-right font-medium text-gray-900">
                  ₹{(Number(item.price) * item.quantity).toLocaleString('en-IN')}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Total */}
        <div className="px-6 py-4 bg-gray-50 border-t flex justify-end">
          <div className="text-right">
            <p className="text-sm text-gray-600">Total amount</p>
            <p className="text-xl font-bold text-gray-900">₹{Number(order.total_amount).toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/orders"
          className="inline-block bg-gray-100 text-gray-800 font-medium py-2 px-5 rounded hover:bg-gray-200"
        >
          My Orders
        </Link>
        <Link
          href="/"
          className="inline-block bg-[#2874f0] text-white font-semibold py-2 px-5 rounded hover:bg-[#1c5bb8]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
