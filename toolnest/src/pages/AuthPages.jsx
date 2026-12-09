import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

function AuthCardShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 bg-[#F8F8FC] dark:bg-[#0B0D14]">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#131624] border border-gray-200 dark:border-[#262B40] shadow-xl shadow-indigo-950/5 p-7 sm:p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <span className="w-9 h-9 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center font-display font-extrabold text-lg shadow-md shadow-indigo-500/25">
              T
            </span>
            <span className="font-display font-extrabold text-xl text-gray-900 dark:text-white">ToolNest</span>
          </Link>
          <h1 className="font-display font-extrabold text-2xl text-gray-900 dark:text-white">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="mt-6 pt-5 border-t border-gray-100 dark:border-[#262B40] text-center text-xs text-gray-500">{footer}</div>}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { loginUser } = useApp();
  const navigate = useNavigate();
  const [simState, setSimState] = useState('normal');
  const [email, setEmail] = useState('alex.morgan@example.com');
  const [password, setPassword] = useState('ToolNest#2025');
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (simState === 'invalid' || simState === 'ratelimit') return;
    loginUser({ name: 'Alex Morgan', email });
    navigate('/dashboard');
  };

  return (
    <AuthCardShell
      title="Welcome back"
      subtitle="Sign in to sync your favorites & local workspace preferences"
      footer={
        <span>
          New to ToolNest?{' '}
          <Link to="/signup" className="font-bold text-[#4F46E5] hover:underline">
            Create free account
          </Link>
        </span>
      }
    >
      {/* Interactive State Simulator matching PDF Page 43 */}
      <div className="mb-5 p-1.5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] flex flex-wrap gap-1">
        {[
          { id: 'normal', label: 'Normal' },
          { id: 'invalid', label: 'Invalid Auth' },
          { id: 'ratelimit', label: 'Rate Limit' },
          { id: 'loading', label: 'Loading State' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSimState(s.id)}
            className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
              simState === s.id ? 'bg-white dark:bg-[#131624] text-[#4F46E5] shadow-sm' : 'text-gray-500'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {simState === 'invalid' && (
        <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Invalid email or password combination. Please double-check your credentials.</span>
        </div>
      )}

      {simState === 'ratelimit' && (
        <div className="mb-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Too many sign-in attempts. Please wait 30 seconds before trying again.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm focus:outline-none focus:border-[#4F46E5]"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">Password</label>
            <Link to="/forgot-password" className="text-xs font-semibold text-[#4F46E5] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type={showPwd ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm focus:outline-none focus:border-[#4F46E5]"
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={simState === 'loading'}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <span>{simState === 'loading' ? 'Signing in locally...' : 'Sign In to ToolNest'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-gray-400">
        <div className="flex-1 h-px bg-gray-200 dark:bg-[#262B40]" />
        <span>Instant Local Demo</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-[#262B40]" />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {['Google Account', 'GitHub Profile'].map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => {
              loginUser({ name: 'Alex Morgan', email: 'alex.morgan@example.com' });
              navigate('/dashboard');
            }}
            className="py-2.5 px-3 rounded-xl border border-gray-200 dark:border-[#262B40] text-xs font-semibold hover:border-[#4F46E5] transition-colors cursor-pointer"
          >
            {provider}
          </button>
        ))}
      </div>
    </AuthCardShell>
  );
}

