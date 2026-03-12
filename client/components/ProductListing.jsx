'use client';

/**
 * Home product grid: category filters + product list.
 * Filters come from URL (?search=...&category=...); clicking a category updates URL and we refetch.
 */
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import ProductCard from './ProductCard';

export default function ProductListing({ initialSearch = '', initialCategory = '' }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  // Sync state from URL (and server initialSearch/initialCategory)
  useEffect(() => {
    setSearch(searchParams.get('search') || initialSearch || '');
    setCategory(searchParams.get('category') || initialCategory || '');
  }, [searchParams, initialSearch, initialCategory]);

  useEffect(() => { api.categories().then(setCategories).catch(() => {}); }, []);

  // Fetch products when category or search changes
  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    api.products(params).then(setProducts).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [category, search]);

  const updateFilters = (key, value) => {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    router.push('?' + p.toString());
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 items-center mb-6">
        <span className="text-gray-600 font-medium text-sm">Category:</span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setCategory(''); updateFilters('category', ''); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${!category ? 'bg-[#2874f0] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-700 hover:border-[#2874f0] hover:text-[#2874f0]'}`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => { setCategory(String(c.id)); updateFilters('category', c.id); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${category === String(c.id) ? 'bg-[#2874f0] text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-700 hover:border-[#2874f0] hover:text-[#2874f0]'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-lg mb-3" />
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              <div className="h-4 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-100 shadow-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center text-gray-400">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
          <p className="text-gray-700 font-medium text-lg">No products found</p>
          <p className="text-gray-500 text-sm mt-1">Try changing your search or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </>
  );
}
