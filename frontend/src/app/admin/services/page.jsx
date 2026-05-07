'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';

const statusColors = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  'in-progress': 'bg-blue-500/20 text-blue-300',
  completed: 'bg-emerald-500/20 text-emerald-300',
  cancelled: 'bg-red-500/20 text-red-300',
};

export default function AdminServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/services')
      .then((res) => setServices(res.data.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  const updateService = async (id, updates) => {
    try {
      const res = await api.put(`/admin/services/${id}`, updates);
      setServices((prev) => prev.map((s) => (s._id === id ? res.data.data : s)));
      toast.success('Updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  if (loading) return <div className="py-20"><LoadingSpinner size="lg" /></div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Service Requests</h1>
      <div className="space-y-4">
        {services.map((svc) => (
          <div key={svc._id} className="glass p-5">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`badge ${statusColors[svc.status]}`}>{svc.status}</span>
                  <span className="badge bg-white/10 text-white/50 capitalize">{svc.type}</span>
                </div>
                <p className="font-medium">{svc.vehicleInfo.make} {svc.vehicleInfo.model} ({svc.vehicleInfo.year})</p>
                <p className="text-sm text-white/50 mt-1">{svc.description}</p>
                <p className="text-xs text-white/30 mt-2">By {svc.user?.name} · {format(new Date(svc.createdAt), 'MMM dd')}</p>
              </div>
              <div className="flex flex-col gap-2 lg:w-44 shrink-0">
                <select value={svc.status} onChange={(e) => updateService(svc._id, { status: e.target.value })} className="input-field !py-2 text-xs bg-nepal-900">
                  {['pending', 'in-progress', 'completed', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input type="number" placeholder="Est. cost" defaultValue={svc.estimatedCost || ''} onBlur={(e) => e.target.value && updateService(svc._id, { estimatedCost: Number(e.target.value) })} className="input-field !py-2 text-xs" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
