'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';

import AuthCard from '@/components/auth/AuthCard';
import AuthInput from '@/components/auth/AuthInput';
import AuthButton from '@/components/auth/AuthButton';
import SocialButtons from '@/components/auth/SocialButtons';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Client-side validation
  const validate = () => {
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid credentials';
      toast.error(msg);
      if (msg.includes('password')) setErrors({ password: msg });
      else setErrors({ email: msg });
    } finally {
      setLoading(false);
    }
  };

  const handleSocial = (provider) => {
    toast('OAuth integration coming soon', { icon: '🔧' });
  };

  return (
    <AuthCard>
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-[28px] font-bold tracking-tight mb-2">Welcome back</h1>
        <p className="text-[15px] text-white/45">Sign in to your Vehicle Rental Nepal account</p>
      </div>

      {/* Card */}
      <div className="glass-strong p-7 sm:p-8 mb-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthInput
            id="login-email"
            label="Email address"
            type="email"
            icon={FiMail}
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            error={errors.email}
            autoComplete="email"
          />

          <div>
            <AuthInput
              id="login-password"
              label="Password"
              type="password"
              icon={FiLock}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                if (errors.password) setErrors({ ...errors, password: '' });
              }}
              error={errors.password}
              autoComplete="current-password"
            />
            <div className="mt-2 text-right">
              <Link
                href="/forgot-password"
                className="text-xs text-white/70/80 hover:text-white/70 transition-colors"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <AuthButton loading={loading}>Sign In</AuthButton>
        </form>

        <SocialButtons
          onGoogle={() => handleSocial('google')}
          onApple={() => handleSocial('apple')}
          loading={loading}
        />

        {/* Demo credentials */}
        <div className="mt-6 pt-5 border-t border-white/6">
          <p className="text-[11px] text-white/25 text-center uppercase tracking-wider mb-2.5">Demo accounts</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setForm({ email: 'admin@vehiclerentalnepal.com', password: 'admin123' })}
              className="text-xs py-2 px-3 rounded-lg bg-white/[0.03] border border-white/6 text-white/45 hover:text-white/70 hover:border-white/20 transition-all"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => setForm({ email: 'ram@example.com', password: 'customer123' })}
              className="text-xs py-2 px-3 rounded-lg bg-white/[0.03] border border-white/6 text-white/45 hover:text-white/70 hover:border-white/20 transition-all"
            >
              Customer
            </button>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <p className="text-center text-sm text-white/35">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="text-white/70 hover:text-white/60 font-medium transition-colors">
          Create one
        </Link>
      </p>
    </AuthCard>
  );
}
