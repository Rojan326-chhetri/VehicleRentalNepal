'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { FiUser, FiMail, FiPhone, FiCreditCard, FiImage, FiCheck, FiX, FiClock, FiAlertCircle, FiShield, FiLock, FiStar } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, loading: authLoading, checkAuth } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    licenseNumber: '',
    licenseFront: '',
    licenseBack: '',
  });

  const [securityForm, setSecurityForm] = useState({
    password: '',
    otp: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [securityLoading, setSecurityLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    );
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (field, e) => {
    const file = e.target.files[0];
    if (!file) return;
    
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

  const submitLicense = async (e) => {
    e.preventDefault();
    if (!form.licenseNumber || !form.licenseFront || !form.licenseBack) {
      toast.error('Please complete all license fields');
      return;
    }

    setLoading(true);
    try {
      await api.put('/auth/profile/license', form);
      toast.success('License submitted successfully!');
      await checkAuth(); // Refresh user data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit license');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOTP = async () => {
    setSecurityLoading(true);
    try {
      await api.post('/auth/profile/request-otp');
      toast.success('OTP sent to your email');
      setOtpSent(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setSecurityLoading(false);
    }
  };

  const handleUpdateSecurity = async (e) => {
    e.preventDefault();
    if (!securityForm.password || !securityForm.otp) {
      return toast.error('Please enter a new password and the OTP');
    }

    setSecurityLoading(true);
    try {
      await api.put('/auth/profile/security', securityForm);
      toast.success('Password updated successfully!');
      setOtpSent(false);
      setSecurityForm({ password: '', otp: '' });
      await checkAuth();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    } finally {
      setSecurityLoading(false);
    }
  };

  const renderStatusBadge = () => {
    switch (user.licenseStatus) {
      case 'verified':
        return (
          <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 px-4 py-2 rounded-lg border border-emerald-500/20">
            <FiCheck size={18} />
            <span className="font-medium text-sm">Verified</span>
          </div>
        );
      case 'pending':
        return (
          <div className="flex items-center gap-2 text-yellow-400 bg-yellow-500/10 px-4 py-2 rounded-lg border border-yellow-500/20">
            <FiClock size={18} />
            <span className="font-medium text-sm">Verification Pending</span>
          </div>
        );
      case 'rejected':
        return (
          <div className="flex items-center gap-2 text-red-400 bg-red-500/10 px-4 py-2 rounded-lg border border-red-500/20">
            <FiX size={18} />
            <span className="font-medium text-sm">Rejected - Please Resubmit</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 text-white/50 bg-white/5 px-4 py-2 rounded-lg border border-white/10">
            <FiAlertCircle size={18} />
            <span className="font-medium text-sm">Not Verified</span>
          </div>
        );
    }
  };

  const renderTrustBadge = () => {
    const score = user.trustScore || 0;
    if (score >= 80) return { label: 'Elite Member', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    if (score >= 50) return { label: 'Trusted', color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
    return { label: 'Needs Verification', color: 'text-red-400', bg: 'bg-red-500/10' };
  };

  const trust = renderTrustBadge();

  return (
    <div className="section-padding py-10 max-w-4xl mx-auto min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2">My Profile</h1>
        <p className="text-white/50">Manage your personal information and verification status</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Col: Personal Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="md:col-span-1 space-y-6"
        >
          <div className="glass p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center text-3xl font-bold mx-auto mb-4 relative">
              {user.name.charAt(0).toUpperCase()}
              <div className="absolute -bottom-2 -right-2 bg-nepal-900 rounded-full p-1 border border-white/10 shadow-xl">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${trust.bg} ${trust.color}`}>
                  <FiStar size={16} />
                </div>
              </div>
            </div>
            <h2 className="text-xl font-bold">{user.name}</h2>
            <div className="flex flex-col items-center gap-1 mt-1 text-sm">
              <span className="text-white/50 capitalize">{user.role}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${trust.bg} ${trust.color}`}>
                Trust Score: {user.trustScore || 0}/100 • {trust.label}
              </span>
            </div>
          </div>

          <div className="glass p-6 space-y-4 text-sm">
            <div className="flex items-center gap-3 text-white/70">
              <FiMail className="text-white/40" />
              <span>{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-3 text-white/70">
                <FiPhone className="text-white/40" />
                <span>{user.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-white/70">
              <FiUser className="text-white/40" />
              <span>Member since {format(new Date(user.createdAt), 'MMM yyyy')}</span>
            </div>
          </div>

          <div className="glass p-6">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-6">
              <FiShield className="text-white/50" />
              Security Settings
            </h2>
            <p className="text-sm text-white/50 mb-6">Update your password. Requires OTP verification.</p>
            
            <form onSubmit={handleUpdateSecurity} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1.5">New Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                  <input
                    type="password"
                    disabled={!otpSent}
                    value={securityForm.password}
                    onChange={(e) => setSecurityForm(p => ({ ...p, password: e.target.value }))}
                    placeholder={otpSent ? "Enter new password" : "Click 'Request OTP' first"}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-blue-500 disabled:opacity-50"
                  />
                </div>
              </div>

              {otpSent && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                  <label className="block text-sm text-white/60 mb-1.5 mt-4">6-Digit OTP</label>
                  <input
                    type="text"
                    value={securityForm.otp}
                    onChange={(e) => setSecurityForm(p => ({ ...p, otp: e.target.value }))}
                    placeholder="e.g. 123456"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500 text-center tracking-[0.5em] font-mono text-lg"
                    maxLength={6}
                  />
                </motion.div>
              )}

              <div className="pt-2 flex gap-3">
                {!otpSent ? (
                  <button 
                    type="button" 
                    onClick={handleRequestOTP} 
                    disabled={securityLoading}
                    className="btn-secondary w-full py-2.5 flex items-center justify-center gap-2"
                  >
                    {securityLoading ? <LoadingSpinner size="sm" /> : 'Request OTP'}
                  </button>
                ) : (
                  <button 
                    type="submit" 
                    disabled={securityLoading}
                    className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
                  >
                    {securityLoading ? <LoadingSpinner size="sm" /> : 'Verify & Update'}
                  </button>
                )}
              </div>
            </form>
          </div>
        </motion.div>

        {/* Right Col: Verification */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2"
        >
          <div className="glass p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FiCreditCard className="text-white/50" />
                License Verification
              </h2>
              {renderStatusBadge()}
            </div>

            {user.licenseStatus === 'verified' && (
              <div className="p-6 bg-emerald-500/5 rounded-xl border border-emerald-500/10 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-4">
                  <FiCheck size={32} />
                </div>
                <h3 className="text-lg font-bold text-emerald-400 mb-2">You're All Set!</h3>
                <p className="text-sm text-emerald-400/70 max-w-sm mx-auto">
                  Your driver's license has been verified. You can now speed through checkout without needing to upload documents again.
                </p>
                <div className="mt-6 p-4 bg-black/20 rounded-lg inline-block text-left border border-white/5">
                  <p className="text-xs text-white/40 mb-1">License Number</p>
                  <p className="font-mono text-white/80">{user.licenseInfo?.licenseNumber}</p>
                </div>
              </div>
            )}

            {user.licenseStatus === 'pending' && (
              <div className="p-6 bg-white/5 rounded-xl border border-white/10 text-center">
                <motion.div 
                  className="w-16 h-16 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center mx-auto mb-4"
                >
                  <FiClock size={32} />
                </motion.div>
                <h3 className="text-lg font-bold text-white mb-2">Verification in Progress</h3>
                <p className="text-sm text-white/50 max-w-sm mx-auto">
                  Our team is currently reviewing your documents. This usually takes 1-2 hours. We'll notify you once approved.
                </p>
              </div>
            )}

            {(user.licenseStatus === 'not_verified' || user.licenseStatus === 'rejected') && (
              <form onSubmit={submitLicense} className="space-y-6">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-sm text-white/60 mb-6">
                  Verify your license once and enjoy a seamless 1-click checkout experience for all future "Self Drive" rentals.
                </div>

                <div>
                  <label className="block text-sm text-white/60 mb-1.5">License Number *</label>
                  <input
                    type="text"
                    value={form.licenseNumber}
                    onChange={(e) => handleChange('licenseNumber', e.target.value)}
                    placeholder="e.g. 01-12-12345678"
                    className="input-field"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-white/60 mb-1.5">Front Image *</label>
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
                      {form.licenseFront ? (
                        <img src={form.licenseFront} alt="Front" className="h-full object-contain p-2 rounded-lg" />
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-white/40">
                          <FiImage size={28} className="mb-3" />
                          <p className="text-sm">Click to upload front</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange('licenseFront', e)} />
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm text-white/60 mb-1.5">Back Image *</label>
                    <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
                      {form.licenseBack ? (
                        <img src={form.licenseBack} alt="Back" className="h-full object-contain p-2 rounded-lg" />
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-white/40">
                          <FiImage size={28} className="mb-3" />
                          <p className="text-sm">Click to upload back</p>
                        </div>
                      )}
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange('licenseBack', e)} />
                    </label>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <motion.div
                      className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : (
                    'Submit for Verification'
                  )}
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
