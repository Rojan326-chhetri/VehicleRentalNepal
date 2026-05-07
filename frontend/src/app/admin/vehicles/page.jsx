'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';

const emptyVehicle = {
  name: '', type: 'car', brand: '', model: '', year: 2024,
  pricePerDay: '', description: '', images: [''], features: [''],
  seats: 5, transmission: 'manual', fuelType: 'petrol', location: 'Kathmandu',
  available: true,
};

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptyVehicle });
  const [saving, setSaving] = useState(false);

  const fetchVehicles = () => {
    setLoading(true);
    api.get('/vehicles?limit=50')
      .then((res) => setVehicles(res.data.data))
      .catch(() => toast.error('Failed to load vehicles'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVehicles(); }, []);

  const openModal = (vehicle = null) => {
    if (vehicle) {
      setEditing(vehicle._id);
      setForm({
        ...vehicle,
        images: vehicle.images?.length ? vehicle.images : [''],
        features: vehicle.features?.length ? vehicle.features : [''],
      });
    } else {
      setEditing(null);
      setForm({ ...emptyVehicle });
    }
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.brand || !form.model || !form.pricePerDay) {
      toast.error('Please fill required fields');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        pricePerDay: Number(form.pricePerDay),
        year: Number(form.year),
        seats: Number(form.seats),
        images: form.images.filter(Boolean),
        features: form.features.filter(Boolean),
      };

      if (editing) {
        const res = await api.put(`/vehicles/${editing}`, payload);
        setVehicles((prev) => prev.map((v) => (v._id === editing ? res.data.data : v)));
        toast.success('Vehicle updated');
      } else {
        const res = await api.post('/vehicles', payload);
        setVehicles((prev) => [res.data.data, ...prev]);
        toast.success('Vehicle created');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      setVehicles((prev) => prev.filter((v) => v._id !== id));
      toast.success('Vehicle deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const typeColors = {
    car: 'bg-blue-500/20 text-blue-300',
    bike: 'bg-emerald-500/20 text-emerald-300',
    jeep: 'bg-amber-500/20 text-amber-300',
  };

  if (loading) {
    return <div className="py-20"><LoadingSpinner size="lg" text="Loading vehicles..." /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Vehicles</h1>
          <p className="text-sm text-white/50">{vehicles.length} total</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center gap-2 text-sm">
          <FiPlus size={16} /> Add Vehicle
        </button>
      </div>

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-white/40">
                <th className="text-left p-4 font-medium">Vehicle</th>
                <th className="text-left p-4 font-medium">Type</th>
                <th className="text-left p-4 font-medium">Price/Day</th>
                <th className="text-left p-4 font-medium">Status</th>
                <th className="text-right p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={v.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'}
                        alt={v.name}
                        className="w-12 h-8 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium">{v.name}</p>
                        <p className="text-xs text-white/40">{v.brand} · {v.year}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`badge ${typeColors[v.type]}`}>{v.type}</span>
                  </td>
                  <td className="p-4 font-medium">Rs. {v.pricePerDay?.toLocaleString()}</td>
                  <td className="p-4">
                    <span className={`badge ${v.available ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                      {v.available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openModal(v)} className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-all">
                        <FiEdit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(v._id)} className="p-2 rounded-lg hover:bg-red-500/10 text-white/50 hover:text-red-400 transition-all">
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">{editing ? 'Edit Vehicle' : 'Add Vehicle'}</h2>
                <button onClick={() => setModalOpen(false)} className="text-white/40 hover:text-white">
                  <FiX size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Name *</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Type *</label>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field bg-nepal-900">
                      <option value="car">Car</option>
                      <option value="bike">Bike</option>
                      <option value="jeep">Jeep</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Brand *</label>
                    <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Model *</label>
                    <input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Year</label>
                    <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Price/Day (Rs.) *</label>
                    <input type="number" value={form.pricePerDay} onChange={(e) => setForm({ ...form, pricePerDay: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Seats</label>
                    <input type="number" value={form.seats} onChange={(e) => setForm({ ...form, seats: e.target.value })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Transmission</label>
                    <select value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })} className="input-field bg-nepal-900">
                      <option value="manual">Manual</option>
                      <option value="automatic">Automatic</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Fuel Type</label>
                    <select value={form.fuelType} onChange={(e) => setForm({ ...form, fuelType: e.target.value })} className="input-field bg-nepal-900">
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="electric">Electric</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-white/50 mb-1">Location</label>
                    <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-white/50 mb-1">Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" />
                </div>

                <div>
                  <label className="block text-xs text-white/50 mb-1">Image URLs (one per line)</label>
                  <textarea
                    rows={2}
                    value={form.images.join('\n')}
                    onChange={(e) => setForm({ ...form, images: e.target.value.split('\n') })}
                    className="input-field resize-none text-xs"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-xs text-white/50 mb-1">Features (comma-separated)</label>
                  <input
                    value={form.features.join(', ')}
                    onChange={(e) => setForm({ ...form, features: e.target.value.split(',').map((f) => f.trim()) })}
                    className="input-field"
                    placeholder="ABS, GPS, Bluetooth"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.available}
                      onChange={(e) => setForm({ ...form, available: e.target.checked })}
                      className="w-4 h-4 rounded bg-white"
                    />
                    <span className="text-sm">Available for rent</span>
                  </label>
                </div>

                <button onClick={handleSave} disabled={saving} className="btn-primary w-full flex items-center justify-center gap-2">
                  {saving ? (
                    <motion.div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} />
                  ) : editing ? 'Update Vehicle' : 'Create Vehicle'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
