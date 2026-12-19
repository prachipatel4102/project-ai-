import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount, wishlistIds } = useCart();
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
      setMobileOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-gold/20">
      {/* Festive Offer Top Banner */}
      <div className="bg-maroon text-cream text-xs sm:text-sm py-2 px-4 text-center">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-gold" />
          Festive Special: Use <strong className="text-gold">FESTIVE15</strong> for 15% OFF on orders ₹999+ | Free Gift Wrapping on Hampers!
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-maroon text-gold flex items-center justify-center font-serif font-bold text-lg shadow-sm">
              G
            </div>
            <div>
              <span className="font-serif text-2xl font-bold text-maroon tracking-tight">Giftora</span>
              <span className="hidden sm:block text-[10px] uppercase tracking-widest text-gold font-semibold -mt-1">
                Curated &amp; Personal
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-charcoal">
            <Link to="/shop" className="hover:text-maroon transition-colors">Shop All</Link>
            <Link to="/shop?personalizable=true" className="hover:text-maroon transition-colors">Personalize</Link>
            <Link to="/hamper-builder" className="hover:text-maroon transition-colors flex items-center gap-1">
              <span className="text-coral">✦</span> Hamper Builder
            </Link>
            <Link to="/shop?occasion=Birthday" className="hover:text-maroon transition-colors">Occasions</Link>
            <Link to="/bulk-orders" className="hover:text-maroon transition-colors">Corporate</Link>
          </nav>

          {/* Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-xs relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mugs, frames, hampers..."
              className="w-full pl-9 pr-4 py-1.5 rounded-full bg-white border border-gold/30 text-sm focus:outline-none focus:border-maroon"
            />
            <Search className="w-4 h-4 text-maroon/60 absolute left-3" />
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {user?.role === 'ADMIN' && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold bg-gold/20 text-maroon px-3 py-1.5 rounded-full hover:bg-gold/30"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}

            <Link
              to="/account?tab=wishlist"
              className="relative p-2 rounded-full hover:bg-cream-dark text-maroon transition-colors"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-coral text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative p-2 rounded-full hover:bg-cream-dark text-maroon transition-colors"
              title="Gift Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-maroon text-gold text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/account"
                  className="flex items-center gap-1.5 text-sm font-medium text-maroon hover:text-maroon-light px-3 py-1.5 rounded-full bg-cream-dark"
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={logout}
                  className="text-xs text-charcoal/70 hover:text-maroon underline"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:inline-flex btn-primary text-xs py-2 px-4">
                Login
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg text-maroon hover:bg-cream-dark"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-cream border-t border-gold/20 px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gifts..."
              className="w-full pl-9 pr-4 py-2 rounded-full bg-white border border-gold/30 text-sm"
            />
            <Search className="w-4 h-4 text-maroon/60 absolute left-3 top-2.5" />
          </form>
          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-1.5">Shop All Gifts</Link>
            <Link to="/shop?personalizable=true" onClick={() => setMobileOpen(false)} className="py-1.5">Personalizable Gifts</Link>
            <Link to="/hamper-builder" onClick={() => setMobileOpen(false)} className="py-1.5 text-coral font-semibold">Build a Custom Hamper</Link>
            <Link to="/bulk-orders" onClick={() => setMobileOpen(false)} className="py-1.5">Corporate &amp; Bulk Orders</Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-1.5 text-maroon font-semibold">Admin Panel</Link>
            )}
            {user ? (
              <>
                <Link to="/account" onClick={() => setMobileOpen(false)} className="py-1.5">My Account ({user.name.split(' ')[0]})</Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="text-left py-1.5 text-red-600">Logout</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-primary text-center mt-2">Login / Sign Up</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
