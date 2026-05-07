'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { SkeletonTable } from '@/components/Skeleton';
import { FiSearch, FiShield, FiSlash, FiX, FiUsers, FiUserX } from 'react-icons/fi';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, blocked: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);

  const fetchUsers = (q = '') => {
    setLoading(true);
    const params = q ? `?search=${q}` : '';
    api.get(`/admin/users${params}`)
      .then((res) => {
        setUsers(res.data.data);
        setStats(res.data.stats || { total: res.data.pagination.total, blocked: 0 });
      })
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchUsers(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleBlock = async (user, block) => {
    try {
      const endpoint = block ? 'block' : 'unblock';
      const res = await api.put(`/admin/users/${user._id}/${endpoint}`);
      setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data.data : u)));
      toast.success(`${user.name} ${block ? 'blocked' : 'unblocked'}`);
      setConfirm(null);
      setStats((s) => ({ ...s, blocked: block ? s.blocked + 1 : s.blocked - 1 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
      setConfirm(null);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1">Users</h1>
        <p className="text-sm text-white/40">Manage platform users</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 max-w-md">
        <div className="glass p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <FiUsers className="text-purple-400" size={18} />
          </div>
          <div>
            <p className="text-lg font-bold">{stats.total}</p>
            <p className="text-xs text-white/40">Total Users</p>
          </div>
        </div>
        <div className="glass p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center">
            <FiUserX className="text-red-400" size={18} />
          </div>
          <div>
            <p className="text-lg font-bold">{stats.blocked}</p>
            <p className="text-xs text-white/40">Blocked</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25" size={16} />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={6} cols={5} />
      ) : (
        <div className="glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-white/40">
                  <th className="text-left p-4 font-medium">User</th>
                  <th className="text-left p-4 font-medium">Email</th>
                  <th className="text-left p-4 font-medium">Phone</th>
                  <th className="text-left p-4 font-medium">Role</th>
                  <th className="text-left p-4 font-medium">Status</th>
                  <th className="text-left p-4 font-medium">Joined</th>
                  <th className="text-right p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${u.isBlocked ? 'bg-red-500/20 text-red-300' : 'bg-white text-black'}`}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium">{u.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-white/60">{u.email}</td>
                    <td className="p-4 text-white/50">{u.phone || '—'}</td>
                    <td className="p-4">
                      <span className={`badge ${u.role === 'admin' ? 'bg-white/10 text-white/60' : 'bg-white/10 text-white/50'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4">
                      {u.isBlocked ? (
                        <span className="badge bg-red-500/20 text-red-300">Blocked</span>
                      ) : (
                        <span className="badge bg-emerald-500/20 text-emerald-300">Active</span>
                      )}
                    </td>
                    <td className="p-4 text-white/40 text-xs">{format(new Date(u.createdAt), 'MMM dd, yyyy')}</td>
                    <td className="p-4 text-right">
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => setConfirm({ user: u, block: !u.isBlocked })}
                          className={`p-2 rounded-lg transition-all ${
                            u.isBlocked
                              ? 'hover:bg-emerald-500/10 text-emerald-400/50 hover:text-emerald-400'
                              : 'hover:bg-red-500/10 text-red-400/50 hover:text-red-400'
                          }`}
                          title={u.isBlocked ? 'Unblock' : 'Block'}
                        >
                          {u.isBlocked ? <FiShield size={16} /> : <FiSlash size={16} />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setConfirm(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong p-6 w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">{confirm.block ? 'Block User' : 'Unblock User'}</h3>
                <button onClick={() => setConfirm(null)} className="text-white/40 hover:text-white"><FiX size={18} /></button>
              </div>
              <p className="text-sm text-white/60 mb-6">
                {confirm.block
                  ? `Are you sure you want to block "${confirm.user.name}"? They will not be able to log in.`
                  : `Unblock "${confirm.user.name}" and restore access?`}
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirm(null)} className="btn-outline flex-1 text-sm !py-2.5">Cancel</button>
                <button
                  onClick={() => toggleBlock(confirm.user, confirm.block)}
                  className={`flex-1 text-sm font-semibold py-2.5 rounded-xl transition-all ${
                    confirm.block
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                  }`}
                >
                  {confirm.block ? 'Block' : 'Unblock'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
