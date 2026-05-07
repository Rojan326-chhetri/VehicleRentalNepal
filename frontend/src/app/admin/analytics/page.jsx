'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import api from '@/lib/api';
import { SkeletonChart } from '@/components/Skeleton';

const COLORS = ['#ffffff', '#a1a1aa', '#8b5cf6', '#ef4444', '#3b82f6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-nepal-900/95 backdrop-blur-lg border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs text-white/50 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: p.color || p.fill }}>
          {p.name}: {typeof p.value === 'number' && p.value > 100 ? `Rs. ${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-7 w-32 bg-white/5 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SkeletonChart height="h-72" />
          <SkeletonChart height="h-72" />
          <SkeletonChart height="h-72" />
          <SkeletonChart height="h-72" />
        </div>
      </div>
    );
  }

  if (!data) return null;

  const revenueData = data.revenueByMonth?.map((m) => ({
    month: m._id,
    revenue: m.revenue,
    bookings: m.count,
  })) || [];

  const typeData = data.bookingsByType?.map((t) => ({
    name: t._id?.charAt(0).toUpperCase() + t._id?.slice(1),
    value: t.count,
    revenue: t.revenue,
  })) || [];

  const dailyData = data.dailyBookings?.map((d) => ({
    date: d._id.slice(5),
    count: d.count,
  })) || [];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Analytics</h1>
        <p className="text-sm text-white/40">Deep insights into your platform performance</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue by Month */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Revenue by Month (12 months)</h2>
          {revenueData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="anRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#ffffff" fill="url(#anRevGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <div className="h-72 flex items-center justify-center text-white/20 text-sm">No data yet</div>}
        </motion.div>

        {/* Bookings by Category Pie */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Bookings by Vehicle Type</h2>
          {typeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={typeData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="h-72 flex items-center justify-center text-white/20 text-sm">No data yet</div>}
        </motion.div>

        {/* Daily Bookings (30 days) */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Daily Bookings (Last 30 Days)</h2>
          {dailyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Bookings" fill="#a1a1aa" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="h-72 flex items-center justify-center text-white/20 text-sm">No data yet</div>}
        </motion.div>

        {/* Top Vehicles */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Top 10 Most Rented</h2>
          {data.topVehicles?.length > 0 ? (
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {data.topVehicles.map((v, i) => {
                const max = data.topVehicles[0]?.bookings || 1;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-white/20 w-5">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm truncate">{v.name}</span>
                        <span className="text-xs text-white/40 shrink-0 ml-2">{v.bookings} trips</span>
                      </div>
                      <div className="w-full bg-white/5 rounded-full h-1.5">
                        <div className="h-full rounded-full bg-gradient-to-r from-white to-white/60" style={{ width: `${(v.bookings / max) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <div className="h-72 flex items-center justify-center text-white/20 text-sm">No data yet</div>}
        </motion.div>

        {/* Category Revenue Cards */}
        {typeData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-white/70 mb-4">Category Performance</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {typeData.map((cat, i) => (
                <div key={cat.name} className="glass p-5 border" style={{ borderColor: `${COLORS[i]}30` }}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                    <span className="text-sm font-semibold">{cat.name}</span>
                  </div>
                  <p className="text-xl font-bold">{cat.value} <span className="text-xs text-white/40 font-normal">bookings</span></p>
                  <p className="text-sm text-white/70 mt-1">Rs. {cat.revenue?.toLocaleString()}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
