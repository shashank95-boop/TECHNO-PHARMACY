import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-emerald-800 underline underline-offset-8 decoration-2'
      : 'text-slate-600 hover:text-slate-900';

  return (
    <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {bannerVisible && (
        <div className="bg-emerald-900 text-emerald-50 text-xs px-4 h-8 flex items-center justify-between">
          <div className="w-4" aria-hidden="true" />
          <p className="truncate text-center font-medium">
            Free express delivery on orders above ₹499 · Verified licensed dispensary
          </p>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss notice"
            className="p-1 text-emerald-200 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Techno Pharmacy
        </Link>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link to="/" className={`transition-colors whitespace-nowrap shrink-0 ${isActive('/')}`}>
            Catalog
          </Link>
          <Link
            to="/orders"
            className={`transition-colors whitespace-nowrap shrink-0 ${isActive('/orders')}`}
          >
            My Orders
          </Link>
          <Link
            to="/rider"
            className={`transition-colors whitespace-nowrap shrink-0 ${isActive('/rider')}`}
          >
            Rider Dispatch
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className={`transition-colors whitespace-nowrap shrink-0 ${isActive('/admin')}`}
            >
              Admin Seeder
            </Link>
          )}
          <Link
            to={user ? '/profile-setup' : '/auth'}
            className={`transition-colors whitespace-nowrap shrink-0 ${isActive(
              user ? '/profile-setup' : '/auth'
            )}`}
          >
            {user ? 'Account' : 'Sign In'}
          </Link>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-700 text-white text-sm font-medium rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="tabular-nums">Cart ({totalItems})</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            Catalog
          </Link>
          <Link
            to="/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            My Orders
          </Link>
          <Link
            to="/rider"
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            Rider Dispatch
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
            >
              Admin Seeder
            </Link>
          )}
          <Link
            to={user ? '/profile-setup' : '/auth'}
            onClick={() => setMobileMenuOpen(false)}
            className="py-2.5 px-2 text-sm font-medium text-slate-800 hover:bg-slate-50 rounded-lg"
          >
            {user ? 'Account & Address' : 'Sign In / Register'}
          </Link>
        </div>
      )}
    </div>
  );
}
