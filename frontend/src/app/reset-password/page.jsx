'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

import AuthCard from '@/components/auth/AuthCard';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';
import PasswordRules, { rules } from '@/components/auth/PasswordRules';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const token = searchParams.get('token');

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.password) errs.password = 'Password is required';
    else if (!rules.every((r) => r.test(form.password))) errs.password = 'Password doesn\'t meet all requirements';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords don\'t match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (!token) {
      toast.error('Missing reset token. Please request a new reset link.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        token,
        password: form.password,
      });
      setSuccess(true);

      // Auto-login after reset
      if (res.data.data?.token) {
        localStorage.setItem('vrn_token', res.data.data.token);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  // No token provided
  if (!token) {
    return (
      <AuthCard>
        <div className="glass-strong p-8 text-center">
          <h2 className="text-xl font-bold mb-3">Invalid Reset Link</h2>
          <p className="text-sm text-white/45 mb-6">
            This link is missing or invalid. Please request a new password reset.
          </p>
          <Link href="/forgot-password" className="btn-primary inline-flex px-6 py-3 rounded-xl text-sm">
            Request New Link
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 text-sm text-white/35 hover:text-white/60 transition-colors mb-8"
      >
        <FiArrowLeft size={14} />
        Back to sign in
      </Link>

      <AnimatePresence mode="wait">
        {!success ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <div className="text-center mb-8">
              <h1 className="text-[28px] font-bold tracking-tight mb-2">Set new password</h1>
              <p className="text-[15px] text-white/45">
                Choose a strong password to secure your account
              </p>
            </div>

            <div className="glass-strong p-7 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <AuthInput
                    id="reset-password"
                    label="New password"
                    type="password"
                    icon={FiLock}
                    placeholder="Enter new password"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    error={errors.password}
                    autoComplete="new-password"
                  />
                  <PasswordRules password={form.password} />
                </div>

                <AuthInput
                  id="reset-confirm"
                  label="Confirm new password"
                  type="password"
                  icon={FiLock}
                  placeholder="Re-enter new password"
                  value={form.confirmPassword}
                  onChange={(e) => updateField('confirmPassword', e.target.value)}
                  error={errors.confirmPassword}
                  autoComplete="new-password"
                />

                <div className="pt-1">
                  <AuthButton loading={loading}>Reset Password</AuthButton>
                </div>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="glass-strong p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-5">
                <FiCheckCircle className="text-emerald-400" size={28} />
              </div>
              <h2 className="text-xl font-bold mb-2">Password updated</h2>
              <p className="text-sm text-white/45 mb-6 max-w-xs mx-auto">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
              <button
                onClick={() => router.push('/login')}
                className="btn-primary inline-flex px-8 py-3 rounded-xl text-sm"
              >
                Continue to Sign In
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}

// Wrap in Suspense for useSearchParams
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
