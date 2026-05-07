'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { FiCheck, FiX, FiCreditCard, FiUser, FiMail, FiZoomIn } from 'react-icons/fi';

export default function AdminLicensesPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    fetchPendingLicenses();
  }, []);

  const fetchPendingLicenses = async () => {
    try {
      const res = await api.get('/admin/licenses');
      setUsers(res.data.data);
    } catch (error) {
      toast.error('Failed to load license requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (userId, status) => {
    setProcessingId(userId);
    try {
      await api.put(`/admin/users/${userId}/license`, { status });
      toast.success(`License ${status} successfully`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to ${status} license`);
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold mb-1">License Verification</h1>
          <p className="text-sm text-white/50">Review and approve user driver licenses</p>
        </div>
        <div className="text-sm text-white/50">
          <span className="text-white font-medium">{users.length}</span> pending requests
        </div>
      </div>

      {users.length === 0 ? (
        <div className="glass p-12 text-center rounded-2xl border border-white/5">
          <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4 text-white/40">
            <FiCheck size={24} />
          </div>
          <h3 className="text-lg font-medium mb-1">All Caught Up!</h3>
          <p className="text-sm text-white/40">There are no pending license verification requests.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <AnimatePresence>
            {users.map((user) => (
              <motion.div
                key={user._id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                className="glass p-5 rounded-2xl flex flex-col gap-5 border border-white/10"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white/60 font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{user.name}</h3>
                      <div className="flex items-center gap-3 text-xs text-white/50 mt-0.5">
                        <span className="flex items-center gap-1"><FiMail /> {user.email}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-white/40 text-right">
                    <p>Submitted</p>
                    <p>{format(new Date(user.updatedAt), 'MMM dd, HH:mm')}</p>
                  </div>
                </div>

                <div className="bg-black/20 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center gap-2 text-sm text-white/60 mb-3 pb-3 border-b border-white/5">
                    <FiCreditCard />
                    <span>License No:</span>
                    <span className="font-mono text-white/90">{user.licenseInfo?.licenseNumber}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Front</p>
                      <div 
                        className="relative h-24 bg-white/5 rounded-lg cursor-pointer group overflow-hidden"
                        onClick={() => setSelectedImage(user.licenseInfo?.frontImage)}
                      >
                        <img 
                          src={user.licenseInfo?.frontImage} 
                          alt="Front" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <FiZoomIn size={20} className="text-white" />
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-white/40 mb-2 uppercase tracking-wider">Back</p>
                      <div 
                        className="relative h-24 bg-white/5 rounded-lg cursor-pointer group overflow-hidden"
                        onClick={() => setSelectedImage(user.licenseInfo?.backImage)}
                      >
                        <img 
                          src={user.licenseInfo?.backImage} 
                          alt="Back" 
                          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <FiZoomIn size={20} className="text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-auto pt-2">
                  <button
                    onClick={() => handleAction(user._id, 'verified')}
                    disabled={processingId === user._id}
                    className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {processingId === user._id ? <LoadingSpinner size="sm" /> : <><FiCheck /> Approve</>}
                  </button>
                  <button
                    onClick={() => handleAction(user._id, 'rejected')}
                    disabled={processingId === user._id}
                    className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {processingId === user._id ? <LoadingSpinner size="sm" /> : <><FiX /> Reject</>}
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Image Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl max-h-[90vh]"
            >
              <button 
                className="absolute -top-10 right-0 text-white/60 hover:text-white"
                onClick={() => setSelectedImage(null)}
              >
                <FiX size={24} />
              </button>
              <img 
                src={selectedImage} 
                alt="License Full" 
                className="w-full h-full object-contain rounded-lg shadow-2xl"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
