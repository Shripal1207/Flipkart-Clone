'use client';

/** Top bar: logo, search, Login/Sign up or user name + Logout, Orders, Cart with count. */
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';

export default function Navbar({ cartCount = 0 }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [count, setCount] = useState(cartCount);
  const [wishlistCount, setWishlistCount] = useState(0);

  useEffect(() => {
    api.cart.list().then((items) => setCount(items.reduce((s, i) => s + i.quantity, 0))).catch(() => setCount(0));
  }, [pathname, user]);
  useEffect(() => {
    api.wishlist.list().then((items) => setWishlistCount(items.length)).catch(() => setWishlistCount(0));
  }, [pathname, user]);

  const totalCount = count ?? cartCount;

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) router.push(`/?search=${encodeURIComponent(search.trim())}`);
  };

  const handleLogout = () => { logout(); router.push('/'); router.refresh(); };

  return (
    <header className="bg-[#2874f0] text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-6 py-3">
        <Link href="/" className="flex items-center gap-1 shrink-0 transition opacity-100 hover:opacity-95">
          <span className="text-2xl font-bold tracking-tight">Flipkart</span>
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="flex bg-white rounded-sm overflow-hidden shadow-sm">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products, brands and more"
              className="flex-1 px-4 py-2.5 text-gray-800 text-sm outline-none placeholder:text-gray-400"
              aria-label="Search products"
            />
            <button type="submit" className="px-5 text-[#2874f0] hover:bg-gray-50 transition-colors" aria-label="Search">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </form>

        <nav className="flex items-center gap-1 shrink-0">
          {user ? (
            <>
              <span className="text-sm text-white/95 px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors">Hi, {user.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-medium px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors">
                Login
              </Link>
              <Link href="/register" className="text-sm font-medium px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors">
                Sign up
              </Link>
            </>
          )}
          <Link href="/orders" className="text-sm font-medium px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors">
            Orders
          </Link>
          <Link href="/wishlist" className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors font-medium" title="Wishlist">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
            <span>Wishlist</span>
            {wishlistCount > 0 && (
              <span className="bg-yellow-400 text-gray-900 text-xs font-bold min-w-[1.25rem] h-5 flex items-center justify-center rounded-full px-1.5">{wishlistCount}</span>
            )}
          </Link>
          <Link href="/cart" className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm hover:bg-white/10 transition-colors font-medium">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Cart</span>
            {totalCount > 0 && (
              <span className="bg-yellow-400 text-gray-900 text-xs font-bold min-w-[1.25rem] h-5 flex items-center justify-center rounded-full px-1.5">{totalCount}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
