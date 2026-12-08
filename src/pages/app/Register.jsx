import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield, Mail, Lock, Eye, EyeOff, AlertCircle, UserCircle, Check, X, UserPlus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { registerUser } from '../../lib/api';

// ── Password strength calculator ─────────────────────────────────────────────
function computePasswordStrength(password) {
  const rules = [
    { id: 'length',    label: 'At least 8 characters',          test: (p) => p.length >= 8 },
    { id: 'uppercase', label: 'One uppercase letter (A-Z)',      test: (p) => /[A-Z]/.test(p) },
    { id: 'lowercase', label: 'One lowercase letter (a-z)',      test: (p) => /[a-z]/.test(p) },
    { id: 'number',    label: 'One number (0-9)',                test: (p) => /[0-9]/.test(p) },
    { id: 'special',   label: 'One special character (!@#$...)', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
  ];
  const passed = rules.filter((r) => r.test(password));
  const score = passed.length; // 0-5
  const label  = score <= 1 ? 'Weak' : score <= 2 ? 'Fair' : score <= 3 ? 'Good' : score === 4 ? 'Strong' : 'Very Strong';
  const color  = score <= 1 ? 'bg-red-500' : score <= 2 ? 'bg-orange-400' : score <= 3 ? 'bg-yellow-400' : score === 4 ? 'bg-green-400' : 'bg-electric-cyan';
  const textColor = score <= 1 ? 'text-red-400' : score <= 2 ? 'text-orange-400' : score <= 3 ? 'text-yellow-400' : score === 4 ? 'text-green-400' : 'text-electric-cyan';
  return { rules, passed: passed.map((r) => r.id), score, label, color, textColor };
}

export default function Register() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [form, setForm] = useState({
    email: '',
    username: '',
    password: '',
    confirm_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const strength = useMemo(() => computePasswordStrength(form.password), [form.password]);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (globalError) setGlobalError('');
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Enter a valid email address.';
    }
    if (!form.username.trim()) {
      newErrors.username = 'Username is required.';
    } else if (form.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters.';
    } else if (form.username.length > 30) {
      newErrors.username = 'Username must not exceed 30 characters.';
    } else if (!/^[a-zA-Z0-9_]+$/.test(form.username)) {
      newErrors.username = 'Only letters, numbers, and underscores allowed.';
    }
    if (!form.password) {
      newErrors.password = 'Password is required.';
    } else if (strength.score < 5) {
      newErrors.password = 'Password does not meet all requirements.';
    }
    if (!form.confirm_password) {
      newErrors.confirm_password = 'Please confirm your password.';
    } else if (form.password !== form.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match.';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setGlobalError('');

    try {
      await registerUser({
        email: form.email,
        username: form.username,
        password: form.password,
        confirm_password: form.confirm_password,
      });
      navigate('/app/login', { state: { registered: true }, replace: true });
    } catch (err) {
      setGlobalError(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full pl-11 pr-4 py-3.5 rounded-xl bg-deep-navy/60 border text-soft-white placeholder-muted-gray/50 text-sm font-mono transition-all duration-200 outline-none
    focus:ring-2 focus:ring-electric-cyan/50 focus:border-electric-cyan/60
    ${errors[field] ? 'border-red-500/60 bg-red-500/5' : 'border-white/10 hover:border-white/20'}`;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-accent/20 to-electric-cyan/20 border border-violet-accent/40 mb-5 shadow-[0_0_30px_rgba(139,61,255,0.25)]">
            <Shield className="w-8 h-8 text-violet-accent" />
          </div>
          <h1 className="text-3xl font-bold text-soft-white font-mono tracking-tight mb-2">
            Create Account
          </h1>
          <p className="text-muted-gray text-sm">
            Secure your files with zero-knowledge encryption
          </p>
        </div>

        {/* Error Banner */}
        {globalError && (
          <div className="mb-5 flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-midnight-blue/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-[0_8px_40px_rgba(0,0,0,0.4)]"
        >
          {/* Email */}
          <div className="mb-5">
            <label htmlFor="reg-email" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={inputClass('email')}
              />
            </div>
            {errors.email && (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" /> {errors.email}
              </p>
            )}
          </div>

          {/* Username */}
          <div className="mb-5">
            <label htmlFor="reg-username" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
              Username
            </label>
            <div className="relative">
              <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
              <input
                id="reg-username"
                type="text"
                name="username"
                autoComplete="username"
                value={form.username}
                onChange={handleChange}
                placeholder="your_username"
                maxLength={30}
                className={inputClass('username')}
              />
            </div>
            {errors.username ? (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" /> {errors.username}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-muted-gray/60">Letters, numbers, underscores · 3-30 chars</p>
            )}
          </div>

          {/* Password */}
          <div className="mb-5">
            <label htmlFor="reg-password" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
              Account Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                onFocus={() => setPasswordFocused(true)}
                placeholder="••••••••"
                className={`${inputClass('password')} pr-12`}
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

            {/* Password Strength Meter */}
            {(passwordFocused || form.password) && (
              <div className="mt-3 animate-in fade-in duration-200">
                {/* Strength bar */}
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex-1 flex gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                          i <= strength.score ? strength.color : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-xs font-semibold font-mono ${strength.textColor} min-w-[72px] text-right`}>
                    {form.password ? strength.label : ''}
                  </span>
                </div>

                {/* Rule checklist */}
                <div className="grid grid-cols-1 gap-1">
                  {strength.rules.map((rule) => {
                    const ok = strength.passed.includes(rule.id);
                    return (
                      <div key={rule.id} className={`flex items-center gap-2 text-xs transition-colors ${ok ? 'text-green-400' : 'text-muted-gray/60'}`}>
                        {ok ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
                        {rule.label}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {errors.password && !passwordFocused && (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" /> {errors.password}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="mb-7">
            <label htmlFor="reg-confirm" className="block text-xs font-semibold text-muted-gray uppercase tracking-widest mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-gray pointer-events-none" />
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                name="confirm_password"
                autoComplete="new-password"
                value={form.confirm_password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`${inputClass('confirm_password')} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-gray hover:text-electric-cyan transition-colors"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Live match indicator */}
            {form.confirm_password && form.password && (
              <p className={`mt-2 text-xs flex items-center gap-1.5 ${form.password === form.confirm_password ? 'text-green-400' : 'text-red-400'}`}>
                {form.password === form.confirm_password ? (
                  <><Check className="w-3 h-3" /> Passwords match</>
                ) : (
                  <><X className="w-3 h-3" /> Passwords do not match</>
                )}
              </p>
            )}
            {errors.confirm_password && !form.confirm_password && (
              <p className="mt-2 text-xs text-red-400 flex items-center gap-1.5">
                <AlertCircle className="w-3 h-3" /> {errors.confirm_password}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            id="register-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-deep-navy bg-gradient-to-r from-violet-accent to-electric-cyan
              shadow-[0_0_20px_rgba(139,61,255,0.4)] hover:shadow-[0_0_30px_rgba(139,61,255,0.6)]
              hover:scale-[1.02] active:scale-[0.98] transition-all duration-200
              disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none
              flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                Create Secure Account
              </>
            )}
          </button>

          <p className="text-center text-xs text-muted-gray/60 mt-4">
            By registering you agree that your account password is separate from your file encryption passwords.
          </p>
        </form>

        {/* Login Link */}
        <p className="text-center text-sm text-muted-gray mt-6">
          Already have an account?{' '}
          <Link
            to="/app/login"
            className="text-electric-cyan hover:text-neon-blue font-semibold transition-colors underline-offset-4 hover:underline"
          >
            Sign in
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
