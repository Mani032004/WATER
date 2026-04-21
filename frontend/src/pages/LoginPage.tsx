import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight, Droplets } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import AuthLeftPanel from '@/components/AuthLeftPanel';

/* ── floating label input ──────────────────────────────────────────────────── */
function FloatInput({ id, label, type, value, onChange, autoComplete }: {
  id: string; label: string; type: string; value: string;
  onChange: (v: string) => void; autoComplete?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';
  const active = focused || value.length > 0;

  return (
    <div className="relative">
      <input
        id={id}
        type={isPassword ? (showPw ? 'text' : 'password') : type}
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoComplete={autoComplete}
        className="peer w-full px-4 pt-6 pb-2 rounded-xl border-2 bg-white/5 backdrop-blur-sm text-white outline-none transition-all duration-300 pr-12"
        style={{
          borderColor: focused ? 'hsl(195 100% 50%)' : 'rgba(255,255,255,0.15)',
          boxShadow: focused ? '0 0 20px rgba(0,200,255,0.2)' : 'none',
        }}
      />
      <label
        htmlFor={id}
        className="absolute left-4 transition-all duration-200 pointer-events-none select-none"
        style={{
          top: active ? '8px' : '50%',
          transform: active ? 'none' : 'translateY(-50%)',
          fontSize: active ? '11px' : '14px',
          color: focused ? 'hsl(195 100% 60%)' : 'rgba(255,255,255,0.45)',
          fontWeight: active ? 600 : 400,
          letterSpacing: active ? '0.05em' : '0',
        }}
      >
        {label}
      </label>
      {isPassword && (
        <button type="button" onClick={() => setShowPw(p => !p)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors">
          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      )}
    </div>
  );
}

/* ── main page ─────────────────────────────────────────────────────────────── */
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) navigate('/home');
    else setError(result.error || 'Invalid email or password.');
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(220 25% 6%)' }}>
      <AuthLeftPanel mode="login" />

      {/* ── RIGHT PANEL ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-16 relative">
        {/* subtle grid bg */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(0,200,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,255,1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          className="w-full max-w-md relative z-10">

          {/* mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 55%))' }}>
              <Droplets className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              AquaPure<span style={{ color: 'hsl(195 100% 60%)' }}>AI</span>
            </span>
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>Welcome back</h2>
            <p className="text-white/50">Sign in to your account to continue</p>
          </div>

          {/* card */}
          <div className="rounded-2xl p-8"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)' }}>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-2.5 p-3.5 rounded-xl mb-6 text-sm"
                  style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
                  <AlertCircle className="h-4 w-4 shrink-0" />{error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              <FloatInput id="email" label="Email address" type="email" value={email} onChange={setEmail} autoComplete="email" />
              <FloatInput id="password" label="Password" type="password" value={password} onChange={setPassword} autoComplete="current-password" />

              <motion.button type="submit" disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: loading ? 1 : 0.98 }}
                className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2.5 transition-all duration-300 disabled:opacity-60 mt-2"
                style={{ background: loading ? 'rgba(0,180,255,0.4)' : 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))', boxShadow: loading ? 'none' : '0 0 30px rgba(0,180,255,0.35)' }}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                {loading ? 'Signing in...' : 'Sign In'}
              </motion.button>
            </form>

            {/* divider */}
            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
              <span className="text-xs text-white/30 uppercase tracking-widest">or</span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.08)' }} />
            </div>

            <p className="text-center text-sm text-white/40">
              Don't have an account?{' '}
              <Link to="/signup" className="font-semibold transition-colors hover:underline"
                style={{ color: 'hsl(195 100% 60%)' }}>
                Create one free
              </Link>
            </p>
          </div>

          {/* bottom badge */}
          <div className="flex items-center justify-center gap-2 mt-8 text-white/25 text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Secured with JWT authentication
          </div>
        </motion.div>
      </div>
    </div>
  );
}
