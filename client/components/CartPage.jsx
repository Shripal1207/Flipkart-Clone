'use client';

/**
 * Cart: list items with quantity selector and Remove; sidebar shows subtotal, delivery, total, Place Order.
 * Empty state shows icon + "Continue shopping" link.
 */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    api.cart.list().then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  }, []);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal >= 500 ? 0 : 40;
  const total = subtotal + delivery;

  const updateQuantity = async (cartItemId, newQty) => {
    if (newQty < 1) {
      await api.cart.remove(cartItemId);
      setItems((prev) => prev.filter((i) => i.id !== cartItemId));
      return;
    }
    setUpdating(cartItemId);
    try {
      await api.cart.update(cartItemId, newQty);
      setItems((prev) => prev.map((i) => (i.id === cartItemId ? { ...i, quantity: newQty } : i)));
    } finally {
      setUpdating(null);
    }
  };

  const removeItem = async (cartItemId) => {
    await api.cart.remove(cartItemId);
    setItems((prev) => prev.filter((i) => i.id !== cartItemId));
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center bg-white rounded-xl border border-gray-100 shadow-sm p-12">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 text-sm mb-6">Looks like you haven&apos;t added any items yet.</p>
          <Link href="/" className="inline-block bg-[#2874f0] text-white font-semibold py-3 px-6 rounded-lg hover:bg-[#1c5bb8] transition-colors">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">Shopping Cart</h1>
      <p className="text-gray-500 text-sm mb-6">{items.reduce((s, i) => s + i.quantity, 0)} item(s)</p>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const img = item.images?.[0];
            return (
              <div
                key={item.id}
                className="bg-white rounded-lg border shadow-sm p-4 flex gap-4"
              >
                <div className="w-24 h-24 shrink-0 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                  {img && (img.startsWith('http') || img.startsWith('/')) ? (
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-gray-400 text-2xl">{item.name?.slice(0, 2)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.product_id}`} className="font-medium text-gray-900 hover:text-[#2874f0] line-clamp-2">
                    {item.name}
                  </Link>
                  <p className="text-[#2874f0] font-semibold mt-1">₹{item.price?.toLocaleString('en-IN')}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <select
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                      disabled={updating === item.id}
                      className="border rounded px-2 py-1 text-sm"
                    >
                      {[...Array(Math.min(item.stock || 10, 10))].map((_, i) => (
                        <option key={i} value={i + 1}>{i + 1}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-red-600 text-sm hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border shadow-sm p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Price Details</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span>
              </div>
            </div>
            <div className="border-t mt-4 pt-4 flex justify-between font-semibold text-gray-900">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <Link
              href="/checkout"
              className="block w-full mt-6 bg-[#fb641b] text-white text-center font-semibold py-3 rounded hover:bg-[#e55a14]"
            >
              Place Order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
