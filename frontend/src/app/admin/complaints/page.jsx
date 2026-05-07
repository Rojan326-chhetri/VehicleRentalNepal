'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { FiMessageSquare, FiTrash2, FiUser, FiTruck, FiAlertCircle } from 'react-icons/fi';

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await api.get('/reviews/reported');
      setComplaints(res.data.data);
    } catch (err) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this complaint?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setComplaints((prev) => prev.filter((c) => c._id !== id));
      toast.success('Complaint deleted');
    } catch (err) {
      toast.error('Failed to delete complaint');
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <LoadingSpinner text="Loading complaints..." />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <FiAlertCircle className="text-red-400" /> User Complaints
        </h1>
        <p className="text-white/50 text-sm">Review and manage reported issues from users.</p>
      </motion.div>

      {complaints.length === 0 ? (
        <div className="text-center py-20 glass rounded-xl border border-white/5">
          <FiMessageSquare className="mx-auto text-white/20 mb-4" size={48} />
          <p className="text-white/60">No complaints reported yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {complaints.map((complaint) => (
              <motion.div
                key={complaint._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                className="glass p-5 rounded-xl border border-white/5"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] uppercase font-bold tracking-wider rounded">
                        Reported
                      </span>
                      <span className="text-white/40 text-xs">
                        {format(new Date(complaint.createdAt), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    <h3 className="font-semibold">{complaint.vehicle?.name || 'Unknown Vehicle'}</h3>
                  </div>
                  
                  <button
                    onClick={() => handleDelete(complaint._id)}
                    className="p-2 text-white/40 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete Complaint"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>

                <p className="text-white/70 text-sm mb-4 leading-relaxed bg-white/5 p-4 rounded-lg">
                  "{complaint.comment}"
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-white/50 bg-white/[0.02] p-3 rounded-lg">
                  <div className="flex items-center gap-1.5">
                    <FiUser size={14} className="text-white/40" />
                    <span className="text-white/70">{complaint.user?.name || 'Unknown'}</span>
                    <span>({complaint.user?.email})</span>
                  </div>
                  {complaint.booking && (
                    <div className="flex items-center gap-1.5">
                      <FiTruck size={14} className="text-white/40" />
                      <span>Booking: {complaint.booking._id.substring(0, 8)}...</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
