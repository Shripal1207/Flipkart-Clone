'use client';

/** Single product tile: image, name, rating, price, discount badge. Links to product page. */
import Link from 'next/link';

export default function ProductCard({ product }) {
  const img = product.images?.[0] || '/placeholder-product.png';
  const discount = product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-gray-200 hover:-translate-y-0.5 transition-all duration-200 p-4 h-full flex flex-col"
    >
      <div className="relative aspect-square bg-gray-50 rounded-lg mb-3 overflow-hidden flex items-center justify-center">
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
