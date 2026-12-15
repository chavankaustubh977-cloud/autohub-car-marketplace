import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Mail, User as UserIcon, Phone, MapPin, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { AutoHubLogo } from '@/components/BrandLogo';

export function AuthPage() {
  const { user, login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' && redirect === '/dashboard' ? '/admin' : redirect, { replace: true });
    }
  }, [user, navigate, redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const logged = await login(email, password);
        showToast(`Welcome back, ${logged.name.split(' ')[0]}!`, 'success');
        navigate(logged.role === 'ADMIN' && redirect === '/dashboard' ? '/admin' : redirect);
      } else {
        const created = await register({ name, email, password, phone, city });
        showToast(`Welcome to AutoHub, ${created.name.split(' ')[0]}!`, 'success');
        navigate(redirect);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setError('');
    setSubmitting(true);
    try {
      const logged = await login(demoEmail, demoPass);
      showToast(`Signed in as ${logged.name} (${logged.role})`, 'success');
      navigate(logged.role === 'ADMIN' ? '/admin' : redirect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Demo sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="inline-flex justify-center mb-3">
            <AutoHubLogo />
          </div>
          <h1 className="text-2xl font-extrabold text-[#101820]">
            {mode === 'login' ? 'Sign in to AutoHub' : 'Create your AutoHub account'}
          </h1>
          <p className="mt-1 text-xs text-[#737373]">
            {mode === 'login'
              ? 'Manage your listings, saved wishlist, and buyer enquiries.'
              : 'List your car for moderation, save favorites, and message sellers.'}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 rounded-xl bg-[#F7F8FA] p-1 border border-[#E5E7EB] mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all ${
              mode === 'login' ? 'bg-[#101820] text-white shadow-xs' : 'text-[#737373] hover:text-[#101820]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-2 text-xs font-bold transition-all ${
              mode === 'register' ? 'bg-[#101820] text-white shadow-xs' : 'text-[#737373] hover:text-[#101820]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence initial={false}>
            {mode === 'register' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <div>
                  <label className="block text-xs font-bold text-[#101820] mb-1.5">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Kapoor"
                      className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1.5">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98..."
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-9 pr-3 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#101820] mb-1.5">City</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Bengaluru"
                        className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-9 pr-3 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#101820] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373]" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] pl-10 pr-4 py-2.5 text-sm focus:border-[#F97316] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow-md shadow-[#F97316]/25 hover:bg-[#EA580C] transition-colors disabled:opacity-60"
          >
            <span>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Access */}
        <div className="mt-6 pt-5 border-t border-[#E5E7EB]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#737373] mb-2.5 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F97316]" />
            Seeded Demo Accounts (For Evaluation)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => quickLogin('rohan@autohub.in', 'Seller@123')}
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] py-2 px-2 text-xs font-semibold text-[#101820] hover:border-[#101820] transition-colors"
            >
              Seller Demo
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => quickLogin('buyer@autohub.in', 'Buyer@123')}
              className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FA] py-2 px-2 text-xs font-semibold text-[#101820] hover:border-[#101820] transition-colors"
            >
              Buyer Demo
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => quickLogin('admin@autohub.in', 'Admin@123')}
              className="rounded-xl border border-[#2563EB]/30 bg-[#2563EB]/5 py-2 px-2 text-xs font-bold text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors"
            >
              Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

