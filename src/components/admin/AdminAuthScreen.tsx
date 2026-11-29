import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { EASE_OUT_EXPO } from '../MotionPrimitives';
import { SeoHead } from '../SeoHead';
import type { AdminActor } from './adminTypes';

interface AdminAuthScreenProps {
  authChecking: boolean;
  needsSetup: boolean;
  envManaged: boolean;
  onAuthenticated: (token: string, actor: AdminActor | null) => void;
}

export function AdminAuthScreen({
  authChecking,
  needsSetup,
  envManaged,
  onAuthenticated,
}: AdminAuthScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [requiresMfa, setRequiresMfa] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: email.trim() || undefined,
          password,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        actor?: AdminActor;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setErrorMsg(data.error || 'Could not complete initial Super Admin setup.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onAuthenticated(data.token, data.actor ?? null);
    } catch {
      setErrorMsg('Network error contacting authentication service.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!password) {
      setErrorMsg('Please enter your administrator password.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim() || undefined,
          password,
          totpCode: requiresMfa ? totpCode.trim() : undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        actor?: AdminActor;
        requiresMfa?: boolean;
        error?: string;
      };
      if (data.requiresMfa && !data.token) {
        setRequiresMfa(true);
        setErrorMsg(data.error || 'Enter the 6-digit code from your authenticator app.');
        return;
      }
      if (!res.ok || !data.ok || !data.token) {
        setErrorMsg(data.error || 'Invalid credentials.');
        return;
      }
      setPassword('');
      setTotpCode('');
      setRequiresMfa(false);
      onAuthenticated(data.token, data.actor ?? null);
    } catch {
      setErrorMsg('Network error signing into admin console.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Super Admin Console – Daily Life Helper"
        description="Authorized platform administration gateway for Daily Life Helper."
        path="/admin"
        noIndex
      />

      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-black text-[#FFFFFF]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
          className="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 space-y-6"
        >
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 rounded-xl bg-zinc-950 border border-[#22C55E]/40 text-[#22C55E] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#22C55E]">
              {authChecking
                ? 'Checking Admin Access...'
                : needsSetup
                  ? 'Claim Super Admin Access'
                  : requiresMfa
                    ? 'Two-Factor Verification'
                    : 'Super Admin Sign In'}
            </h1>
            <p className="text-xs text-[#FFFFFF] leading-relaxed">
              {needsSetup
                ? 'Create the primary Super Admin account to manage content, news, markets, staff permissions, SEO, AI, and backups.'
                : envManaged
                  ? 'Protected by server ADMIN_PASSCODE or staff account credentials.'
                  : 'Authorized website administrators and staff only. Sessions stay in memory for security.'}
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/50 bg-zinc-950 px-3.5 py-2.5 text-xs font-medium text-[#EF4444]"
            >
              {errorMsg}
            </div>
          )}

          {!authChecking && needsSetup && (
            <form onSubmit={handleSetup} className="space-y-3.5">
              <div>
                <label htmlFor="setup-name" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Administrator Name
                </label>
                <input
                  id="setup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zain Ali (Owner)"
                  className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <div>
                <label htmlFor="setup-email" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Super Admin Email
                </label>
                <input
                  id="setup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="zainali786abbas@gmail.com"
                  className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <div>
                <label htmlFor="setup-pass" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Password (min. 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="setup-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Choose a strong password"
                    className="w-full pl-3.5 pr-10 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#22C55E]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="setup-confirm" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Confirm Password
                </label>
                <input
                  id="setup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors"
              >
                <KeyRound className="w-4 h-4" />
                <span>{submitting ? 'Claiming Super Admin...' : 'Set Password & Open Dashboard'}</span>
              </button>
            </form>
          )}

          {!authChecking && !needsSetup && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Staff / Admin Email <span className="font-normal text-[#FFFFFF]/80">(optional for owner)</span>
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@yourdomain.com"
                  className="w-full px-3.5 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-semibold text-[#FFFFFF] mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    autoFocus={!requiresMfa}
                    className="w-full pl-3.5 pr-10 py-2 text-sm rounded-lg bg-zinc-950 border border-zinc-700 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#FFFFFF] hover:text-[#22C55E]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {requiresMfa && (
                <div>
                  <label htmlFor="login-totp" className="block text-xs font-semibold text-[#22C55E] mb-1">
                    6-Digit Authenticator Code (2FA)
                  </label>
                  <input
                    id="login-totp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoFocus
                    className="w-full px-3.5 py-2 text-sm font-mono tracking-widest rounded-lg bg-zinc-950 border border-[#22C55E]/60 text-[#FFFFFF] placeholder:text-[#FFFFFF]/65 focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] bg-[#15803D] hover:bg-[#166534] disabled:opacity-60 rounded-lg transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>{submitting ? 'Verifying...' : requiresMfa ? 'Verify 2FA & Sign In' : 'Sign In'}</span>
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-zinc-800 text-center">
            <Link to="/" className="text-xs font-semibold text-[#3B82F6] hover:text-[#22C55E] hover:underline">
              &larr; Return to Public Website
            </Link>
          </div>
        </motion.div>
      </div>
    </>
  );
}
