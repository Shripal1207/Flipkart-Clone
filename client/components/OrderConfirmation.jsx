'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

export default function OrderConfirmation({ orderId, orderNumber: propOrderNumber }) {
  const searchParams = useSearchParams();
  const orderNumber = propOrderNumber || searchParams.get('order_number') || '';
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      api.orders.get(orderId).then(setOrder).catch(() => setOrder(null)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [orderId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-pulse h-12 bg-gray-200 rounded w-1/2 mx-auto mb-4" />
        <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
      </div>
    );
  }

  const displayOrderNumber = order?.order_number || orderNumber || 'N/A';

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-white rounded-lg border shadow-sm p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-600 mb-6">Thank you for your order.</p>
        <p className="text-lg font-mono font-semibold text-[#2874f0] bg-gray-50 py-3 px-4 rounded mb-6">
          Order ID: {displayOrderNumber}
        </p>
        {order && (
          <div className="text-left bg-gray-50 rounded p-4 mb-6">
            <p className="text-sm text-gray-600">
              <strong>Delivery to:</strong> {order.shipping_name}, {order.shipping_address}, {order.shipping_city} {order.shipping_pincode}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Total:</strong> ₹{order.total_amount?.toLocaleString('en-IN')}
            </p>
          </div>
        )}
        <Link
          href="/"
          className="inline-block bg-[#2874f0] text-white font-semibold py-2 px-6 rounded hover:bg-[#1c5bb8]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
