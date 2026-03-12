'use client';

/** Single product tile: image, name, rating, price, discount badge, wishlist. Links to product page. */
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ProductCard({ product }) {
  const [wishlistAdding, setWishlistAdding] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistId, setWishlistId] = useState(null);
  const img = product.images?.[0] || '/placeholder-product.png';
  const discount = product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  useEffect(() => {
    let cancelled = false;
    api.wishlist
      .list()
      .then((items) => {
        if (cancelled) return;
        const found = items.find((i) => i.product_id === product.id);
        if (found) {
          setInWishlist(true);
          setWishlistId(found.id);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const toggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlistAdding(true);
    try {
      if (inWishlist && wishlistId != null) {
        await api.wishlist.remove(wishlistId);
        setInWishlist(false);
        setWishlistId(null);
      } else {
        const res = await api.wishlist.add(product.id);
        setInWishlist(true);
        setWishlistId(res.id);
      }
    } catch (_) {}
    setWishlistAdding(false);
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-gray-200 hover:-translate-y-0.5 transition-all duration-200 p-4 h-full flex flex-col relative"
    >
      <div className="relative aspect-square bg-gray-50 rounded-lg mb-3 overflow-hidden flex items-center justify-center">
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={wishlistAdding}
          className={`absolute top-2 right-2 z-10 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center ${
            inWishlist ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
          } hover:bg-white disabled:opacity-50`}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill={inWishlist ? 'currentColor' : 'none'}
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        {img.startsWith('http') || img.startsWith('/') ? (
          <img
            src={img}
            alt={product.name}
            className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://via.placeholder.com/200x200?text=No+Image';
            }}
          />
        ) : (
          <div className="text-gray-400 text-4xl font-bold w-full h-full flex items-center justify-center bg-gray-100">
            {product.name.slice(0, 2)}
          </div>
        )}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-sm">
            {discount}% off
          </span>
        )}
      </div>
      <h3 className="text-gray-800 font-medium text-sm line-clamp-2 mb-1.5 leading-snug group-hover:text-[#2874f0] transition-colors">{product.name}</h3>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="bg-green-700 text-white text-xs px-1.5 py-0.5 rounded">{product.rating || '—'}</span>
        <span className="text-gray-500 text-xs">({(product.rating_count || 0).toLocaleString('en-IN')})</span>
      </div>
      <div className="mt-auto">
        <span className="text-gray-900 font-bold text-base">₹{product.price?.toLocaleString('en-IN')}</span>
        {product.mrp && product.mrp > product.price && (
          <span className="text-gray-400 text-sm line-through ml-2">₹{product.mrp?.toLocaleString('en-IN')}</span>
        )}
      </div>
      <p className="text-green-600 text-xs font-medium mt-1">Free delivery</p>
    </Link>
  );
}
