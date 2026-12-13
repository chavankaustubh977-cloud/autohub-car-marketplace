import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  ChevronDown,
  Menu,
  X,
  PlusCircle,
  GitCompareArrows,
} from 'lucide-react';
import { AutoHubLogo } from './BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { useCompare } from '@/context/CompareContext';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Explore Cars', to: '/explore' },
  { label: 'Sell Your Car', to: '/sell' },
  { label: 'Compare Cars', to: '/compare' },
  { label: 'About Us', to: '/about' },
];

export function Navbar() {
  const { user, wishlistIds, logout } = useAuth();
  const { compareCars } = useCompare();
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const transparent = isHome && !scrolled && !mobileOpen;

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        transparent
          ? 'bg-gradient-to-b from-[#101820]/80 to-transparent text-white py-4'
          : 'bg-[#101820]/96 backdrop-blur-md text-white border-b border-white/10 py-3 shadow-lg'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          aria-label="AutoHub Home"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-lg"
        >
          <AutoHubLogo light />
        </Link>

        {/* Center: Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1.5 text-sm font-medium transition-colors duration-200 ${
                  active ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.to === '/compare' && compareCars.length > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-[#2563EB] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {compareCars.length}
                  </span>
                )}
                {/* Animated hover / active underline */}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#F97316] transition-transform duration-300 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
                {!active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-[#F97316] scale-x-0 transition-transform duration-300 origin-left hover:scale-x-100" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Wishlist, Auth/Profile, Sell CTA */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-medium text-white/90 transition-all hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
          >
            <Heart className={`w-4 h-4 ${wishlistIds.length > 0 ? 'text-[#F97316] fill-[#F97316]' : ''}`} />
            <span className="hidden xl:inline">Wishlist</span>
            {wishlistIds.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F97316] px-1.5 text-[11px] font-bold text-white tabular-nums">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3 text-sm font-semibold text-white transition-all hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
                aria-expanded={dropdownOpen}
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F97316] text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown
                  className={`w-4 h-4 text-white/70 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E5E7EB] bg-white p-2 text-[#171717] shadow-2xl"
                  >
                    <div className="px-3 py-2 border-b border-[#E5E7EB]">
                      <p className="text-sm font-bold text-[#101820] truncate">{user.name}</p>
                      <p className="text-xs text-[#737373] truncate">{user.email}</p>
                    </div>
                    <div className="py-1.5 space-y-0.5">
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#101820] hover:bg-[#F7F8FA] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#F97316]" />
                        <span>User Dashboard</span>
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#101820] hover:bg-[#F7F8FA] transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                          <span>Admin Panel</span>
                        </Link>
                      )}
                      <Link
                        to="/wishlist"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#101820] hover:bg-[#F7F8FA] transition-colors"
                      >
                        <Heart className="w-4 h-4 text-[#737373]" />
                        <span>Saved Cars ({wishlistIds.length})</span>
                      </Link>
                    </div>
                    <div className="pt-1 border-t border-[#E5E7EB]">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm font-semibold text-white transition-all hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
            >
              <UserIcon className="w-4 h-4" />
              <span>Login / Register</span>
            </Link>
          )}

          <Link
            to="/sell"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#EA580C] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Sell Your Car</span>
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white"
          >
            <Heart className={`w-4 h-4 ${wishlistIds.length > 0 ? 'text-[#F97316] fill-[#F97316]' : ''}`} />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[10px] font-bold">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="w-5 h-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#101820]"
          >
            <div className="px-4 py-4 space-y-1.5">
              {NAV_LINKS.map((item) => {
                const active =
                  item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      active ? 'bg-[#F97316] text-white' : 'text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.to === '/compare' && compareCars.length > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2563EB] px-2 py-0.5 text-xs">
                        <GitCompareArrows className="w-3 h-3" /> {compareCars.length}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="pt-3 mt-3 border-t border-white/10 space-y-2">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3.5 py-2.5 text-sm font-semibold text-white"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#F97316]" />
                      <span>Dashboard ({user.name.split(' ')[0]})</span>
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2.5 rounded-xl bg-[#2563EB]/20 px-3.5 py-2.5 text-sm font-semibold text-white"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                        <span>Admin Moderation Panel</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-400 hover:bg-white/5"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <Link
                    to="/auth"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Login / Register</span>
                  </Link>
                )}

                <Link
                  to="/sell"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-bold text-white"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Sell Your Car</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

