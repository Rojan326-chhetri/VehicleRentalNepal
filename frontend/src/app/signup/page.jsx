'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';

import AuthCard from '@/components/auth/AuthCard';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';
import SocialButtons from '@/components/auth/SocialButtons';
import PasswordRules, { rules } from '@/components/auth/PasswordRules';

export default function SignupPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  // Client-side validation
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.phone && !/^(\+977)?[0-9]{10}$/.test(form.phone)) errs.phone = 'Enter a valid Nepal phone number';
    if (!form.password) errs.password = 'Password is required';
    else if (!rules.every((r) => r.test(form.password))) errs.password = 'Password doesn\'t meet all requirements';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords don\'t match';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
      });
      toast.success(`Welcome, ${user.name}!`);
      router.push('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
      if (msg.toLowerCase().includes('email')) setErrors({ email: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = () => {
    toast('OAuth integration coming soon', { icon: '🔧' });
  };

  return (
    <AuthCard>
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-[28px] font-bold tracking-tight mb-2">Create your account</h1>
        <p className="text-[15px] text-white/45">Start exploring Nepal with premium vehicles</p>
      </div>

      {/* Card */}
      <div className="glass-strong p-7 sm:p-8 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            id="signup-name"
            label="Full name"
            icon={FiUser}
            placeholder="John Doe"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
            autoComplete="name"
          />

          <AuthInput
            id="signup-email"
            label="Email address"
            type="email"
            icon={FiMail}
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            autoComplete="email"
          />

          <AuthInput
            id="signup-phone"
            label="Phone number (optional)"
            type="tel"
            icon={FiPhone}
            placeholder="9801234567"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
            autoComplete="tel"
          />

          <div className="space-y-2">
            <AuthInput
              id="signup-password"
              label="Password"
              type="password"
              icon={FiLock}
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => updateField('password', e.target.value)}
              error={errors.password}
              autoComplete="new-password"
            />
            <PasswordRules password={form.password} />
          </div>

          <AuthInput
            id="signup-confirm"
            label="Confirm password"
            type="password"
            icon={FiLock}
            placeholder="Re-enter your password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            error={errors.confirmPassword}
            autoComplete="new-password"
          />

          <div className="pt-1">
            <AuthButton loading={loading}>Create Account</AuthButton>
          </div>
        </form>

        <SocialButtons
          onGoogle={handleSocial}
          onApple={handleSocial}
          loading={loading}
        />
      </div>

      {/* Footer link */}
      <p className="text-center text-sm text-white/35">
        Already have an account?{' '}
        <Link href="/login" className="text-white/70 hover:text-white/60 font-medium transition-colors">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
}
