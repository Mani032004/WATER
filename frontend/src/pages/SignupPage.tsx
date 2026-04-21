import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle, ArrowRight, Droplets, Check, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import AuthLeftPanel from '@/components/AuthLeftPanel';

/* ── animated hex grid background ─────────────────────────────────────────── */
function HexBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{
            width: 6 + (i % 4) * 4,
            height: 6 + (i % 4) * 4,
            left: `${(i * 17 + 5) % 90}%`,
            top: `${(i * 23 + 10) % 90}%`,
            background: `rgba(0,${150 + (i % 5) * 20},255,0.12)`,
            filter: 'blur(1px)',
          }}
          animate={{ y: [0, -20, 0], opacity: [0.1, 0.25, 0.1] }}
          transition={{ duration: 4 + (i % 3) * 2, repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
        />
      ))}
      {/* large blurred orbs */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, hsl(195 100% 50%), transparent)' }} />
      <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-8 blur-3xl"
        style={{ background: 'radial-gradient(circle, hsl(210 100% 60%), transparent)' }} />
    </div>
  );
}

/* ── floating label input ──────────────────────────────────────────────────── */
function FloatInput({ id, label, type, value, onChange, autoComplete, error }: {
  id: string; label: string; type: string; value: string;
  onChange: (v: string) => void; autoComplete?: string; error?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isPassword = type === 'password';
  const active = focused || value.length > 0;
  const hasError = !!error;

  return (
    <div>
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
            borderColor: hasError ? 'rgba(239,68,68,0.6)' : focused ? 'hsl(195 100% 50%)' : 'rgba(255,255,255,0.12)',
            boxShadow: hasError ? '0 0 15px rgba(239,68,68,0.15)' : focused ? '0 0 20px rgba(0,200,255,0.2)' : 'none',
          }}
        />
        <label htmlFor={id}
          className="absolute left-4 transition-all duration-200 pointer-events-none select-none"
          style={{
            top: active ? '8px' : '50%',
            transform: active ? 'none' : 'translateY(-50%)',
            fontSize: active ? '11px' : '14px',
            color: hasError ? 'rgba(239,68,68,0.8)' : focused ? 'hsl(195 100% 60%)' : 'rgba(255,255,255,0.4)',
            fontWeight: active ? 600 : 400,
            letterSpacing: active ? '0.05em' : '0',
          }}>
          {label}
        </label>
        {isPassword && (
          <button type="button" onClick={() => setShowPw(p => !p)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors">
            {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      <AnimatePresence>
        {hasError && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="text-xs mt-1.5 ml-1" style={{ color: '#f87171' }}>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── password strength meter ───────────────────────────────────────────────── */
function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [
    { label: 'At least 6 characters', ok: password.length >= 6 },
    { label: 'Contains a number', ok: /\d/.test(password) },
    { label: 'Contains a letter', ok: /[a-zA-Z]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['#ef4444', '#f97316', '#22c55e'];
  const labels = ['Weak', 'Fair', 'Strong'];

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-2">
      {/* bar */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div key={i} className="flex-1 h-1 rounded-full transition-all duration-500"
            style={{ background: i < score ? colors[score - 1] : 'rgba(255,255,255,0.1)' }} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {checks.map(c => (
            <div key={c.label} className="flex items-center gap-1 text-xs"
              style={{ color: c.ok ? '#4ade80' : 'rgba(255,255,255,0.35)' }}>
              {c.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
              <span className="hidden sm:inline">{c.label}</span>
            </div>
          ))}
        </div>
        {score > 0 && <span className="text-xs font-semibold" style={{ color: colors[score - 1] }}>{labels[score - 1]}</span>}
      </div>
    </motion.div>
  );
}

/* ── step indicator ────────────────────────────────────────────────────────── */
function StepDots({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {[1, 2].map(s => (
        <React.Fragment key={s}>
          <div className="flex items-center gap-2">
            <motion.div animate={{ scale: step === s ? 1.2 : 1 }}
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
              style={{
                background: step >= s ? 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))' : 'rgba(255,255,255,0.08)',
                color: step >= s ? 'white' : 'rgba(255,255,255,0.3)',
                boxShadow: step === s ? '0 0 15px rgba(0,180,255,0.4)' : 'none',
              }}>
              {step > s ? <Check className="h-3.5 w-3.5" /> : s}
            </motion.div>
            <span className="text-xs hidden sm:block" style={{ color: step >= s ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.25)' }}>
              {s === 1 ? 'Your Info' : 'Security'}
            </span>
          </div>
          {s < 2 && <div className="flex-1 h-px max-w-[40px]" style={{ background: step > s ? 'hsl(195 100% 50%)' : 'rgba(255,255,255,0.1)' }} />}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ── main page ─────────────────────────────────────────────────────────────── */
export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const goStep2 = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!email.trim()) errs.email = 'Email is required';
    else if (!emailValid) errs.email = 'Enter a valid email address';
    setFieldErrors(errs);
    if (Object.keys(errs).length === 0) setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (password.length < 6) errs.password = 'Password must be at least 6 characters';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setLoading(true);
    setError('');
    const result = await signup(name.trim(), email.trim(), password);
    setLoading(false);
    if (result.success) navigate('/home');
    else setError(result.error || 'Signup failed. Please try again.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{ background: 'hsl(220 25% 6%)' }}>
      <HexBackground />

      <div className="w-full max-w-5xl relative z-10 flex gap-8 items-center">

        <AuthLeftPanel mode="signup" />

        {/* ── RIGHT: form ── */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}
          className="w-full lg:w-1/2 flex-shrink-0">
          {/* mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 55%))' }}>
              <Droplets className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              AquaPure<span style={{ color: 'hsl(195 100% 60%)' }}>AI</span>
            </span>
          </div>

          <div className="rounded-3xl p-8"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(24px)' }}>

            <StepDots step={step} />

            <div className="mb-7">
              <h2 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                {step === 1 ? 'Create your account' : 'Secure your account'}
              </h2>
              <p className="text-white/45 text-sm mt-1">
                {step === 1 ? 'Step 1 of 2 — Tell us about yourself' : 'Step 2 of 2 — Set a strong password'}
              </p>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-2.5 p-3.5 rounded-xl mb-5 text-sm"
                  style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
                  <AlertCircle className="h-4 w-4 shrink-0" />{error}
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="space-y-5">
                  <FloatInput id="name" label="Full name" type="text" value={name} onChange={setName} error={fieldErrors.name} />
                  <FloatInput id="email" label="Email address" type="email" value={email} onChange={setEmail} autoComplete="email" error={fieldErrors.email} />
                  <motion.button type="button" onClick={goStep2}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2.5 mt-2"
                    style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))', boxShadow: '0 0 30px rgba(0,180,255,0.3)' }}>
                    Continue <ArrowRight className="h-5 w-5" />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.form key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <FloatInput id="password" label="Create password" type="password" value={password} onChange={setPassword} autoComplete="new-password" error={fieldErrors.password} />
                    <PasswordStrength password={password} />
                  </div>
                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: loading ? 1 : 0.98 }}
                    className="w-full py-3.5 rounded-xl font-semibold text-white flex items-center justify-center gap-2.5 disabled:opacity-60"
                    style={{ background: loading ? 'rgba(0,180,255,0.4)' : 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))', boxShadow: loading ? 'none' : '0 0 30px rgba(0,180,255,0.35)' }}>
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                    {loading ? 'Creating account...' : 'Create Account'}
                  </motion.button>
                  <button type="button" onClick={() => setStep(1)}
                    className="w-full py-2 text-sm text-white/40 hover:text-white/70 transition-colors">
                    ← Back to previous step
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
              <span className="text-xs text-white/25 uppercase tracking-widest">or</span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
            </div>

            <p className="text-center text-sm text-white/40">
              Already have an account?{' '}
              <Link to="/" className="font-semibold hover:underline transition-colors"
                style={{ color: 'hsl(195 100% 60%)' }}>
                Sign in
              </Link>
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 mt-6 text-white/20 text-xs">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            Your data is encrypted and secure
          </div>
        </motion.div>
      </div>
    </div>
  );
}
