import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Smartphone,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ShieldOff,
  Copy,
  Check,
  Info,
} from 'lucide-react';
import {
  getSecuritySettingsApi,
  setupMfaApi,
  enableMfaApi,
  disableMfaApi,
} from '../../lib/api';

export default function MfaSettings() {
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Setup state
  const [setupData, setSetupData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchSettings = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await getSecuritySettingsApi();
      setSettings(data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load security settings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleStartSetup = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const data = await setupMfaApi();
      setSetupData(data);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to initialize MFA setup.');
    }
  };

  const handleEnableMfa = async (e) => {
    e.preventDefault();
    if (!totpCode || totpCode.trim().length !== 6) {
      setErrorMsg('Please enter a valid 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await enableMfaApi(totpCode.trim());
      setSuccessMsg('Two-Factor Authentication (TOTP) is now ENABLED on your account!');
      setSetupData(null);
      setTotpCode('');
      fetchSettings();
    } catch (err) {
      setErrorMsg(err.message || 'Verification failed. Please check your 6-digit code.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleDisableMfa = async () => {
    if (!window.confirm('Are you sure you want to disable Two-Factor Authentication? Your account login will be less secure.')) {
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await disableMfaApi();
      setSuccessMsg('Two-Factor Authentication has been disabled.');
      setSetupData(null);
      fetchSettings();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to disable MFA.');
    }
  };

  const handleCopySecret = () => {
    if (setupData?.secret) {
      navigator.clipboard.writeText(setupData.secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-3">
          <Smartphone className="w-3.5 h-3.5" />
          <span>RFC 6238 TOTP SECURITY ENGINE</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
          Two-Factor Authentication (MFA)
        </h1>
        <p className="text-xs sm:text-sm text-muted-gray mt-1">
          Add an extra layer of defense to your account using Google Authenticator, Authy, or 1Password.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3 font-mono">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-3 font-mono">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Status Card */}
      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3">
          <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-muted-gray">Loading MFA configuration status...</p>
        </div>
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/50 border border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${
                settings?.mfa_enabled
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-white/5 border-white/10 text-muted-gray'
              }`}>
                {settings?.mfa_enabled ? <ShieldCheck className="w-6 h-6" /> : <Smartphone className="w-6 h-6" />}
              </div>

              <div>
                <h3 className="text-base font-bold text-soft-white">Account 2FA Status</h3>
                <span className="text-xs font-mono text-muted-gray">
                  {settings?.mfa_enabled ? 'Protected with 6-digit TOTP authenticator code' : '2FA is currently disabled on your account'}
                </span>
              </div>
            </div>

            <div>
              {settings?.mfa_enabled ? (
                <button
                  onClick={handleDisableMfa}
                  className="px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono font-bold flex items-center gap-2 transition-all"
                >
                  <ShieldOff className="w-4 h-4" />
                  <span>Disable 2FA</span>
                </button>
              ) : !setupData ? (
                <button
                  onClick={handleStartSetup}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,217,219,0.4)] hover:shadow-[0_0_25px_rgba(0,217,219,0.7)] transition-all"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Enable 2FA Authenticator</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Setup Wizard */}
          {setupData && !settings?.mfa_enabled && (
            <div className="p-6 rounded-2xl bg-deep-navy/80 border border-electric-cyan/30 space-y-6">
              <div className="space-y-1">
                <h4 className="text-sm font-mono font-bold text-electric-cyan uppercase tracking-wider flex items-center gap-2">
                  <QrCode className="w-4 h-4" />
                  Step 1: Import Secret into Authenticator App
                </h4>
                <p className="text-xs text-muted-gray">
                  Copy the Base32 secret key below or import the URI directly into your Google Authenticator, Authy, or 1Password app.
                </p>
              </div>

              {/* Secret display */}
              <div className="p-4 rounded-xl bg-midnight-blue border border-white/10 space-y-2">
                <span className="text-[10px] font-mono text-muted-gray uppercase block">Base32 Secret Key</span>
                <div className="flex items-center justify-between gap-2">
                  <code className="text-electric-cyan font-mono text-sm sm:text-base font-bold tracking-widest break-all">
                    {setupData.secret}
                  </code>
                  <button
                    onClick={handleCopySecret}
                    className="p-2 rounded-lg bg-white/5 hover:bg-electric-cyan/20 text-muted-gray hover:text-electric-cyan transition-colors shrink-0"
                    title="Copy Secret"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-midnight-blue/50 border border-white/5 space-y-2">
                <span className="text-[10px] font-mono text-muted-gray uppercase block">OTPAuth Provisioning URI</span>
                <code className="text-xs text-muted-gray font-mono break-all block">
                  {setupData.totp_uri}
                </code>
              </div>

              {/* Step 2 Verification */}
              <form onSubmit={handleEnableMfa} className="space-y-4 pt-2 border-t border-white/10">
                <h4 className="text-sm font-mono font-bold text-soft-white uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-electric-cyan" />
                  Step 2: Enter 6-Digit Code to Confirm
                </h4>

                <div className="flex items-center gap-4">
                  <input
                    type="text"
                    maxLength={6}
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-48 px-4 py-3 rounded-xl bg-midnight-blue border border-white/20 text-soft-white font-mono text-lg tracking-widest text-center focus:outline-none focus:border-electric-cyan"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || totpCode.length !== 6}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider disabled:opacity-50 flex items-center gap-2"
                  >
                    {isVerifying ? (
                      <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
                    ) : (
                      <ShieldCheck className="w-4 h-4" />
                    )}
                    <span>Verify &amp; Activate 2FA</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
