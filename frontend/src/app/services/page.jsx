'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { HiOutlineWrenchScrewdriver, HiOutlineCog6Tooth } from 'react-icons/hi2';

const statusColors = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  'in-progress': 'bg-blue-500/20 text-blue-300',
  completed: 'bg-emerald-500/20 text-emerald-300',
  cancelled: 'bg-red-500/20 text-red-300',
};

const urgencyColors = {
  low: 'text-white/40',
  medium: 'text-yellow-400',
  high: 'text-orange-400',
  emergency: 'text-red-400',
};

export default function ServicesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState('repair');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    type: 'repair',
    vehicleInfo: { make: '', model: '', year: '', plateNumber: '' },
    description: '',
    urgency: 'medium',
  });

  useEffect(() => {
    if (user) {
      setLoading(true);
      api.get('/services')
        .then((res) => setServices(res.data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login first');
      router.push('/login');
      return;
    }

    if (!form.vehicleInfo.make || !form.vehicleInfo.model || !form.vehicleInfo.year || !form.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/services', {
        ...form,
        type: tab,
        vehicleInfo: {
          ...form.vehicleInfo,
          year: Number(form.vehicleInfo.year),
        },
      });
      setServices((prev) => [res.data.data, ...prev]);
      setForm({
        type: tab,
        vehicleInfo: { make: '', model: '', year: '', plateNumber: '' },
        description: '',
        urgency: 'medium',
      });
      toast.success('Service request submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-padding py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">Vehicle Services</h1>
        <p className="text-white/50 mb-8">Request repairs or custom modifications for your vehicle</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3"
        >
          <div className="glass-strong p-6">
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              {[
                { key: 'repair', label: 'Repair', icon: HiOutlineWrenchScrewdriver },
                { key: 'modification', label: 'Modification', icon: HiOutlineCog6Tooth },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    tab === key
                      ? 'bg-white text-black'
                      : 'bg-white/5 text-white/50 hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-2">Vehicle Make *</label>
                  <input
                    type="text"
                    placeholder="e.g. Toyota"
                    value={form.vehicleInfo.make}
                    onChange={(e) => setForm({ ...form, vehicleInfo: { ...form.vehicleInfo, make: e.target.value } })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Vehicle Model *</label>
                  <input
                    type="text"
                    placeholder="e.g. Fortuner"
                    value={form.vehicleInfo.model}
                    onChange={(e) => setForm({ ...form, vehicleInfo: { ...form.vehicleInfo, model: e.target.value } })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Year *</label>
                  <input
                    type="number"
                    placeholder="e.g. 2023"
                    value={form.vehicleInfo.year}
                    onChange={(e) => setForm({ ...form, vehicleInfo: { ...form.vehicleInfo, year: e.target.value } })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Plate Number</label>
                  <input
                    type="text"
                    placeholder="Ba 1 Pa 1234"
                    value={form.vehicleInfo.plateNumber}
                    onChange={(e) => setForm({ ...form, vehicleInfo: { ...form.vehicleInfo, plateNumber: e.target.value } })}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-white/60 mb-2">
                  {tab === 'repair' ? 'Describe the issue *' : 'Describe the modification *'}
                </label>
                <textarea
                  rows={4}
                  placeholder={
                    tab === 'repair'
                      ? 'What needs to be repaired? Describe symptoms...'
                      : 'What modifications do you want? Be specific...'
                  }
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field resize-none"
                />
              </div>

              <div>
                <label className="block text-sm text-white/60 mb-2">Urgency</label>
                <div className="flex gap-2">
                  {['low', 'medium', 'high', 'emergency'].map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setForm({ ...form, urgency: u })}
                      className={`px-4 py-2 rounded-lg text-sm capitalize transition-all ${
                        form.urgency === u
                          ? 'bg-white text-black'
                          : 'bg-white/5 text-white/50 hover:text-white'
                      }`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <motion.div
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  />
                ) : (
                  'Submit Request'
                )}
              </button>
            </form>
          </div>
        </motion.div>

        {/* History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <h2 className="text-lg font-semibold mb-4">Your Requests</h2>

          {!user ? (
            <div className="glass p-6 text-center">
              <p className="text-sm text-white/50 mb-3">Login to see your service requests</p>
              <button onClick={() => router.push('/login')} className="btn-outline text-sm">
                Login
              </button>
            </div>
          ) : loading ? (
            <LoadingSpinner text="Loading..." />
          ) : services.length === 0 ? (
            <div className="glass p-6 text-center">
              <p className="text-sm text-white/50">No service requests yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {services.map((svc) => (
                <div key={svc._id} className="glass p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {svc.type === 'repair' ? (
                        <HiOutlineWrenchScrewdriver className="text-blue-400" size={18} />
                      ) : (
                        <HiOutlineCog6Tooth className="text-purple-400" size={18} />
                      )}
                      <span className="font-medium text-sm capitalize">{svc.type}</span>
                    </div>
                    <span className={`badge ${statusColors[svc.status]}`}>{svc.status}</span>
                  </div>
                  <p className="text-sm text-white/50 mb-2">
                    {svc.vehicleInfo.make} {svc.vehicleInfo.model} ({svc.vehicleInfo.year})
                  </p>
                  <p className="text-xs text-white/40 line-clamp-2">{svc.description}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <span className={`text-xs font-medium capitalize ${urgencyColors[svc.urgency]}`}>
                      {svc.urgency} priority
                    </span>
                    <span className="text-xs text-white/30">
                      {format(new Date(svc.createdAt), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  {svc.estimatedCost > 0 && (
                    <p className="text-sm text-white/70 mt-2">
                      Estimated: Rs. {svc.estimatedCost.toLocaleString()}
                    </p>
                  )}
                  {svc.adminNotes && (
                    <p className="text-xs text-white/60/70 mt-2 bg-white/[0.03] p-2 rounded-lg">
                      Note: {svc.adminNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
