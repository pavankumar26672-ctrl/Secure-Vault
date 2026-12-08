import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Mail, Lock, Eye, EyeOff, AlertCircle, LogIn, CheckCircle, Smartphone, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, completeMfaLogin, isAuthenticated, isLoading: authLoading } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 2FA state
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaToken, setMfaToken] = useState('');
  const [totpCode, setTotpCode] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (location.state?.registered) {
      setSuccessMessage('Account created! Sign in to continue.');
    }
  }, [location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (globalError) setGlobalError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = 'Enter a valid email address.';
    if (!form.password) newErrors.password = 'Password is required.';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setGlobalError('');

    try {
      const res = await login(form.email, form.password);
      if (res?.mfa_required) {
        setMfaRequired(true);
        setMfaToken(res.mfa_token);
        setSuccessMessage('Step 1 authenticated! Enter your 6-digit authenticator code below.');
      } else {
        navigate('/app/dashboard', { replace: true });
      }
    } catch (err) {
      setGlobalError(err.message || 'Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (!totpCode || totpCode.trim().length !== 6) {
      setGlobalError('Please enter a 6-digit authenticator code.');
      return;
    }

    setIsSubmitting(true);
    setGlobalError('');

    try {
      await completeMfaLogin(mfaToken, totpCode.trim());
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setGlobalError(err.message || 'Invalid authenticator code. Check your app and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-cyan/20 to-violet-accent/20 border border-electric-cyan/40 mb-5 shadow-[0_0_30px_rgba(0,217,219,0.25)]">
            <Shield className="w-8 h-8 text-electric-cyan" />
          </div>
          <h1 className="text-3xl font-bold text-soft-white font-mono tracking-tight mb-2">
            {mfaRequired ? 'Two-Factor Verification' : 'Sign In'}
          </h1>
          <p className="text-muted-gray text-sm">
            {mfaRequired ? 'Enter the code from Google Authenticator / Authy' : 'Access your secure vault'}
          </p>
        </div>

        {/* Success Banner */}
        {successMessage && (
          <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-sm">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Error Banner */}
        {globalError && (
          <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {/* 2FA Form View */}
        {mfaRequired ? (
          <form
            onSubmit={handleMfaSubmit}
            className="bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/30 rounded-2xl p-8 space-y-6 shadow-[0_8px_40px_rgba(0,0,0,0.4)]"
          >
            <div className="p-4 rounded-xl bg-deep-navy/80 border border-white/5 space-y-2 text-center">
              <Smartphone className="w-8 h-8 text-electric-cyan mx-auto mb-1" />
              <div className="text-xs font-mono text-soft-white font-bold">Authenticator Code Required</div>
              <p className="text-[11px] text-muted-gray">Open your authenticator app on your device to view the 6-digit code.</p>
            </div>

            <div>
              <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2 text-center">
                Enter 6-Digit Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                className="w-full px-4 py-3.5 rounded-xl bg-deep-navy border border-white/20 text-soft-white font-mono text-xl tracking-widest text-center focus:outline-none focus:border-electric-cyan"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || totpCode.length !== 6}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-deep-navy bg-gradient-to-r from-electric-cyan to-neon-blue shadow-[0_0_20px_rgba(0,217,219,0.4)] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
              ) : (
                <KeyRound className="w-4 h-4" />
              )}
              <span>Verify Code &amp; Complete Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMfaRequired(false);
                setMfaToken('');
                setTotpCode('');
              }}
              className="w-full text-center text-xs font-mono text-muted-gray hover:text-soft-white"
            >
              ← Cancel &amp; Back to Login
            </button>
          </form>
        ) : (
          /* Standard Login Form */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-midnight-blue/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_8px_40px_rgba(0,0,0,0.4)]"
          >
            {/* Email */}
            <div className="mb-5">
              <label htmlFor="login-email" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`w-full pl-11 pr-4 py-3.5 rounded-xl bg-deep-navy/60 border text-soft-white placeholder-muted-gray/50 text-sm font-mono transition-all duration-200 outline-none
                    focus:ring-2 focus:ring-electric-cyan/50 focus:border-electric-cyan/60
                    ${errors.email ? 'border-red-500/60 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3" /> {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="mb-7">
              <label htmlFor="login-password" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
                Account Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={`w-full pl-11 pr-12 py-3.5 rounded-xl bg-deep-navy/60 border text-soft-white placeholder-muted-gray/50 text-sm font-mono transition-all duration-200 outline-none
                    focus:ring-2 focus:ring-electric-cyan/50 focus:border-electric-cyan/60
                    ${errors.password ? 'border-red-500/60 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-gray hover:text-electric-cyan transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3 h-3" /> {errors.password}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-deep-navy bg-gradient-to-r from-electric-cyan to-neon-blue
                shadow-[0_0_20px_rgba(0,217,219,0.4)] hover:shadow-[0_0_30px_rgba(0,217,219,0.6)]
                hover:scale-[1.02] active:scale-[0.98] transition-all duration-200
                disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none
                flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In to SecureVault
                </>
              )}
            </button>
          </form>
        )}

        {/* Register Link */}
        <p className="text-center text-sm text-muted-gray mt-6">
          Don&apos;t have an account?{' '}
          <Link
            to="/app/register"
            className="text-electric-cyan hover:text-neon-blue font-semibold transition-colors underline-offset-4 hover:underline"
          >
            Create one
          </Link>
        </p>

        <p className="text-center mt-3">
          <Link to="/" className="text-xs text-muted-gray/60 hover:text-muted-gray transition-colors">
            ← Back to homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
