'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import api from '@/lib/api';
import { SkeletonCard, SkeletonChart, SkeletonTable } from '@/components/Skeleton';
import {
  FiTruck, FiCalendar, FiDollarSign, FiUsers, FiTool,
  FiClock, FiPlus, FiCheck, FiEye, FiTrendingUp,
} from 'react-icons/fi';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-nepal-900/95 backdrop-blur-lg border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs text-white/50 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.value > 100 ? `Rs. ${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    api.get('/admin/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-7 w-40 bg-white/5 rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-56 bg-white/5 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonCard count={6} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart />
          <SkeletonChart />
        </div>
        <SkeletonTable rows={4} cols={5} />
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    { label: 'Total Vehicles', value: data.stats.totalVehicles, icon: FiTruck, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { label: 'Active Bookings', value: data.stats.activeBookings, icon: FiCalendar, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    { label: 'Total Revenue', value: `Rs. ${data.stats.totalRevenue?.toLocaleString()}`, icon: FiDollarSign, color: 'text-white/70', bg: 'bg-white/5', border: 'border-white/20' },
    { label: 'Total Users', value: data.stats.totalUsers, icon: FiUsers, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    { label: 'Pending Bookings', value: data.stats.pendingBookings, icon: FiClock, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    { label: 'Pending Services', value: data.stats.pendingServices, icon: FiTool, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/20' },
  ];

  const statusColors = {
    pending: 'bg-yellow-500/20 text-yellow-300',
    confirmed: 'bg-blue-500/20 text-blue-300',
    active: 'bg-emerald-500/20 text-emerald-300',
    completed: 'bg-white/10 text-white/50',
    cancelled: 'bg-red-500/20 text-red-300',
  };

  const revenueData = data.monthlyRevenue?.map((m) => ({
    month: format(new Date(m._id + '-01'), 'MMM'),
    revenue: m.revenue,
    bookings: m.count,
  })) || [];

  const bookingData = data.monthlyBookings?.map((m) => ({
    month: format(new Date(m._id + '-01'), 'MMM'),
    total: m.total,
    confirmed: m.confirmed,
    cancelled: m.cancelled,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-sm text-white/40">Real-time overview · Auto-refreshes every 30s</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className={`glass p-5 border ${stat.border} hover:bg-white/[0.03] transition-colors`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={stat.color} size={20} />
              </div>
              <FiTrendingUp className="text-white/10" size={16} />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-white/40 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass p-6"
        >
          <h2 className="text-sm font-semibold text-white/70 mb-4">Revenue Trend</h2>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#ffffff" fill="url(#revGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-white/20 text-sm">No revenue data yet</div>
          )}
        </motion.div>

        {/* Booking Trends */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass p-6"
        >
          <h2 className="text-sm font-semibold text-white/70 mb-4">Booking Trends</h2>
          {bookingData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={bookingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="confirmed" name="Confirmed" fill="#a1a1aa" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#ef4444" radius={[4, 4, 0, 0]} opacity={0.5} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-white/20 text-sm">No booking data yet</div>
          )}
        </motion.div>
      </div>

      {/* Popular Vehicles + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Popular */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="lg:col-span-2 glass p-6"
        >
          <h2 className="text-sm font-semibold text-white/70 mb-4">Most Rented Vehicles</h2>
          {data.popularVehicles?.length > 0 ? (
            <div className="space-y-3">
              {data.popularVehicles.map((v, i) => {
                const maxBookings = data.popularVehicles[0]?.bookings || 1;
                return (
                  <div key={i} className="flex items-center gap-4">
                    <span className="text-sm font-bold text-white/30 w-5">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium truncate">{v.name}</span>
                        <span className="text-xs text-white/40">{v.bookings} bookings</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(v.bookings / maxBookings) * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.1 * i }}
                          className="h-full rounded-full bg-gradient-to-r from-white to-white/60"
                        />
                      </div>
                    </div>
                    <span className="text-xs text-white/70 font-medium">Rs. {v.revenue?.toLocaleString()}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 text-center text-white/20 text-sm">No booking data yet</div>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass p-6"
        >
          <h2 className="text-sm font-semibold text-white/70 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { icon: FiPlus, label: 'Add Vehicle', href: '/admin/vehicles', color: 'text-blue-400' },
              { icon: FiCheck, label: 'Approve Bookings', href: '/admin/bookings', color: 'text-emerald-400' },
              { icon: FiEye, label: 'View Requests', href: '/admin/services', color: 'text-purple-400' },
              { icon: FiUsers, label: 'Manage Users', href: '/admin/users', color: 'text-yellow-400' },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/5 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                  <action.icon className={action.color} size={16} />
                </div>
                <span className="text-sm text-white/60 group-hover:text-white transition-colors">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Bookings */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white/70">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-xs text-white/70 hover:text-white/60 transition-colors">
            View all →
          </Link>
        </div>
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40">
                  <th className="text-left p-4 font-medium">Vehicle</th>
                  <th className="text-left p-4 font-medium">Customer</th>
                  <th className="text-left p-4 font-medium">Dates</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-right p-4 font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recentBookings?.length > 0 ? data.recentBookings.map((b) => (
                  <tr key={b._id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                    <td className="p-4 font-medium">{b.vehicle?.name}</td>
                    <td className="p-4 text-white/60">{b.user?.name}</td>
                    <td className="p-4 text-white/50 text-xs">
                      {format(new Date(b.startDate), 'MMM dd')} — {format(new Date(b.endDate), 'MMM dd')}
                    </td>
                    <td className="p-4"><span className={`badge ${statusColors[b.status]}`}>{b.status}</span></td>
                    <td className="p-4 text-right font-semibold text-white/70">Rs. {b.totalPrice?.toLocaleString()}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} className="p-8 text-center text-white/20">No bookings yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
