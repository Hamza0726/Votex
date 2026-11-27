import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useVotexWeb } from '../services/VotexWebContext';
import { WebRole } from '../types';
import { VotexLogo } from '../components/ui';

export const LoginPage: React.FC = () => {
  const { login } = useVotexWeb();
  const navigate = useNavigate();

  const [role, setRole] = useState<WebRole>('admin');
  const [email, setEmail] = useState('e.mercer@votex.civic');
  const [password, setPassword] = useState('••••••••••••');
  const [step, setStep] = useState<'credentials' | 'twofactor' | 'forgot'>('credentials');
  const [otp, setOtp] = useState('482910');
  const [forgotSent, setForgotSent] = useState(false);

  const handleRoleSelect = (nextRole: WebRole) => {
    setRole(nextRole);
    setEmail(
      nextRole === 'admin' ? 'e.mercer@votex.civic' : 'observer@civicwatch.org'
    );
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('twofactor');
  };

  const handleTwoFactorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, role);
    navigate(role === 'admin' ? '/admin' : '/observer');
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-[#F8FAFC]">
      {/* Left Brand / Security Context Panel */}
      <div className="flex flex-col justify-between bg-[#102A43] p-8 text-white lg:w-[44%] lg:p-12">
        <div>
          <VotexLogo light />
          <div className="mt-10 max-w-md space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role-Separated Governance Console
            </span>
            <h1 className="text-3xl font-bold tracking-tight">
              Privacy-Preserving Electronic Election Oversight
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              One Person. One Vote. Zero Compromise on Privacy. Access either the
              Election Administration Dashboard or the Read-Only Independent Observer
              Portal.
            </p>
          </div>

          <div className="mt-10 space-y-3 max-w-md">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Lock className="h-4 w-4 text-blue-300" />
                Zero Individual Ballot Exposure
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Neither administrators nor observers can view individual voter ballot
                choices or access private voter credentials.
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                Simulated Prototype Environment
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Frontend UI/UX demonstration using local mock data. Authentication and
                2FA prompts below are simulated.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-white/10 pt-5 text-xs text-slate-400">
          VOTEX Web Console v0.1 (Frontend Prototype) • TLS 1.3 Session Placeholder
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#172B4D]">
                {step === 'credentials'
                  ? 'Console Sign In'
                  : step === 'twofactor'
                  ? 'Two-Factor Verification'
                  : 'Reset Console Password'}
              </h2>
              <p className="mt-1 text-xs text-[#64748B]">
                {step === 'credentials'
                  ? 'Select your portal role and enter your authorized credentials.'
                  : step === 'twofactor'
                  ? 'Enter the 6-digit verification code from your hardware/authenticator app (mock).'
                  : 'Request a simulated administrative recovery link.'}
              </p>
            </div>

            {step === 'credentials' && (
              <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Portal Role
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('admin')}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                        role === 'admin'
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 bg-white text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Administrator
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRoleSelect('observer')}
                      className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition ${
                        role === 'observer'
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 bg-white text-[#64748B] hover:bg-slate-50'
                      }`}
                    >
                      <Eye className="h-4 w-4" />
                      Observer (Read-Only)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#172B4D]">
                    Email Address
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#172B4D] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-[#172B4D]">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotSent(false);
                        setStep('forgot');
                      }}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative mt-1.5">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#172B4D] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#102A43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E3A5F]"
                >
                  Continue to 2FA Verification
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {step === 'twofactor' && (
              <form onSubmit={handleTwoFactorSubmit} className="space-y-4">
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-[#102A43]">
                  <div className="flex items-center gap-2 font-semibold">
                    <Smartphone className="h-4 w-4 text-[#2563EB]" />
                    Simulated 2FA Challenge
                  </div>
                  <p className="mt-1 text-[#64748B]">
                    Demo code pre-filled for <span className="font-medium text-[#172B4D]">{email}</span>.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#172B4D]">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-center font-mono text-lg font-semibold tracking-[0.4em] text-[#172B4D] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep('credentials')}
                    className="w-1/3 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex w-2/3 items-center justify-center gap-2 rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Verify &amp; Enter Console
                  </button>
                </div>
              </form>
            )}

            {step === 'forgot' && (
              <div className="space-y-4">
                {!forgotSent ? (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#172B4D]">
                        Registered Console Email
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#172B4D]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setForgotSent(true)}
                      className="w-full rounded-lg bg-[#102A43] py-2.5 text-sm font-semibold text-white hover:bg-[#1E3A5F]"
                    >
                      Send Recovery Instructions (Demo)
                    </button>
                  </>
                ) : (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-xs text-[#16A34A]">
                    Simulated recovery notice prepared for <strong>{email}</strong>. No
                    external email was transmitted in this UI-only prototype.
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setStep('credentials')}
                  className="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-[#172B4D] hover:bg-slate-50"
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>

          {/* Session Info Box */}
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-[#64748B]">
            <div className="flex items-center justify-between font-medium text-[#172B4D]">
              <span>Session Security Policy</span>
              <span className="font-mono text-[11px] text-[#16A34A]">READY (DEMO)</span>
            </div>
            <p className="mt-1">
              Inactivity timeout: 15 min • Device binding: Browser fingerprint placeholder •
              Role isolation enforced per route.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
