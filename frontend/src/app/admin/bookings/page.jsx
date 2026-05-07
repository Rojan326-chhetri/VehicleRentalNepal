'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

const statusColors = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  confirmed: 'bg-blue-500/20 text-blue-300',
  active: 'bg-emerald-500/20 text-emerald-300',
  completed: 'bg-white/10 text-white/50',
  cancelled: 'bg-red-500/20 text-red-300',
  cancel_requested: 'bg-orange-500/20 text-orange-300',
};

const statuses = ['pending', 'confirmed', 'active', 'completed', 'cancelled', 'cancel_requested'];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchBookings = () => {
    setLoading(true);
    const params = filter ? `?status=${filter}` : '';
    api.get(`/admin/bookings${params}`)
      .then((res) => setBookings(res.data.data))
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      const res = await api.put(`/admin/bookings/${id}`, { status });
      setBookings((prev) => prev.map((b) => (b._id === id ? res.data.data : b)));
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    }
  };

  if (loading) {
    return <div className="py-20"><LoadingSpinner size="lg" text="Loading bookings..." /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Bookings</h1>
          <p className="text-sm text-white/50">{bookings.length} bookings</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setFilter('')}
          className={`px-4 py-2 rounded-lg text-sm transition-all ${!filter ? 'bg-white text-black' : 'bg-white/5 text-white/50 hover:text-white'}`}
        >
          All
        </button>
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${filter === s ? 'bg-white text-black' : 'bg-white/5 text-white/50 hover:text-white'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/40">
                <th className="text-left p-4 font-medium">Vehicle</th>
                <th className="text-left p-4 font-medium">Customer</th>
                <th className="text-left p-4 font-medium">Dates</th>
                <th className="text-left p-4 font-medium">Amount</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <React.Fragment key={b._id}>
                  <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 font-medium">{b.vehicle?.name || 'N/A'}</td>
                    <td className="p-4">
                      <div>
                        <p className="text-white/80">{b.user?.name}</p>
                        <p className="text-xs text-white/40">{b.user?.email}</p>
                      </div>
                    </td>
                    <td className="p-4 text-white/50">
                      {format(new Date(b.startDate), 'MMM dd')} — {format(new Date(b.endDate), 'MMM dd')}
                      <br />
                      <span className="text-xs">{b.totalDays} day{b.totalDays > 1 ? 's' : ''}</span>
                    </td>
                    <td className="p-4 font-semibold">Rs. {b.totalPrice?.toLocaleString()}</td>
                    <td className="p-4">
                      <span className={`badge ${statusColors[b.status]}`}>
                        {b.status === 'cancel_requested' ? 'Cancel Requested' : b.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <select
                        value={b.status}
                        onChange={(e) => updateStatus(b._id, e.target.value)}
                        className="input-field !py-1.5 !px-2 text-xs bg-nepal-900 w-32"
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  {b.status === 'cancel_requested' && b.cancelRequest && (
                    <tr className="bg-orange-500/5 border-b border-white/5">
                      <td colSpan="6" className="p-4">
                        <div className="flex flex-col sm:flex-row gap-6 text-sm">
                          <div className="flex-1">
                            <span className="text-orange-400 font-semibold block mb-1">Reason for Cancellation:</span>
                            <p className="text-white/70 italic bg-black/20 p-2 rounded">{b.cancelRequest.reason}</p>
                          </div>
                          <div className="flex-1">
                            <span className="text-orange-400 font-semibold block mb-1">Payment Confirmation / ID:</span>
                            <p className="text-white/70 italic bg-black/20 p-2 rounded">{b.cancelRequest.paymentStatement}</p>
                          </div>
                        </div>
                        <div className="mt-3 flex justify-end gap-3">
                          <button onClick={() => updateStatus(b._id, 'confirmed')} className="text-xs text-white/50 hover:text-white transition-colors">
                            Reject Request (Keep Confirmed)
                          </button>
                          <button onClick={() => updateStatus(b._id, 'cancelled')} className="text-xs text-red-400 hover:text-red-300 transition-colors">
                            Approve Cancellation
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
