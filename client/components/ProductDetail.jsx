'use client';

/**
 * Product page: breadcrumb, image, title, price, quantity, Add to Cart / Buy Now.
 * Buy Now = add to cart then go to checkout; Add to Cart = add then go to cart.
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ProductDetail({ productId }) {
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [wishlistAdding, setWishlistAdding] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [wishlistId, setWishlistId] = useState(null);

  useEffect(() => {
    if (!productId) { setProduct(null); setLoading(false); return; }
    api.product(productId).then(setProduct).catch(() => setProduct(null)).finally(() => setLoading(false));
  }, [productId]);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    api.wishlist
      .list()
      .then((items) => {
        if (cancelled) return;
        const found = items.find((i) => i.product_id === Number(productId));
        if (found) {
          setInWishlist(true);
          setWishlistId(found.id);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const images = product?.images?.length ? product.images : [null];
  const imgSrc = images[currentImage]?.startsWith('http') || images[currentImage]?.startsWith('/') ? images[currentImage] : null;

  const addToCartThen = async (redirectPath) => {
    setAdding(true);
    try {
      await api.cart.add(product.id, quantity);
      router.push(redirectPath);
    } catch (e) {
      alert(e.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const addToWishlist = async () => {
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

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded" />
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">Product not found.</p>
        <Link href="/" className="text-[#2874f0] mt-4 inline-block">Back to home</Link>
      </div>
    );
  }

  const discount = product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-500 mb-6 flex items-center gap-2 flex-wrap" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-[#2874f0] transition-colors">Home</Link>
        <span aria-hidden>/</span>
        {product.category_name && (
          <>
            <Link href={`/?category=${product.category_id}`} className="hover:text-[#2874f0] transition-colors">{product.category_name}</Link>
            <span aria-hidden>/</span>
          </>
        )}
        <span className="text-gray-800 font-medium truncate max-w-[200px] sm:max-w-none">{product.name}</span>
      </nav>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Image carousel */}
          <div>
            <div className="aspect-square bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center relative border border-gray-100">
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={product.name}
                  className="w-full h-full object-contain bg-white"
                  loading="eager"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://via.placeholder.com/400?text=No+Image';
                  }}
                />
              ) : (
                <div className="text-gray-400 text-6xl font-bold">{product.name.slice(0, 2)}</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImage(i)}
                    className={`shrink-0 w-16 h-16 rounded border-2 overflow-hidden ${currentImage === i ? 'border-[#2874f0]' : 'border-gray-200'}`}
                  >
                    {src ? (
                      <img src={src} alt="" className="w-full h-full object-contain bg-gray-50" />
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 text-sm">{product.name.slice(0,1)}</div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-green-700 text-white text-sm px-2 py-0.5 rounded">{product.rating || '—'}</span>
              <span className="text-gray-500 text-sm">({product.rating_count || 0} ratings)</span>
            </div>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl font-bold text-gray-900">₹{product.price?.toLocaleString('en-IN')}</span>
              {product.mrp && product.mrp > product.price && (
                <>
                  <span className="text-gray-500 line-through">₹{product.mrp?.toLocaleString('en-IN')}</span>
                  <span className="text-green-600 text-sm font-medium">{discount}% off</span>
                </>
              )}
            </div>
            <p className="text-green-600 text-sm mb-4">Free delivery</p>
            <p className="text-gray-600 mb-6">{product.description}</p>

            {product.stock > 0 ? (
              <p className="text-green-600 text-sm mb-4">In stock — {product.stock} available</p>
            ) : (
              <p className="text-red-600 text-sm mb-4">Out of stock</p>
            )}

            <div className="flex items-center gap-4 mb-6">
              <label className="text-gray-700">Quantity:</label>
              <select
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="border rounded px-3 py-2"
              >
                {[...Array(Math.min(product.stock || 5, 10))].map((_, i) => (
                  <option key={i} value={i + 1}>{i + 1}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3 items-center">
              <div className="flex gap-4 flex-1">
                <button
                  onClick={() => addToCartThen('/cart')}
                  disabled={adding || product.stock < 1}
                  className="flex-1 border-2 border-[#2874f0] text-[#2874f0] font-semibold py-3 px-6 rounded hover:bg-blue-50 disabled:opacity-50"
                >
                  {adding ? 'Adding...' : 'Add to Cart'}
                </button>
                <button
                  onClick={() => addToCartThen('/checkout')}
                  disabled={adding || product.stock < 1}
                  className="flex-1 bg-[#fb641b] text-white font-semibold py-3 px-6 rounded hover:bg-[#e55a14] disabled:opacity-50"
                >
                  Buy Now
                </button>
              </div>
              <button
                type="button"
                onClick={addToWishlist}
                disabled={wishlistAdding}
                className={`flex items-center gap-2 border ${
                  inWishlist ? 'border-red-400 text-red-500' : 'border-gray-300 text-gray-700'
                } font-medium py-3 px-5 rounded hover:bg-gray-50 disabled:opacity-50`}
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill={inWishlist ? 'currentColor' : 'none'}
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishlistAdding ? (inWishlist ? 'Removing...' : 'Adding...') : inWishlist ? 'In Wishlist' : 'Wishlist'}
              </button>
            </div>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="mt-8 pt-6 border-t">
                <h3 className="font-semibold text-gray-900 mb-2">Specifications</h3>
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(product.specs).map(([k, v]) => (
                      <tr key={k} className="border-b border-gray-100">
                        <td className="py-2 text-gray-500">{k}</td>
                        <td className="py-2 text-gray-900">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
