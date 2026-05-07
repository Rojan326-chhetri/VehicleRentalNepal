'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { SkeletonText } from '@/components/Skeleton';
import { FiTrash2, FiRefreshCw, FiUser, FiTruck, FiCalendar, FiTool, FiShield, FiDatabase } from 'react-icons/fi';

const actionIcons = {
  vehicle_created: FiTruck,
  vehicle_updated: FiTruck,
  vehicle_deleted: FiTrash2,
  booking_status_changed: FiCalendar,
  service_status_changed: FiTool,
  user_blocked: FiShield,
  user_unblocked: FiShield,
  cache_cleared: FiDatabase,
};

const actionLabels = {
  vehicle_created: 'Created vehicle',
  vehicle_updated: 'Updated vehicle',
  vehicle_deleted: 'Deleted vehicle',
  booking_status_changed: 'Updated booking',
  service_status_changed: 'Updated service',
  user_blocked: 'Blocked user',
  user_unblocked: 'Unblocked user',
  cache_cleared: 'Cleared cache',
};

export default function SettingsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    api.get('/admin/activity')
      .then((res) => setLogs(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const clearCache = async () => {
    setClearing(true);
    try {
      await api.post('/admin/cache/clear');
      toast.success('Cache cleared');
      api.get('/admin/activity')
        .then((res) => setLogs(res.data.data))
        .catch(() => {});
    } catch {
      toast.error('Failed to clear cache');
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-sm text-white/40">System administration and activity log</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Admin Profile</h2>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-xl font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-white/50">{user?.email}</p>
              <span className="badge bg-white/10 text-white/60 mt-1">{user?.role}</span>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/40">Phone</span>
              <span>{user?.phone || '—'}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-white/40">Joined</span>
              <span>{user?.createdAt ? format(new Date(user.createdAt), 'MMM dd, yyyy') : '—'}</span>
            </div>
          </div>
        </motion.div>

        {/* Cache Management */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">Cache Management</h2>
          <p className="text-sm text-white/50 mb-4">
            Redis cache stores dashboard stats and analytics data for faster load times. Clear the cache to force fresh data on next request.
          </p>
          <button
            onClick={clearCache}
            disabled={clearing}
            className="btn-outline w-full flex items-center justify-center gap-2 text-sm"
          >
            <FiRefreshCw size={15} className={clearing ? 'animate-spin' : ''} />
            {clearing ? 'Clearing...' : 'Clear All Cache'}
          </button>
        </motion.div>

        {/* System Info */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass p-6">
          <h2 className="text-sm font-semibold text-white/70 mb-4">System Info</h2>
          <div className="space-y-2 text-sm">
            {[
              ['Platform', 'Vehicle Rental Nepal'],
              ['Version', '1.0.0'],
              ['Frontend', 'Next.js 16'],
              ['Backend', 'Express.js 5'],
              ['Database', 'MongoDB'],
              ['Cache', 'Redis'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2 border-b border-white/5">
                <span className="text-white/40">{k}</span>
                <span className="text-white/70">{v}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Activity Log */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-lg font-semibold mb-4">Activity Log</h2>

        {loading ? (
          <div className="glass p-6"><SkeletonText lines={8} /></div>
        ) : logs.length === 0 ? (
          <div className="glass p-8 text-center text-white/30">No activity recorded yet</div>
        ) : (
          <div className="glass p-4">
            <div className="space-y-0">
              {logs.map((log, i) => {
                const Icon = actionIcons[log.action] || FiUser;
                const label = actionLabels[log.action] || log.action;

                return (
                  <motion.div
                    key={log._id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-start gap-3 py-3 border-b border-white/5 last:border-0"
                  >
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={14} className="text-white/40" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">
                        <span className="font-medium">{log.admin?.name || 'Admin'}</span>
                        <span className="text-white/50"> {label}</span>
                      </p>
                      {log.details && <p className="text-xs text-white/30 mt-0.5">{log.details}</p>}
                    </div>
                    <span className="text-xs text-white/25 shrink-0">
                      {format(new Date(log.createdAt), 'MMM dd, HH:mm')}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
