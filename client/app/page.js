/** Home: hero banner + product grid. Search/category come from URL; ProductListing reads them. */
import { Suspense } from 'react';
import ProductListing from '@/components/ProductListing';

function ListingFallback() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {[...Array(10)].map((_, i) => (
        <div key={i} className="bg-white rounded shadow p-4 animate-pulse">
          <div className="aspect-square bg-gray-200 rounded mb-3" />
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}

export default function Home({ searchParams }) {
  const search = typeof searchParams?.search === 'string' ? searchParams.search : '';
  const category = typeof searchParams?.category === 'string' ? searchParams.category : '';
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Hero strip */}
      <div className="bg-gradient-to-r from-[#2874f0] to-[#1c5bb8] rounded-xl text-white px-6 py-5 mb-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Great deals on top brands</h2>
            <p className="text-white/90 text-sm mt-1">Free delivery on orders above ₹499. Shop now.</p>
          </div>
          <a href="#products" className="inline-flex items-center gap-2 bg-white text-[#2874f0] font-semibold px-5 py-2.5 rounded-lg hover:bg-gray-100 transition-colors w-fit text-sm">
            Shop now
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </a>
        </div>
      </div>
      <div id="products">
        <Suspense fallback={<ListingFallback />}>
          <ProductListing initialSearch={search} initialCategory={category} />
        </Suspense>
      </div>
    </div>
  );
}
