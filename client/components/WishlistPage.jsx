'use client';

/**
 * Wishlist: list saved products with image, name, price, Remove, Add to Cart.
 */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);
  const [addingCart, setAddingCart] = useState(null);
  const [addedCartIds, setAddedCartIds] = useState([]);

  useEffect(() => {
    api.wishlist.list().then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    setRemoving(id);
    try {
      await api.wishlist.remove(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (_) {}
    setRemoving(null);
  };

  const addToCart = async (productId) => {
    setAddingCart(productId);
    try {
      await api.cart.add(productId, 1);
      setAddedCartIds((prev) => (prev.includes(productId) ? prev : [...prev, productId]));
    } catch (e) {
      alert(e.message || 'Failed to add to cart');
    } finally {
      setAddingCart(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-200 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-white rounded-xl border border-gray-100 shadow-sm p-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 text-sm mb-6">Save items you like by clicking the heart on product cards.</p>
          <Link href="/" className="inline-block bg-[#2874f0] text-white font-semibold py-3 px-6 rounded-lg hover:bg-[#1c5bb8] transition-colors">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-1">My Wishlist</h1>
      <p className="text-gray-500 text-sm mb-6">{items.length} item(s)</p>
      <ul className="space-y-4">
        {items.map((item) => {
          const img = item.images?.[0];
          return (
            <li key={item.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex gap-4">
              <Link href={`/product/${item.product_id}`} className="w-24 h-24 shrink-0 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center">
                {img && (img.startsWith('http') || img.startsWith('/')) ? (
                  <img src={img} alt="" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-gray-400 text-2xl font-bold">{item.name?.slice(0, 2)}</span>
                )}
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.product_id}`} className="font-medium text-gray-900 hover:text-[#2874f0] line-clamp-2">
                  {item.name}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[#2874f0] font-bold">₹{item.price?.toLocaleString('en-IN')}</span>
                  {item.mrp && item.mrp > item.price && (
                    <span className="text-gray-400 text-sm line-through">₹{item.mrp?.toLocaleString('en-IN')}</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    onClick={() => addToCart(item.product_id)}
                    disabled={
                      addingCart === item.product_id ||
                      addedCartIds.includes(item.product_id) ||
                      (item.stock != null && item.stock < 1)
                    }
                    className="text-sm font-medium px-4 py-2 rounded-lg bg-[#2874f0] text-white hover:bg-[#1c5bb8] disabled:opacity-50"
                  >
                    {addedCartIds.includes(item.product_id)
                      ? 'In Cart'
                      : addingCart === item.product_id
                      ? 'Adding...'
                      : 'Add to Cart'}
                  </button>
                  <button
                    onClick={() => remove(item.id)}
                    disabled={removing === item.id}
                    className="text-sm text-red-600 hover:underline disabled:opacity-50"
                  >
                    {removing === item.id ? 'Removing...' : 'Remove'}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
