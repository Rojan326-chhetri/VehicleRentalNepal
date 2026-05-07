'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  FiGrid, FiTruck, FiCalendar, FiTool, FiUsers,
  FiBarChart2, FiSettings, FiArrowLeft, FiChevronsLeft,
  FiChevronsRight, FiSearch, FiBell, FiLogOut, FiMenu, FiX, FiCreditCard, FiList, FiMessageSquare
} from 'react-icons/fi';
import api from '@/lib/api';

const sidebarLinks = [
  { href: '/admin', label: 'Dashboard', icon: FiGrid },
  { href: '/admin/vehicles', label: 'Vehicles', icon: FiTruck },
  { href: '/admin/bookings', label: 'Bookings', icon: FiCalendar, badgeKey: 'pendingBookings' },
  { href: '/admin/services', label: 'Services', icon: FiTool, badgeKey: 'pendingServices' },
  { href: '/admin/users', label: 'Users', icon: FiUsers },
  { href: '/admin/licenses', label: 'Licenses', icon: FiCreditCard },
  { href: '/admin/listings', label: 'Listings', icon: FiList },
  { href: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
  { href: '/admin/settings', label: 'Settings', icon: FiSettings },
  { href: '/admin/complaints', label: 'Complaints', icon: FiMessageSquare },
];

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badges, setBadges] = useState({});

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/admin/dashboard')
        .then((res) => {
          const s = res.data.data.stats;
          setBadges({ pendingBookings: s.pendingBookings, pendingServices: s.pendingServices });
        })
        .catch(() => {});
    }
  }, [user, pathname]);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Verifying access..." />
      </div>
    );
  }

  const SidebarContent = ({ isMobile = false }) => (
    <>
      {/* Brand */}
      <div className={`mb-6 px-3 flex items-center ${collapsed && !isMobile ? 'justify-center' : 'justify-between'}`}>
        {(!collapsed || isMobile) && (
          <div>
            <p className="text-xs text-white/70 uppercase tracking-wider font-bold mb-0.5">Admin</p>
            <p className="text-sm font-medium text-white/70 truncate">{user.name}</p>
          </div>
        )}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all"
          >
            {collapsed ? <FiChevronsRight size={16} /> : <FiChevronsLeft size={16} />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="space-y-0.5 flex-1">
        {sidebarLinks.map((link) => {
          const isActive = pathname === link.href;
          const badge = link.badgeKey && badges[link.badgeKey];

          return (
            <Link
              key={link.href}
              href={link.href}
              title={collapsed && !isMobile ? link.label : undefined}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-white/10 text-white/70 shadow-sm shadow-white/5'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              } ${collapsed && !isMobile ? 'justify-center' : ''}`}
            >
              <link.icon size={18} className="shrink-0" />
              {(!collapsed || isMobile) && <span>{link.label}</span>}

              {badge > 0 && (
                <span className={`${collapsed && !isMobile ? 'absolute -top-1 -right-1' : 'ml-auto'} bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center`}>
                  {badge}
                </span>
              )}

              {collapsed && !isMobile && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-nepal-800 rounded-lg text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                  {link.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="space-y-1 pt-4 border-t border-white/5">
        <Link
          href="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white hover:bg-white/5 transition-all ${collapsed && !isMobile ? 'justify-center' : ''}`}
        >
          <FiArrowLeft size={16} />
          {(!collapsed || isMobile) && <span>Back to Site</span>}
        </Link>
        <button
          onClick={logout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400/60 hover:text-red-400 hover:bg-red-500/5 transition-all ${collapsed && !isMobile ? 'justify-center' : ''}`}
        >
          <FiLogOut size={16} />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-[calc(100vh-5rem)]">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex flex-col bg-nepal-900/50 border-r border-white/5 p-3 shrink-0 overflow-hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-nepal-950 border-r border-white/5 z-50 p-3 flex flex-col"
            >
              <div className="flex justify-end mb-2">
                <button onClick={() => setMobileOpen(false)} className="p-2 text-white/40 hover:text-white">
                  <FiX size={20} />
                </button>
              </div>
              <SidebarContent isMobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-14 border-b border-white/5 bg-nepal-950/50 backdrop-blur-sm flex items-center justify-between px-4 lg:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 text-white/50"
              onClick={() => setMobileOpen(true)}
            >
              <FiMenu size={20} />
            </button>
            <div className="relative hidden sm:block">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" size={15} />
              <input
                type="text"
                placeholder="Search..."
                className="bg-white/5 border border-white/5 rounded-lg pl-9 pr-4 py-1.5 text-sm text-white/80 placeholder-white/25 outline-none focus:border-white/20 w-56 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-all">
              <FiBell size={18} />
              {(badges.pendingBookings || 0) + (badges.pendingServices || 0) > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
            <div className="flex items-center gap-2 px-2 py-1 rounded-lg">
              <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[11px] font-bold text-black">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block text-sm text-white/60">{user.name}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
