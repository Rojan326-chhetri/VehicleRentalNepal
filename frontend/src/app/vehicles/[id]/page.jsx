'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  FiStar, FiUsers, FiSettings, FiMapPin, FiClock,
  FiCheck, FiArrowLeft, FiX, FiPercent, FiTrendingDown, FiCalendar,
} from 'react-icons/fi';
import { BsFuelPump } from 'react-icons/bs';

const PRESET_DURATIONS = [
  { days: 1,  label: '1 Day',   discount: 0 },
  { days: 3,  label: '3 Days',  discount: 7 },
  { days: 7,  label: '1 Week',  discount: 10, bestValue: true },
  { days: 15, label: '15 Days', discount: 12 },
  { days: 30, label: '1 Month', discount: 20 },
];

const getDiscountForDays = (days) => {
  if (days >= 30) return 20;
  if (days >= 15) return 12;
  if (days >= 7) return 10;
  if (days >= 3) return 7;
  return 0;
};

export default function VehicleDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();

  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [reviews, setReviews] = useState([]);

  // Duration state
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [customDays, setCustomDays] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  // Pickup date state — default to tomorrow
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const [pickupDateStr, setPickupDateStr] = useState(tomorrow);

  useEffect(() => {
    Promise.all([
      api.get(`/vehicles/${id}`),
      api.get(`/reviews/vehicle/${id}`).catch(() => ({ data: { data: [] } }))
    ])
      .then(([vehicleRes, reviewsRes]) => {
        setVehicle(vehicleRes.data.data);
        setReviews(reviewsRes.data.data || []);
      })
      .catch(() => toast.error('Vehicle not found'))
      .finally(() => setLoading(false));
  }, [id]);

  // Active day count
  const activeDays = isCustom
    ? Math.max(1, Math.min(365, parseInt(customDays, 10) || 0))
    : (selectedPreset || 0);

  // Real-time pricing calculation
  const pricing = useMemo(() => {
    if (!vehicle || activeDays < 1) {
      return { subtotal: 0, discount: 0, discountPercent: 0, total: 0, perDay: 0 };
    }
    const subtotal = vehicle.pricePerDay * activeDays;
    const discountPercent = getDiscountForDays(activeDays);
    const discountAmount = Math.round(subtotal * (discountPercent / 100));
    const total = subtotal - discountAmount;
    const perDay = Math.round(total / activeDays);
    return { subtotal, discount: discountAmount, discountPercent, total, perDay };
  }, [vehicle, activeDays]);

  const pickupDate = new Date(pickupDateStr + 'T00:00:00');
  const returnDate = addDays(pickupDate, activeDays);

  const handleSelectPreset = (days) => {
    setSelectedPreset(days);
    setIsCustom(false);
    setCustomDays('');
  };

  const handleCustomChange = (val) => {
    const num = val.replace(/[^0-9]/g, '');
    setCustomDays(num);
    setIsCustom(true);
    setSelectedPreset(null);
  };

  const handleProceedToCheckout = () => {
    if (activeDays < 1) { toast.error('Please select a rental duration'); return; }
    router.push(`/checkout/${vehicle._id}?days=${activeDays}&pickupDate=${pickupDateStr}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading vehicle..." />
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
    <div className="section-padding py-10">
      {/* Back button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.back()}
        className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors"
      >
        <FiArrowLeft /> Back to vehicles
      </motion.button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Images + Details */}
        <div className="lg:col-span-3">
          {/* Image Gallery */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass overflow-hidden mb-6"
          >
            <div className="relative h-72 sm:h-96 overflow-hidden rounded-t-2xl">
              <img
                src={vehicle.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800'}
                alt={vehicle.name}
                className="w-full h-full object-cover"
              />
            </div>
            {vehicle.images?.length > 1 && (
              <div className="flex gap-2 p-4">
                {vehicle.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      i === activeImage ? 'border-white' : 'border-transparent opacity-50 hover:opacity-80'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Vehicle Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold">{vehicle.name}</h1>
                <p className="text-white/50 mt-1">
                  {vehicle.brand} · {vehicle.model} · {vehicle.year}
                </p>
              </div>
              {vehicle.rating > 0 && (
                <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-500/10">
                  <FiStar className="text-yellow-400" size={16} />
                  <span className="font-semibold">{vehicle.rating}</span>
                  <span className="text-xs text-white/40">({vehicle.totalReviews})</span>
                </div>
              )}
            </div>

            <p className="text-white/60 leading-relaxed mb-6">{vehicle.description}</p>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {[
                { icon: FiUsers, label: 'Seats', value: vehicle.seats },
                { icon: FiSettings, label: 'Transmission', value: vehicle.transmission },
                { icon: BsFuelPump, label: 'Fuel', value: vehicle.fuelType },
                { icon: FiMapPin, label: 'Location', value: vehicle.location },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-white/5 rounded-xl p-4 text-center">
                  <Icon className="text-white/70 mx-auto mb-2" size={20} />
                  <p className="text-xs text-white/40 mb-1">{label}</p>
                  <p className="text-sm font-semibold capitalize">{value}</p>
                </div>
              ))}
            </div>

            {/* Features */}
            {vehicle.features?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {vehicle.features.map((f) => (
                    <span key={f} className="flex items-center gap-1.5 text-sm text-white/60 bg-white/5 px-3 py-1.5 rounded-lg">
                      <FiCheck className="text-white/60" size={14} />
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Reviews Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass p-6 mt-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Reviews</h3>
              {vehicle.rating > 0 && (
                <div className="flex items-center gap-2">
                  <FiStar className="text-yellow-400" size={20} />
                  <span className="text-xl font-bold">{vehicle.rating}</span>
                  <span className="text-white/50">({vehicle.totalReviews} reviews)</span>
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-white/40 text-sm italic">No reviews yet for this vehicle.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review._id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-medium text-white/90">{review.user?.name || 'User'}</p>
                        <p className="text-xs text-white/40">{format(new Date(review.createdAt), 'MMM dd, yyyy')}</p>
                      </div>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <FiStar key={i} size={14} className={i < review.rating ? 'text-emerald-400 fill-emerald-400' : 'text-white/20'} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-white/70 leading-relaxed mt-2">{review.comment}</p>
                    {review.isComplaint && (
                      <div className="mt-3 inline-block px-2.5 py-1 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-md">
                        Flagged as Complaint
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Right: Duration-Based Booking Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="glass-strong p-6 lg:sticky lg:top-28">
            {/* Base Price */}
            <div className="mb-6">
              <span className="text-3xl font-bold text-white">
                Rs. {vehicle.pricePerDay?.toLocaleString()}
              </span>
              <span className="text-white/40 ml-1">/day</span>
            </div>

            {/* Duration Selection */}
            <div className="mb-6">
              <label className="flex items-center gap-1.5 text-sm text-white/60 mb-3">
                <FiClock size={14} />
                Select Rental Duration
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {PRESET_DURATIONS.map((preset) => {
                  const isActive = !isCustom && selectedPreset === preset.days;
                  return (
                    <motion.button
                      key={preset.days}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleSelectPreset(preset.days)}
                      className={`relative p-3 rounded-xl border text-left transition-all duration-300 ${
                        isActive
                          ? 'bg-white text-black border-white shadow-lg shadow-white/10'
                          : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                      }`}
                    >
                      {preset.bestValue && (
                        <span className={`absolute -top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isActive ? 'bg-black text-white' : 'bg-white/15 text-white/80'
                        }`}>
                          BEST VALUE
                        </span>
                      )}
                      <p className={`text-sm font-semibold ${isActive ? 'text-black' : 'text-white'}`}>
                        {preset.label}
                      </p>
                      {preset.discount > 0 && (
                        <p className={`text-xs mt-0.5 flex items-center gap-1 ${
                          isActive ? 'text-black/60' : 'text-emerald-400/80'
                        }`}>
                          <FiTrendingDown size={10} />
                          {preset.discount}% off
                        </p>
                      )}
                    </motion.button>
                  );
                })}

                {/* Custom Duration */}
                <motion.div
                  whileTap={{ scale: 0.97 }}
                  className={`relative p-3 rounded-xl border transition-all duration-300 ${
                    isCustom
                      ? 'bg-white border-white shadow-lg shadow-white/10'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <p className={`text-[10px] font-medium mb-1 ${isCustom ? 'text-black/60' : 'text-white/40'}`}>
                    Custom
                  </p>
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customDays}
                      onChange={(e) => handleCustomChange(e.target.value)}
                      onFocus={() => { setIsCustom(true); setSelectedPreset(null); }}
                      placeholder="—"
                      maxLength={3}
                      className={`w-full bg-transparent outline-none text-sm font-semibold placeholder-current ${
                        isCustom ? 'text-black placeholder-black/30' : 'text-white placeholder-white/30'
                      }`}
                    />
                    <span className={`text-xs shrink-0 ${isCustom ? 'text-black/50' : 'text-white/40'}`}>
                      days
                    </span>
                  </div>
                </motion.div>
              </div>

              {/* Custom day discount hint */}
              <AnimatePresence>
                {isCustom && customDays && parseInt(customDays) >= 3 && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-xs text-emerald-400/80 flex items-center gap-1 mb-2"
                  >
                    <FiPercent size={10} />
                    {getDiscountForDays(parseInt(customDays))}% discount applied for {customDays} days
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Discount Tiers Reference */}
            <div className="mb-6 p-3 bg-white/[0.03] rounded-xl border border-white/5">
              <p className="text-[10px] font-semibold text-white/30 uppercase tracking-wider mb-2">Discount Tiers</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/40">
                <span>3d → <span className="text-white/60">7%</span></span>
                <span>7d → <span className="text-white/60">10%</span></span>
                <span>15d → <span className="text-white/60">12%</span></span>
                <span>30d+ → <span className="text-white/60">20%</span></span>
              </div>
            </div>

            {/* Real-Time Price Breakdown */}
            <AnimatePresence mode="wait">
              {activeDays > 0 && (
                <motion.div
                  key={activeDays}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3 mb-6 pt-4 border-t border-white/10"
                >
                  {/* Pickup & Return */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white/5 rounded-lg p-3">
                      <label className="text-[10px] text-white/30 uppercase tracking-wider mb-1 block">Pickup Date</label>
                      <input
                        type="date"
                        value={pickupDateStr}
                        min={format(new Date(), 'yyyy-MM-dd')}
                        onChange={(e) => setPickupDateStr(e.target.value)}
                        className="w-full bg-transparent text-sm font-medium text-white outline-none cursor-pointer [color-scheme:dark]"
                      />
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-[10px] text-white/30 uppercase tracking-wider mb-1">Return</p>
                      <p className="text-sm font-medium">{format(returnDate, 'MMM dd, yyyy')}</p>
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-white/50">
                      Rs. {vehicle.pricePerDay?.toLocaleString()} × {activeDays} day{activeDays > 1 ? 's' : ''}
                    </span>
                    <span>Rs. {pricing.subtotal.toLocaleString()}</span>
                  </div>

                  {pricing.discountPercent > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-emerald-400/80 flex items-center gap-1">
                        <FiPercent size={12} />
                        Duration discount ({pricing.discountPercent}%)
                      </span>
                      <span className="text-emerald-400/80">
                        -Rs. {pricing.discount.toLocaleString()}
                      </span>
                    </motion.div>
                  )}

                  {pricing.discountPercent > 0 && (
                    <div className="flex justify-between text-xs text-white/30">
                      <span>Effective rate</span>
                      <span>Rs. {pricing.perDay.toLocaleString()}/day</span>
                    </div>
                  )}

                  <div className="flex justify-between font-bold text-lg pt-3 border-t border-white/10">
                    <span>Total</span>
                    <motion.span
                      key={pricing.total}
                      initial={{ scale: 1.1 }}
                      animate={{ scale: 1 }}
                      className="text-white"
                    >
                      Rs. {pricing.total.toLocaleString()}
                    </motion.span>
                  </div>

                  {pricing.discountPercent > 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium"
                    >
                      <FiTrendingDown size={12} />
                      You save Rs. {pricing.discount.toLocaleString()}
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={handleProceedToCheckout}
              disabled={!vehicle.available || activeDays < 1}
              className="btn-primary w-full text-center disabled:opacity-40 disabled:cursor-not-allowed mt-4"
            >
              {!vehicle.available
                ? 'Not Available'
                : activeDays < 1
                  ? 'Select Duration'
                  : `Proceed to Checkout`}
            </button>

            {!vehicle.available && (
              <p className="text-xs text-center text-red-400/70 mt-2">
                This vehicle is currently unavailable
              </p>
            )}
            
            {activeDays >= 1 && (
              <p className="text-xs text-center text-white/40 mt-3">
                You can choose to add a driver at checkout.
              </p>
            )}
          </div>
        </motion.div>
      </div>

    </div>
  );
}
