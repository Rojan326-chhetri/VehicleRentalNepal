'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheck, FiX, FiEye, FiClock, FiAlertCircle } from 'react-icons/fi';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminListings() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchVehicles = async () => {
    try {
      const res = await api.get('/admin/pending-vehicles');
      setVehicles(res.data.data);
    } catch (error) {
      toast.error('Failed to fetch pending vehicles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const handleVerify = async (id, status) => {
    if (status === 'rejected' && !rejectionReason.trim()) {
      return toast.error('Please provide a rejection reason');
    }
    
    try {
      await api.put(`/admin/pending-vehicles/${id}/verify`, { 
        status, 
        rejectionReason: status === 'rejected' ? rejectionReason : undefined 
      });
      toast.success(`Vehicle ${status} successfully`);
      setSelectedVehicle(null);
      setRejectionReason('');
      fetchVehicles();
    } catch (error) {
      toast.error('Verification failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 rounded-2xl p-6">
        <div>
          <h1 className="text-2xl font-bold">Vehicle Approvals</h1>
          <p className="text-white/60 text-sm mt-1">Review and approve peer-to-peer vehicle listings.</p>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-24 bg-white/5 rounded-xl w-full"></div>
          <div className="h-24 bg-white/5 rounded-xl w-full"></div>
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.02] border border-white/5 rounded-2xl">
          <FiCheck size={48} className="mx-auto text-emerald-500/50 mb-4" />
          <h2 className="text-xl font-medium mb-2">All Caught Up!</h2>
          <p className="text-white/60">There are no pending vehicles to review.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {vehicles.map((v) => (
            <div key={v._id} className="glass p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-6">
              <div className="w-full md:w-48 h-32 rounded-xl bg-white/5 overflow-hidden shrink-0 border border-white/10">
                {v.images?.[0] ? (
                  <img src={v.images[0]} alt={v.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20">No Image</div>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-lg">{v.name}</h3>
                    <p className="text-sm text-white/60">Owned by: {v.owner?.name} ({v.owner?.email})</p>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
                    v.verificationStatus === 'under_review' ? 'bg-blue-500/20 text-blue-300' : 'bg-yellow-500/20 text-yellow-300'
                  }`}>
                    <FiClock /> {v.verificationStatus.replace('_', ' ')}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                  <div><p className="text-[10px] text-white/40 uppercase">Type</p><p className="text-sm font-medium">{v.type}</p></div>
                  <div><p className="text-[10px] text-white/40 uppercase">Price</p><p className="text-sm font-medium">Rs. {v.pricePerDay}/day</p></div>
                  <div><p className="text-[10px] text-white/40 uppercase">Year</p><p className="text-sm font-medium">{v.year}</p></div>
                  <div><p className="text-[10px] text-white/40 uppercase">Owner License</p><p className={`text-sm font-medium ${v.owner?.licenseStatus === 'verified' ? 'text-emerald-400' : 'text-red-400'}`}>{v.owner?.licenseStatus || 'Not Uploaded'}</p></div>
                </div>
              </div>

              <div className="flex flex-col gap-2 shrink-0 justify-center">
                <button onClick={() => setSelectedVehicle(v)} className="btn-secondary px-4 py-2 text-sm flex items-center gap-2 justify-center">
                  <FiEye /> Inspect Documents
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {selectedVehicle && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-nepal-900 border border-white/10 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <div className="p-6 border-b border-white/10 flex justify-between items-center sticky top-0 bg-nepal-900/95 backdrop-blur-md z-10">
                <h2 className="text-xl font-bold">Review: {selectedVehicle.name}</h2>
                <button onClick={() => setSelectedVehicle(null)} className="p-2 hover:bg-white/5 rounded-full"><FiX size={20} /></button>
              </div>

              <div className="p-6 space-y-8">
                {/* Images */}
                <section>
                  <h3 className="text-lg font-semibold mb-3 border-b border-white/10 pb-2">Vehicle Photos</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {selectedVehicle.images?.map((img, i) => (
                      <div key={i} className="aspect-video bg-white/5 rounded-xl overflow-hidden border border-white/10">
                        <img src={img} alt={`Vehicle ${i}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Documents */}
                <section>
                  <h3 className="text-lg font-semibold mb-3 border-b border-white/10 pb-2 flex items-center gap-2">
                    Legal Documents
                    {selectedVehicle.owner?.licenseStatus !== 'verified' && (
                      <span className="text-xs font-normal text-red-400 bg-red-500/10 px-2 py-1 rounded-lg flex items-center gap-1">
                        <FiAlertCircle /> Owner license is not verified
                      </span>
                    )}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-white/60">Citizenship</p>
                      {selectedVehicle.documents?.citizenship ? (
                        <div className="aspect-video bg-white/5 rounded-xl overflow-hidden border border-white/10">
                          <img src={selectedVehicle.documents.citizenship} alt="Citizenship" className="w-full h-full object-contain" />
                        </div>
                      ) : <p className="text-sm text-red-400">Not provided</p>}
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm text-white/60">Vehicle Bluebook/Paper</p>
                      {selectedVehicle.documents?.vehiclePaper ? (
                        <div className="aspect-video bg-white/5 rounded-xl overflow-hidden border border-white/10">
                          <img src={selectedVehicle.documents.vehiclePaper} alt="Bluebook" className="w-full h-full object-contain" />
                        </div>
                      ) : <p className="text-sm text-red-400">Not provided</p>}
                    </div>
                  </div>
                </section>

                {/* Actions */}
                <section className="bg-white/5 p-6 rounded-xl border border-white/10">
                  <h3 className="text-lg font-semibold mb-4">Verification Decision</h3>
                  <div className="space-y-4">
                    <textarea 
                      placeholder="Optional reason if rejecting..." 
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-red-500 text-sm"
                      rows="2"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                    />
                    <div className="flex gap-4">
                      <button 
                        onClick={() => handleVerify(selectedVehicle._id, 'approved')}
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-colors"
                      >
                        <FiCheck /> Approve & Publish
                      </button>
                      <button 
                        onClick={() => handleVerify(selectedVehicle._id, 'rejected')}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold flex justify-center items-center gap-2 transition-colors"
                      >
                        <FiX /> Reject Listing
                      </button>
                    </div>
                  </div>
                </section>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
