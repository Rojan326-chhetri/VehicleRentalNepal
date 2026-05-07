'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  FiCheck, FiArrowLeft, FiCreditCard, FiSmartphone,
  FiDollarSign, FiShield, FiLock, FiUser, FiMail,
  FiPhone, FiMapPin, FiClock, FiPercent,
} from 'react-icons/fi';

const PAYMENT_METHODS = [
  {
    id: 'esewa',
    name: 'eSewa',
    desc: 'Pay via eSewa digital wallet',
    icon: FiSmartphone,
    color: 'emerald',
  },
  {
    id: 'khalti',
    name: 'Khalti',
    desc: 'Pay via Khalti wallet',
    icon: FiSmartphone,
    color: 'purple',
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    desc: 'Direct bank transfer / NEFT',
    icon: FiCreditCard,
    color: 'blue',
  },
  {
    id: 'cash',
    name: 'Cash on Pickup',
    desc: 'Pay when you pick up the vehicle',
    icon: FiDollarSign,
    color: 'amber',
  },
];

export default function PaymentPage() {
  const { bookingId } = useParams();
  const router = useRouter();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    api.get(`/bookings/guest/${bookingId}`)
      .then((res) => setBooking(res.data.data))
      .catch(() => toast.error('Booking not found'))
      .finally(() => setLoading(false));
  }, [bookingId]);

  const handlePay = async () => {
    if (!selectedMethod) {
      toast.error('Please select a payment method');
      return;
    }

    setProcessing(true);
    try {
      await api.put(`/bookings/${bookingId}/pay`, {
        paymentMethod: selectedMethod,
      });

      setPaid(true);
      toast.success('Payment successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading booking..." />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50 text-lg">Booking not found</p>
      </div>
    );
  }

  // Success State
  if (paid) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-strong p-10 max-w-md w-full text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-500/15 border-2 border-emerald-500/30 flex items-center justify-center"
          >
            <FiCheck className="text-emerald-400" size={36} />
          </motion.div>

          <h1 className="text-2xl font-bold mb-2">Booking Confirmed!</h1>
          <p className="text-white/50 mb-6">
            Your booking has been confirmed. A confirmation email will be sent to{' '}
            <span className="text-white/80">{booking.guestInfo?.email}</span>
          </p>

          <div className="glass p-4 rounded-xl mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Booking ID</span>
              <span className="font-mono text-xs text-white/60">{booking._id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Vehicle</span>
              <span>{booking.vehicle?.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Duration</span>
              <span>{booking.totalDays} day{booking.totalDays > 1 ? 's' : ''}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/50">Pickup</span>
              <span>{format(new Date(booking.startDate), 'MMM dd, yyyy')}</span>
            </div>
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-white/10">
              <span>Total Paid</span>
              <span>Rs. {booking.totalPrice?.toLocaleString()}</span>
            </div>
          </div>

          <button
            onClick={() => router.push('/')}
            className="btn-primary w-full"
          >
            Back to Home
          </button>
        </motion.div>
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
        <h1 className="text-3xl font-bold mb-2">Payment</h1>
        <p className="text-white/50">Choose your preferred payment method</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Payment Methods */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 space-y-6"
        >
          {/* Payment Options */}
          <div className="glass p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FiCreditCard size={18} />
              Payment Method
            </h2>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const isActive = selectedMethod === method.id;
                return (
                  <motion.button
                    key={method.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 text-left ${
                      isActive
                        ? 'bg-white/10 border-white/30 shadow-lg shadow-white/5'
                        : 'bg-white/[0.02] border-white/8 hover:bg-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white text-black' : 'bg-white/5 text-white/50'
                    }`}>
                      <method.icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-white/80'}`}>
                        {method.name}
                      </p>
                      <p className="text-xs text-white/40">{method.desc}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isActive ? 'border-white bg-white' : 'border-white/20'
                    }`}>
                      {isActive && <FiCheck size={12} className="text-black" />}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Security Badge */}
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-white/40">
            <FiShield size={16} className="text-white/30 shrink-0" />
            <span>Your payment information is secure. We use industry-standard encryption.</span>
            <FiLock size={14} className="text-white/30 shrink-0" />
          </div>

          {/* Pay Button */}
          <motion.button
            onClick={handlePay}
            disabled={processing || !selectedMethod}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full flex items-center justify-center gap-2 text-base disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {processing ? (
              <motion.div
                className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
            ) : (
              <>
                Pay Rs. {booking.totalPrice?.toLocaleString()}
                <FiArrowLeft className="rotate-180" size={16} />
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Right: Booking Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="glass-strong p-6 lg:sticky lg:top-28 space-y-5">
            <h2 className="font-semibold">Booking Summary</h2>

            {/* Vehicle */}
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <img
                src={booking.vehicle?.images?.[0] || ''}
                alt={booking.vehicle?.name}
                className="w-16 h-12 rounded-lg object-cover"
              />
              <div>
                <p className="font-semibold text-sm">{booking.vehicle?.name}</p>
                <p className="text-xs text-white/40">{booking.vehicle?.brand} · {booking.vehicle?.type}</p>
              </div>
            </div>

            {/* Guest Info */}
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold">Guest Details</p>
              <div className="space-y-1.5 text-sm">
                <p className="flex items-center gap-2 text-white/60">
                  <FiUser size={13} /> {booking.guestInfo?.name}
                </p>
                <p className="flex items-center gap-2 text-white/60">
                  <FiMail size={13} /> {booking.guestInfo?.email}
                </p>
                <p className="flex items-center gap-2 text-white/60">
                  <FiPhone size={13} /> {booking.guestInfo?.phone}
                </p>
                {booking.guestInfo?.address && (
                  <p className="flex items-start gap-2 text-white/60">
                    <FiMapPin size={13} className="mt-0.5 shrink-0" />
                    <span className="text-xs">{booking.guestInfo.address}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Duration & Dates */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white/5 rounded-lg p-2.5">
                <p className="text-[10px] text-white/30 uppercase mb-0.5">Duration</p>
                <p className="text-sm font-medium">{booking.totalDays} day{booking.totalDays > 1 ? 's' : ''}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-2.5">
                <p className="text-[10px] text-white/30 uppercase mb-0.5">Pickup</p>
                <p className="text-sm font-medium">{format(new Date(booking.startDate), 'MMM dd')}</p>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="space-y-2 pt-4 border-t border-white/10">
              <div className="flex justify-between text-sm text-white/50">
                <span>Subtotal</span>
                <span>Rs. {booking.subtotal?.toLocaleString()}</span>
              </div>
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-sm text-emerald-400/80">
                  <span className="flex items-center gap-1">
                    <FiPercent size={11} />
                    Discount ({Math.round(booking.discountPercent * 100)}%)
                  </span>
                  <span>-Rs. {booking.discountAmount?.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t border-white/10">
                <span>Total</span>
                <span>Rs. {booking.totalPrice?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
