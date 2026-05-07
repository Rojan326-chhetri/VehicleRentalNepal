'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  FiUser, FiMail, FiPhone, FiMapPin, FiNavigation,
  FiArrowLeft, FiArrowRight, FiCheck, FiPercent,
  FiTrendingDown, FiClock, FiLoader, FiCalendar,
  FiCreditCard, FiImage, FiShield
} from 'react-icons/fi';

const getDiscountForDays = (days) => {
  if (days >= 30) return 20;
  if (days >= 15) return 12;
  if (days >= 7) return 10;
  if (days >= 3) return 7;
  return 0;
};

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { vehicleId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const days = parseInt(searchParams.get('days') || '1', 10);
  const initialPickup = searchParams.get('pickupDate') || format(addDays(new Date(), 1), 'yyyy-MM-dd');

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [pickupDateStr, setPickupDateStr] = useState(initialPickup);

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    lat: null,
    lng: null,
    rentalType: 'self-drive',
    licenseNumber: '',
    licenseFront: '',
    licenseBack: '',
    providePhysical: false,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    // If user is authenticated, pre-fill some form data if needed (though API won't require it)
    if (user) {
      setForm(prev => ({ ...prev, name: user.name, email: user.email }));
    }
  }, [user]);

  useEffect(() => {
    api.get(`/vehicles/${vehicleId}`)
      .then((res) => {
        const v = res.data.data;
        setVehicle(v);
        if (v.type === 'bike') {
          setForm(prev => ({ ...prev, rentalType: 'self-drive' }));
        }
      })
      .catch(() => toast.error('Vehicle not found'))
      .finally(() => setLoading(false));
  }, [vehicleId]);

  // Pricing
  const pricing = useMemo(() => {
    if (!vehicle || days < 1) return { subtotal: 0, discount: 0, discountPercent: 0, driverCharge: 0, total: 0, perDay: 0 };
    const subtotal = vehicle.pricePerDay * days;
    const discountPercent = getDiscountForDays(days);
    const discountAmount = Math.round(subtotal * (discountPercent / 100));
    const driverCharge = form.rentalType === 'with-driver' ? 1500 * days : 0;
    const total = subtotal - discountAmount + driverCharge;
    const perDay = Math.round(total / days);
    return { subtotal, discount: discountAmount, discountPercent, driverCharge, total, perDay };
  }, [vehicle, days, form.rentalType]);

  const pickupDate = new Date(pickupDateStr + 'T00:00:00');
  const returnDate = addDays(pickupDate, days);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleFileChange = (field, e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Quick size validation (limit 5MB per image for Base64 safety)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      handleChange(field, reader.result);
    };
    reader.readAsDataURL(file);
  };

  // GPS auto-detect
  const detectLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation not supported by your browser');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setForm((prev) => ({ ...prev, lat: latitude, lng: longitude }));
        // Reverse geocode
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`
          );
          const data = await resp.json();
          if (data.display_name) {
            setForm((prev) => ({ ...prev, address: data.display_name }));
          }
        } catch {
          setForm((prev) => ({
            ...prev,
            address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          }));
        }
        setGpsLoading(false);
        toast.success('Location detected');
      },
      (err) => {
        setGpsLoading(false);
        toast.error(err.message || 'Failed to get location');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Validation
  const validate = () => {
    const errs = {};
    if (!user) {
      if (!form.name.trim()) errs.name = 'Name is required';
      if (!form.email.trim()) errs.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
      if (!form.phone.trim()) errs.phone = 'Phone number is required';
      else if (form.phone.replace(/[^0-9+]/g, '').length < 7) errs.phone = 'Invalid phone number';
    }

    if (form.rentalType === 'self-drive' && !form.providePhysical) {
      // Skip validation if user is already verified or pending
      const isVerifiedOrPending = user && (user.licenseStatus === 'verified' || user.licenseStatus === 'pending');
      
      if (!isVerifiedOrPending) {
        if (!form.licenseNumber?.trim()) errs.licenseNumber = 'License number is required';
        if (!form.licenseFront) errs.licenseFront = 'Front image is required';
        if (!form.licenseBack) errs.licenseBack = 'Back image is required';
      }
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error('Please complete all required fields correctly');
    }
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        vehicleId,
        days,
        pickupDate: pickupDateStr,
        address: form.address,
        lat: form.lat,
        lng: form.lng,
        rentalType: form.rentalType,
        licenseNumber: form.licenseNumber,
        licenseFront: form.licenseFront,
        licenseBack: form.licenseBack,
        providePhysical: form.providePhysical,
      };

      if (!user) {
        payload.name = form.name;
        payload.email = form.email;
        payload.phone = form.phone;
      }

      const endpoint = user ? '/bookings' : '/bookings/guest';
      const res = await api.post(endpoint, payload);
      
      const bookingId = res.data.data._id;
      
      if (user) {
        toast.success('Booking confirmed!');
        router.push('/bookings');
      } else {
        router.push(`/payment/${bookingId}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50 text-lg">Vehicle not found</p>
      </div>
    );
  }

  return (
    <div className="section-padding py-10 max-w-5xl mx-auto">
      {/* Back */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.back()}
        className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors"
      >
        <FiArrowLeft /> Back
      </motion.button>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">Checkout</h1>
        <p className="text-white/50">Complete your details to finalize your booking</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleSubmit}
          className="lg:col-span-3 space-y-6"
        >
          {/* Rental Type Selection */}
          <div className="glass p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FiShield size={18} />
              Rental Options
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleChange('rentalType', 'self-drive')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  form.rentalType === 'self-drive' 
                    ? 'border-emerald-500 bg-emerald-500/10' 
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-sm">Self Drive</span>
                  {form.rentalType === 'self-drive' && <FiCheck className="text-emerald-500" />}
                </div>
                <span className="text-xs text-white/50 block">Requires valid driving license</span>
              </button>
              
              <button
                type="button"
                disabled={vehicle.type === 'bike'}
                onClick={() => handleChange('rentalType', 'with-driver')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  form.rentalType === 'with-driver' 
                    ? 'border-emerald-500 bg-emerald-500/10' 
                    : 'border-white/10 bg-white/5 hover:border-white/30'
                } ${vehicle.type === 'bike' ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-semibold text-sm">With Driver</span>
                  {form.rentalType === 'with-driver' && <FiCheck className="text-emerald-500" />}
                </div>
                <span className="text-xs text-white/50 block">
                  {vehicle.type === 'bike' ? 'Not available for bikes' : '+Rs. 1500 per day'}
                </span>
              </button>
            </div>
          </div>

          {/* License Uploads (Only for Self Drive) */}
          <AnimatePresence>
            {form.rentalType === 'self-drive' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="glass p-6 mb-6">
                  <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <FiCreditCard size={18} />
                    Driving License Details
                  </h2>
                  
                  <div className="space-y-4">
                    {user && (user.licenseStatus === 'verified' || user.licenseStatus === 'pending') ? (
                      <div className={`p-4 rounded-xl border flex items-start gap-3 ${user.licenseStatus === 'verified' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-yellow-500/10 border-yellow-500/20'}`}>
                        <div className={`mt-0.5 ${user.licenseStatus === 'verified' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                          {user.licenseStatus === 'verified' ? <FiCheck size={20} /> : <FiClock size={20} />}
                        </div>
                        <div>
                          <p className={`font-semibold text-sm mb-1 ${user.licenseStatus === 'verified' ? 'text-emerald-400' : 'text-yellow-400'}`}>
                            {user.licenseStatus === 'verified' ? 'License Verified' : 'Verification Pending'}
                          </p>
                          <p className="text-xs text-white/60 leading-relaxed">
                            {user.licenseStatus === 'verified' 
                              ? 'Your license is already verified on your profile. You can skip the upload process for this booking.' 
                              : 'Your license is currently being reviewed by our team. You can proceed with this booking using your submitted documents.'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-sm text-white/60 mb-1.5">License Number *</label>
                          <input
                            type="text"
                            value={form.licenseNumber}
                        onChange={(e) => handleChange('licenseNumber', e.target.value)}
                        placeholder="e.g. 01-12-12345678"
                        className={`input-field ${errors.licenseNumber ? 'border-red-400/50 focus:border-red-400' : ''}`}
                      />
                      {errors.licenseNumber && <p className="text-xs text-red-400 mt-1">{errors.licenseNumber}</p>}
                    </div>

                    {!form.providePhysical && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-white/60 mb-1.5">Front Image *</label>
                          <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer hover:bg-white/5 transition-colors ${errors.licenseFront ? 'border-red-400/50' : 'border-white/20'}`}>
                            {form.licenseFront ? (
                              <img src={form.licenseFront} alt="Front" className="h-full object-contain p-1 rounded-lg" />
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FiImage className="text-white/30 mb-2" size={24} />
                                <p className="text-xs text-white/50 text-center px-4">Upload Front</p>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange('licenseFront', e)} />
                          </label>
                        </div>
                        <div>
                          <label className="block text-sm text-white/60 mb-1.5">Back Image *</label>
                          <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl cursor-pointer hover:bg-white/5 transition-colors ${errors.licenseBack ? 'border-red-400/50' : 'border-white/20'}`}>
                            {form.licenseBack ? (
                              <img src={form.licenseBack} alt="Back" className="h-full object-contain p-1 rounded-lg" />
                            ) : (
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <FiImage className="text-white/30 mb-2" size={24} />
                                <p className="text-xs text-white/50 text-center px-4">Upload Back</p>
                              </div>
                            )}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange('licenseBack', e)} />
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 p-3 bg-white/5 rounded-lg border border-white/10 mt-2">
                      <input
                        type="checkbox"
                        id="providePhysical"
                        checked={form.providePhysical}
                        onChange={(e) => handleChange('providePhysical', e.target.checked)}
                        className="w-4 h-4 rounded border-white/20 bg-transparent text-emerald-500 focus:ring-emerald-500/20"
                      />
                        <label htmlFor="providePhysical" className="text-sm text-white/70 cursor-pointer select-none">
                          I will provide the physical copy during delivery instead
                        </label>
                      </div>
                    </>
                  )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Personal Info (Only for Guests) */}
          {!user && (
            <div className="glass p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <FiUser size={18} />
                Personal Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Full Name *</label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="Your full name"
                      className={`input-field pl-10 ${errors.name ? 'border-red-400/50 focus:border-red-400' : ''}`}
                    />
                  </div>
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Email Address *</label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder="your@email.com"
                      className={`input-field pl-10 ${errors.email ? 'border-red-400/50 focus:border-red-400' : ''}`}
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1.5">Phone Number *</label>
                  <div className="relative">
                    <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+977-98XXXXXXXX"
                      className={`input-field pl-10 ${errors.phone ? 'border-red-400/50 focus:border-red-400' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Address */}
          <div className="glass p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <FiMapPin size={18} />
                Pickup Address
              </h2>
              <button
                type="button"
                onClick={detectLocation}
                disabled={gpsLoading}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all disabled:opacity-40"
              >
                {gpsLoading ? (
                  <>
                    <motion.div
                      className="w-3 h-3 border border-white/30 border-t-white rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.7, repeat: Infinity, ease: 'linear' }}
                    />
                    Detecting...
                  </>
                ) : (
                  <>
                    <FiNavigation size={12} />
                    Auto-detect GPS
                  </>
                )}
              </button>
            </div>

            <textarea
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="Enter your address or use GPS auto-detect"
              rows={3}
              className="input-field resize-none"
            />

            <AnimatePresence>
              {form.lat && form.lng && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 flex items-center gap-2 text-xs text-emerald-400/80 bg-emerald-500/5 p-2.5 rounded-lg border border-emerald-500/10"
                >
                  <FiCheck size={12} />
                  GPS Coordinates: {form.lat.toFixed(6)}, {form.lng.toFixed(6)}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={submitting}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base"
          >
            {submitting ? (
              <motion.div
                className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
            ) : (
              user ? (
                <>Confirm Booking <FiCheck /></>
              ) : (
                <>Proceed to Payment <FiArrowRight /></>
              )
            )}
          </motion.button>
        </motion.form>

        {/* Right: Order Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="glass-strong p-6 lg:sticky lg:top-28">
            <h2 className="font-semibold mb-4">Order Summary</h2>

            {/* Vehicle */}
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl mb-4">
              <img
                src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200'}
                alt={vehicle.name}
                className="w-16 h-12 rounded-lg object-cover"
              />
              <div>
                <p className="font-semibold text-sm">{vehicle.name}</p>
                <p className="text-xs text-white/40">{vehicle.brand} · {vehicle.type}</p>
              </div>
            </div>

            {/* Duration */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-[10px] text-white/30 uppercase tracking-wider mb-0.5">Duration</p>
                <p className="text-sm font-medium">{days} day{days > 1 ? 's' : ''}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-[10px] text-white/30 uppercase tracking-wider mb-0.5">Rate</p>
                <p className="text-sm font-medium">Rs. {vehicle.pricePerDay?.toLocaleString()}/day</p>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-2 pt-4 border-t border-white/10">
              <div className="flex justify-between text-sm text-white/50">
                <span>Subtotal</span>
                <span>Rs. {pricing.subtotal.toLocaleString()}</span>
              </div>
              
              <AnimatePresence>
                {pricing.driverCharge > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex justify-between text-sm text-white/70 overflow-hidden"
                  >
                    <span>Driver Cost</span>
                    <span>Rs. {pricing.driverCharge.toLocaleString()}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {pricing.discount > 0 && (
                <div className="flex justify-between text-sm text-emerald-400/80">
                  <span className="flex items-center gap-1">
                    <FiPercent size={11} />
                    Discount ({pricing.discountPercent}%)
                  </span>
                  <span>-Rs. {pricing.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-white/10">
                <span>Total</span>
                <motion.span
                  key={pricing.total}
                  initial={{ scale: 1.1, color: '#10b981' }}
                  animate={{ scale: 1, color: '#ffffff' }}
                  transition={{ duration: 0.3 }}
                >
                  Rs. {pricing.total.toLocaleString()}
                </motion.span>
              </div>

              {pricing.discount > 0 && (
                <div className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-medium">
                  <FiTrendingDown size={11} />
                  You save Rs. {pricing.discount.toLocaleString()}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