export function SignupPage() {
  const { loginUser } = useApp();
  const navigate = useNavigate();
  const [simState, setSimState] = useState('default');
  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex.morgan@example.com');
  const [password, setPassword] = useState('ToolNestPro#25');

  const strength = password.length >= 12 ? 4 : password.length >= 8 ? 3 : password.length >= 5 ? 2 : 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (simState === 'exists' || simState === 'validation') return;
    loginUser({ name, email });
    navigate('/verify-email');
  };

  return (
    <AuthCardShell
      title="Create your workspace"
      subtitle="Free unlimited access to 100+ client-side tools"
      footer={
        <span>
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#4F46E5] hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <div className="mb-5 p-1.5 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] border border-gray-200 dark:border-[#262B40] flex flex-wrap gap-1">
        {[
          { id: 'default', label: 'Default' },
          { id: 'exists', label: 'Email Exists' },
          { id: 'validation', label: 'Validation' },
          { id: 'submitting', label: 'Submitting' },
        ].map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSimState(s.id)}
            className={`flex-1 py-1 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
              simState === s.id ? 'bg-white dark:bg-[#131624] text-[#4F46E5] shadow-sm' : 'text-gray-500'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {simState === 'exists' && (
        <div className="mb-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 p-3 text-xs text-amber-800 dark:text-amber-300">
          An account with {email} already exists locally. Try signing in instead.
        </div>
      )}

      {simState === 'validation' && (
        <div className="mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 p-3 text-xs text-rose-700 dark:text-rose-300">
          Password must include at least 8 characters and one numeric or symbol character.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Work Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm"
          />
          <div className="grid grid-cols-4 gap-1.5 mt-2">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className={`h-1.5 rounded-full ${n <= strength ? (strength >= 3 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-gray-200 dark:bg-[#262B40]'}`} />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={simState === 'submitting'}
          className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {simState === 'submitting' ? 'Creating Workspace...' : 'Create Free Account'}
        </button>
      </form>
    </AuthCardShell>
  );
}

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('alex.morgan@example.com');

  return (
    <AuthCardShell
      title="Reset your password"
      subtitle="Enter your email to preview the instant recovery flow"
      footer={
        <Link to="/login" className="font-bold text-[#4F46E5] hover:underline">
          Back to Sign In
        </Link>
      }
    >
      <div className="mb-5 p-1 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] flex gap-1">
        <button type="button" onClick={() => setSent(false)} className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${!sent ? 'bg-white dark:bg-[#131624] text-[#4F46E5]' : 'text-gray-500'}`}>
          Reset Form
        </button>
        <button type="button" onClick={() => setSent(true)} className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${sent ? 'bg-white dark:bg-[#131624] text-[#4F46E5]' : 'text-gray-500'}`}>
          Email Sent State
        </button>
      </div>

      {!sent ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Account Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          </div>
          <button type="submit" className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer">
            Send Recovery Instructions
          </button>
        </form>
      ) : (
        <div className="text-center space-y-4 py-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Recovery instructions prepared for <strong>{email}</strong>.
          </p>
          <Link to="/reset-password" className="inline-flex items-center gap-1.5 tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
            <KeyRound className="w-4 h-4" /> Continue to Reset Password
          </Link>
        </div>
      )}
    </AuthCardShell>
  );
}

export function ResetPasswordPage() {
  const [step, setStep] = useState('create');
  const [pwd, setPwd] = useState('');

  return (
    <AuthCardShell
      title="Set a new password"
      subtitle="Client-side credential update simulation"
      footer={
        <Link to="/login" className="font-bold text-[#4F46E5] hover:underline">
          Return to Sign In
        </Link>
      }
    >
      <div className="mb-5 p-1 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] flex gap-1">
        {[
          { id: 'create', label: '1. Create Password' },
          { id: 'success', label: '2. Success' },
          { id: 'expired', label: '3. Expired' },
        ].map((s) => (
          <button key={s.id} type="button" onClick={() => setStep(s.id)} className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${step === s.id ? 'bg-white dark:bg-[#131624] text-[#4F46E5]' : 'text-gray-500'}`}>
            {s.label}
          </button>
        ))}
      </div>

      {step === 'create' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setStep('success');
          }}
          className="space-y-4"
        >
          <input type="password" required placeholder="New password (min 8 chars)" value={pwd} onChange={(e) => setPwd(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          <input type="password" required placeholder="Confirm new password" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] text-sm" />
          <button type="submit" className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer">
            Update Password
          </button>
        </form>
      )}

      {step === 'success' && (
        <div className="text-center py-4 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <div className="font-bold text-base">Password Updated</div>
          <Link to="/login" className="inline-block tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
            Sign in with new password
          </Link>
        </div>
      )}

      {step === 'expired' && (
        <div className="text-center py-4 space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <div className="font-bold text-base">Recovery Token Expired</div>
          <Link to="/forgot-password" className="inline-block tn-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold">
            Request Fresh Link
          </Link>
        </div>
      )}
    </AuthCardShell>
  );
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [state, setState] = useState('entry');
  const [digits, setDigits] = useState(['4', '8', '2', '9', '1', '0']);

  return (
    <AuthCardShell
      title="Verify your email"
      subtitle="Enter the 6-digit verification code"
      footer={
        <Link to="/dashboard" className="font-bold text-[#4F46E5] hover:underline">
          Skip directly to Dashboard
        </Link>
      }
    >
      <div className="mb-5 p-1 rounded-xl bg-[#F8F8FC] dark:bg-[#1A1E30] flex gap-1">
        {[
          { id: 'entry', label: 'Standard Entry' },
          { id: 'invalid', label: 'Invalid Code' },
          { id: 'verified', label: 'Verified Success' },
        ].map((s) => (
          <button key={s.id} type="button" onClick={() => setState(s.id)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${state === s.id ? 'bg-white dark:bg-[#131624] text-[#4F46E5]' : 'text-gray-500'}`}>
            {s.label}
          </button>
        ))}
      </div>

      {state !== 'verified' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-6 gap-2">
            {digits.map((d, i) => (
              <input
                key={i}
                maxLength={1}
                value={d}
                onChange={(e) => setDigits((p) => p.map((x, idx) => (idx === i ? e.target.value : x)))}
                className="h-12 text-center font-mono font-extrabold text-lg rounded-xl border border-gray-200 dark:border-[#262B40] bg-[#F8F8FC] dark:bg-[#0B0D14] focus:border-[#4F46E5] focus:outline-none"
              />
            ))}
          </div>
          {state === 'invalid' && <div className="text-xs text-rose-500 text-center">Verification code did not match. Try again.</div>}
          <button type="button" onClick={() => setState('verified')} className="w-full tn-btn-primary py-3 rounded-xl text-sm font-semibold cursor-pointer">
            Verify & Activate Account
          </button>
        </div>
      ) : (
        <div className="text-center py-4 space-y-4">
          <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto" />
          <div className="font-display font-bold text-lg">Email Verified!</div>
          <button type="button" onClick={() => navigate('/dashboard')} className="tn-btn-primary px-6 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Sparkles className="w-4 h-4" /> Open Dashboard
          </button>
        </div>
      )}
    </AuthCardShell>
  );
}
