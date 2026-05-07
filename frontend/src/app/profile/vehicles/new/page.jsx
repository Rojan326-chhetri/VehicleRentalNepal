'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiChevronRight, FiChevronLeft, FiUploadCloud, FiCheckCircle } from 'react-icons/fi';
import api from '@/lib/api';
import toast from 'react-hot-toast';

export default function NewVehicleWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '', type: 'car', brand: '', model: '', year: '', pricePerDay: '',
    seats: 4, transmission: 'manual', fuelType: 'petrol', description: '', features: '',
    images: [],
    documents: { citizenship: '', vehiclePaper: '', passportPhoto: '' }
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.images.length > 4) {
      return toast.error('Maximum 4 images allowed');
    }
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, images: [...prev.images, reader.result] }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDocUpload = (e, docType) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ 
          ...prev, 
          documents: { ...prev.documents, [docType]: reader.result } 
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const nextStep = () => {
    // Basic validation per step
    if (step === 1 && (!formData.name || !formData.brand || !formData.model || !formData.year || !formData.pricePerDay)) {
      return toast.error('Please fill all basic details');
    }
    if (step === 2 && !formData.description) {
      return toast.error('Please add a short description');
    }
    if (step === 3 && formData.images.length === 0) {
      return toast.error('Please upload at least 1 vehicle image');
    }
    setStep(prev => prev + 1);
  };

  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!formData.documents.citizenship || !formData.documents.vehiclePaper) {
      return toast.error('Citizenship and Vehicle papers are required');
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        year: Number(formData.year),
        pricePerDay: Number(formData.pricePerDay),
        seats: Number(formData.seats),
        features: formData.features.split(',').map(f => f.trim()).filter(Boolean)
      };

      await api.post('/vehicles/list', payload);
      toast.success('Vehicle submitted for review!');
      router.push('/profile/vehicles');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit vehicle');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold mb-2">List Your Vehicle</h1>
        <p className="text-white/60">Rent out your vehicle and earn passively.</p>
        
        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`h-1.5 rounded-full w-16 transition-colors duration-300 ${step >= i ? 'bg-blue-500' : 'bg-white/10'}`} />
          ))}
        </div>
      </div>

      <div className="glass p-8 rounded-2xl border border-white/5 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-xl font-bold mb-6">1. Basic Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm text-white/60 mb-2">Listing Title (e.g. 2021 Hyundai Creta)</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Type</label>
                  <select name="type" value={formData.type} onChange={handleChange} className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500">
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="jeep">Jeep</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Brand</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Model</label>
                  <input type="text" name="model" value={formData.model} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Year</label>
                  <input type="number" name="year" value={formData.year} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-white/60 mb-2">Price Per Day (Rs.)</label>
                  <input type="number" name="pricePerDay" value={formData.pricePerDay} onChange={handleChange} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-xl font-bold mb-6">2. Technical Details</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-2">Transmission</label>
                  <select name="transmission" value={formData.transmission} onChange={handleChange} className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500">
                    <option value="manual">Manual</option>
                    <option value="automatic">Automatic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-2">Fuel Type</label>
                  <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500">
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-white/60 mb-2">Features (comma separated)</label>
                  <input type="text" name="features" value={formData.features} onChange={handleChange} placeholder="AC, Bluetooth, Sunroof..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm text-white/60 mb-2">Description</label>
                  <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"></textarea>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-xl font-bold mb-6">3. Vehicle Photos</h2>
              <p className="text-white/60 text-sm mb-4">Upload up to 4 high-quality photos of your vehicle.</p>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/10">
                    <img src={img} alt="Vehicle" className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setFormData(p => ({ ...p, images: p.images.filter((_, i) => i !== idx) }))}
                      className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-xs"
                    >
                      ✕
                    </button>
                  </div>
                ))}
                
                {formData.images.length < 4 && (
                  <label className="aspect-video rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors">
                    <FiUploadCloud size={24} className="text-white/40 mb-2" />
                    <span className="text-xs text-white/40">Click to upload</span>
                    <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="text-xl font-bold mb-6">4. Legal Documents</h2>
              <p className="text-white/60 text-sm mb-6">These documents are required to verify ownership. They will remain private.</p>
              
              <div className="space-y-4">
                {[
                  { id: 'citizenship', label: 'Citizenship (Front & Back merged)' },
                  { id: 'vehiclePaper', label: 'Vehicle Bluebook/Registration' },
                  { id: 'passportPhoto', label: 'Recent Passport Photo (Optional for now)' }
                ].map(doc => (
                  <div key={doc.id} className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{doc.label}</p>
                      {formData.documents[doc.id] ? (
                        <p className="text-xs text-emerald-400 flex items-center gap-1 mt-1"><FiCheckCircle /> Uploaded</p>
                      ) : (
                        <p className="text-xs text-red-400 mt-1">Required</p>
                      )}
                    </div>
                    <label className="btn-secondary px-4 py-2 text-xs cursor-pointer">
                      {formData.documents[doc.id] ? 'Change' : 'Upload'}
                      <input type="file" accept="image/*" onChange={(e) => handleDocUpload(e, doc.id)} className="hidden" />
                    </label>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-between items-center mt-10 pt-6 border-t border-white/10">
          {step > 1 ? (
            <button onClick={prevStep} className="px-5 py-2.5 rounded-xl text-white/70 hover:bg-white/5 flex items-center gap-2 transition-colors">
              <FiChevronLeft /> Back
            </button>
          ) : <div />}
          
          {step < 4 ? (
            <button onClick={nextStep} className="btn-primary px-6 py-2.5 flex items-center gap-2">
              Next Step <FiChevronRight />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="btn-primary px-8 py-2.5 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white">
              {loading ? 'Submitting...' : 'Submit for Review'} <FiCheckCircle />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
