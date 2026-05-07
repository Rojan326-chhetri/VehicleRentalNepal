'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import LoadingSpinner from '@/components/LoadingSpinner';
import { FiCalendar, FiMapPin, FiX, FiStar, FiMessageSquare } from 'react-icons/fi';

const statusColors = {
  pending: 'bg-yellow-500/20 text-yellow-300',
  confirmed: 'bg-blue-500/20 text-blue-300',
  active: 'bg-emerald-500/20 text-emerald-300',
  completed: 'bg-white/10 text-white/50',
  cancelled: 'bg-red-500/20 text-red-300',
  cancel_requested: 'bg-orange-500/20 text-orange-300',
};

export default function BookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review Modal State
  const [reviewModal, setReviewModal] = useState({ isOpen: false, bookingId: null, vehicleId: null });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', isComplaint: false });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Cancel Modal State
  const [cancelModal, setCancelModal] = useState({ isOpen: false, bookingId: null });
  const [cancelForm, setCancelForm] = useState({ reason: '', paymentStatement: '' });
  const [submittingCancel, setSubmittingCancel] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (user) {
      api.get('/bookings')
        .then((res) => setBookings(res.data.data))
        .catch(() => toast.error('Failed to load bookings'))
        .finally(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const openCancelModal = (bookingId) => {
    setCancelModal({ isOpen: true, bookingId });
    setCancelForm({ reason: '', paymentStatement: '' });
  };

  const submitCancellation = async (e) => {
    e.preventDefault();
    if (!cancelForm.reason.trim() || !cancelForm.paymentStatement.trim()) {
      toast.error('Please provide both reason and payment statement');
      return;
    }

    setSubmittingCancel(true);
    try {
      const res = await api.put(`/bookings/${cancelModal.bookingId}/cancel`, {
        reason: cancelForm.reason,
        paymentStatement: cancelForm.paymentStatement,
      });
      setBookings((prev) =>
        prev.map((b) => (b._id === cancelModal.bookingId ? { ...b, status: 'cancel_requested' } : b))
      );
      toast.success('Cancellation request submitted successfully');
      setCancelModal({ isOpen: false, bookingId: null });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request cancellation');
    } finally {
      setSubmittingCancel(false);
    }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error('Please enter a comment');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        bookingId: reviewModal.bookingId,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        isComplaint: reviewForm.isComplaint,
      });

      toast.success('Review submitted successfully!');
      setBookings((prev) =>
        prev.map((b) => (b._id === reviewModal.bookingId ? { ...b, isReviewed: true } : b))
      );
      setReviewModal({ isOpen: false, bookingId: null, vehicleId: null });
      setReviewForm({ rating: 5, comment: '', isComplaint: false });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading bookings..." />
      </div>
    );
  }

  return (
    <div className="section-padding py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-2">My Bookings</h1>
        <p className="text-white/50 mb-8">{bookings.length} booking{bookings.length !== 1 ? 's' : ''}</p>
      </motion.div>

      {bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <p className="text-xl text-white/50 mb-4">No bookings yet</p>
          <button onClick={() => router.push('/vehicles')} className="btn-primary">
            Browse Vehicles
          </button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking, i) => (
            <motion.div
              key={booking._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass p-5"
            >
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Vehicle image */}
                <div className="w-full sm:w-32 h-24 rounded-xl overflow-hidden shrink-0">
                  <img
                    src={booking.vehicle?.images?.[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400'}
                    alt={booking.vehicle?.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">{booking.vehicle?.name || 'Vehicle'}</h3>
                      <span className={`badge mt-1 ${statusColors[booking.status]}`}>
                        {booking.status === 'cancel_requested' ? 'Cancellation Requested' : booking.status}
                      </span>
                    </div>
                    <p className="text-xl font-bold text-white">
                      Rs. {booking.totalPrice?.toLocaleString()}
                    </p>
                  </div>

                  {booking.discountPercent > 0 && (
                    <div className="flex items-center gap-2 text-xs text-emerald-400/80 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 font-medium">
                        {Math.round(booking.discountPercent * 100)}% off
                      </span>
                      <span className="text-white/30">Saved Rs. {booking.discountAmount?.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-white/50 mt-3">
                    <span className="flex items-center gap-1.5">
                      <FiCalendar size={14} />
                      {format(new Date(booking.startDate), 'MMM dd')} — {format(new Date(booking.endDate), 'MMM dd, yyyy')}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FiMapPin size={14} />
                      {booking.pickupLocation}
                    </span>
                    <span>{booking.totalDays} day{booking.totalDays > 1 ? 's' : ''}</span>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    {['pending', 'confirmed'].includes(booking.status) && (
                      <button
                        onClick={() => openCancelModal(booking._id)}
                        className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
                      >
                        <FiX size={14} /> Request Cancellation
                      </button>
                    )}
                    
                    {booking.status === 'completed' && !booking.isReviewed && (
                      <button
                        onClick={() => setReviewModal({ isOpen: true, bookingId: booking._id, vehicleId: booking.vehicle?._id })}
                        className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors"
                      >
                        <FiStar size={14} /> Leave a Review
                      </button>
                    )}
                    
                    {booking.isReviewed && (
                      <span className="text-sm text-emerald-500/50 flex items-center gap-1">
                        <FiCheck size={14} /> Reviewed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      <AnimatePresence>
        {reviewModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass p-6 w-full max-w-md relative overflow-hidden"
            >
              <button
                onClick={() => setReviewModal({ isOpen: false, bookingId: null, vehicleId: null })}
                className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
              >
                <FiX size={20} />
              </button>

              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <FiMessageSquare />
                Rate Your Experience
              </h2>
              <p className="text-sm text-white/50 mb-6">Your feedback helps us improve our service.</p>

              <form onSubmit={submitReview} className="space-y-5">
                {/* Star Rating */}
                <div>
                  <label className="block text-sm text-white/60 mb-2">Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewForm((prev) => ({ ...prev, rating: star }))}
                        className="p-1 transition-transform hover:scale-110 focus:outline-none"
                      >
                        <FiStar
                          size={28}
                          className={star <= reviewForm.rating ? 'fill-emerald-400 text-emerald-400' : 'text-white/20'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-sm text-white/60 mb-2">Review Comment</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((prev) => ({ ...prev, comment: e.target.value }))}
                    placeholder="Tell us about your experience..."
                    rows={4}
                    className="input-field resize-none w-full"
                    required
                  />
                </div>

                {/* Complaint Checkbox */}
                <div className="flex items-center gap-2 p-3 bg-white/5 rounded-lg border border-white/10">
                  <input
                    type="checkbox"
                    id="isComplaint"
                    checked={reviewForm.isComplaint}
                    onChange={(e) => setReviewForm((prev) => ({ ...prev, isComplaint: e.target.checked }))}
                    className="w-4 h-4 rounded border-white/20 bg-transparent text-emerald-500 focus:ring-emerald-500/20"
                  />
                  <label htmlFor="isComplaint" className="text-sm text-white/70 cursor-pointer select-none">
                    I want to file a complaint about this booking
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {submittingReview ? (
                    <motion.div
                      className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : (
                    'Submit Review'
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cancellation Modal */}
      <AnimatePresence>
        {cancelModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass p-6 w-full max-w-md relative overflow-hidden"
            >
              <button
                onClick={() => setCancelModal({ isOpen: false, bookingId: null })}
                className="absolute top-4 right-4 text-white/50 hover:text-white transition-colors"
              >
                <FiX size={20} />
              </button>

              <h2 className="text-2xl font-bold mb-2 text-red-400">Request Cancellation</h2>
              <p className="text-sm text-white/50 mb-6">
                Please provide your reason and payment statement to request a cancellation. An admin will review it.
              </p>

              <form onSubmit={submitCancellation} className="space-y-5">
                <div>
                  <label className="block text-sm text-white/60 mb-2">Reason for Cancelling</label>
                  <textarea
                    value={cancelForm.reason}
                    onChange={(e) => setCancelForm((prev) => ({ ...prev, reason: e.target.value }))}
                    placeholder="Why are you cancelling?"
                    rows={3}
                    className="input-field resize-none w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-2">Payment Confirmation Statement / ID</label>
                  <textarea
                    value={cancelForm.paymentStatement}
                    onChange={(e) => setCancelForm((prev) => ({ ...prev, paymentStatement: e.target.value }))}
                    placeholder="Enter your transaction ID or payment confirmation details..."
                    rows={3}
                    className="input-field resize-none w-full"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingCancel}
                  className="btn-primary w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 border-red-500 hover:border-red-600"
                >
                  {submittingCancel ? (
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
