'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMail, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '@/lib/api';

import AuthCard from '@/components/auth/AuthCard';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { setError('Email is required'); return; }
    if (!/\S+@\S+\.\S+/.test(email)) { setError('Enter a valid email address'); return; }

    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setSent(true);
      // In development, the backend returns the token for testing
      if (res.data.resetToken) setDevToken(res.data.resetToken);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard>
      {/* Back link */}
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-sm text-white/35 hover:text-white/60 transition-colors mb-8"
      >
        <FiArrowLeft size={14} />
        Back to sign in
      </Link>

      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-[28px] font-bold tracking-tight mb-2">Reset your password</h1>
              <p className="text-[15px] text-white/45 max-w-sm mx-auto">
                Enter the email address associated with your account and we&apos;ll send you a reset link.
              </p>
            </div>

            {/* Card */}
            <div className="glass-strong p-7 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <AuthInput
                  id="forgot-email"
                  label="Email address"
                  type="email"
                  icon={FiMail}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  error={error}
                  autoComplete="email"
                />

                <AuthButton loading={loading}>Send Reset Link</AuthButton>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Success state */}
            <div className="glass-strong p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-5">
                <FiCheckCircle className="text-emerald-400" size={28} />
              </div>
              <h2 className="text-xl font-bold mb-2">Check your email</h2>
              <p className="text-sm text-white/45 mb-6 max-w-xs mx-auto">
                We&apos;ve sent a password reset link to <span className="text-white/70 font-medium">{email}</span>
              </p>

              {/* Dev mode: show reset link */}
              {devToken && (
                <div className="mb-6 p-3 bg-yellow-500/5 border border-yellow-500/15 rounded-xl">
                  <p className="text-[10px] text-yellow-400/60 uppercase tracking-wider font-bold mb-1.5">Dev Mode</p>
                  <Link
                    href={`/reset-password?token=${devToken}`}
                    className="text-xs text-white/70 hover:text-white/60 break-all transition-colors"
                  >
                    Click here to reset password →
                  </Link>
                </div>
              )}

              <p className="text-xs text-white/30 mb-4">
                Didn&apos;t receive the email? Check your spam folder or try again.
              </p>

              <button
                onClick={() => { setSent(false); setEmail(''); setDevToken(''); }}
                className="text-sm text-white/70 hover:text-white/60 font-medium transition-colors"
              >
                Try a different email
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}
