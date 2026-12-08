import React, { useState, useEffect } from 'react';
import { User, Shield, KeyRound, CheckCircle2, AlertCircle, RefreshCw, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getSecuritySettingsApi, setupMfaApi, enableMfaApi, disableMfaApi } from '../../lib/api';

export default function AccountSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // MFA Setup State
  const [totpSetup, setTotpSetup] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [isVerifyingMfa, setIsVerifyingMfa] = useState(false);

  const fetchSettings = async () => {
    setIsLoading(true);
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

  const handleStartMfaSetup = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await setupMfaApi();
      setTotpSetup(res);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to initialize MFA setup.');
    }
  };

  const handleEnableMfa = async (e) => {
    e.preventDefault();
    if (!totpCode || totpCode.trim().length < 6) {
      setErrorMsg('Please enter a valid 6-digit TOTP code.');
      return;
    }

    setIsVerifyingMfa(true);
    setErrorMsg(null);
    try {
      await enableMfaApi(totpCode);
      setSuccessMsg('Two-Factor Authentication successfully enabled!');
      setTotpSetup(null);
      setTotpCode('');
      fetchSettings();
    } catch (err) {
      setErrorMsg(err.message || 'Verification code failed.');
    } finally {
      setIsVerifyingMfa(false);
    }
  };

  const handleDisableMfa = async () => {
    setErrorMsg(null);
    try {
      await disableMfaApi();
      setSuccessMsg('Two-Factor Authentication has been disabled.');
      fetchSettings();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to disable MFA.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-3">
          <Shield className="w-3.5 h-3.5" />
          <span>ZERO-KNOWLEDGE IDENTITY & SECURITY</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white">Account Security Settings</h1>
        <p className="text-xs sm:text-sm text-muted-gray mt-1">Manage profile information, authentication settings, and two-factor protection.</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* User Profile Summary */}
      <div className="p-6 rounded-2xl bg-midnight-blue/40 border border-white/10 space-y-4">
        <h3 className="text-sm font-mono font-bold text-soft-white uppercase tracking-wider flex items-center gap-2">
          <User className="w-4 h-4 text-electric-cyan" />
          Account Profile Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-3.5 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Username</span>
            <div className="text-electric-cyan font-bold">@{user?.username}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Email Address</span>
            <div className="text-soft-white font-bold">{user?.email}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Full Name</span>
            <div className="text-soft-white font-bold">{user?.full_name || user?.username}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Account Status</span>
            <div className="text-emerald-400 font-bold">Active • Account Verified</div>
          </div>
        </div>
      </div>

      {/* Two-Factor Authentication Section */}
      <div className="p-6 rounded-2xl bg-midnight-blue/40 border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-mono font-bold text-soft-white uppercase tracking-wider flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-violet-accent" />
              Two-Factor Authentication (TOTP MFA)
            </h3>
            <p className="text-xs text-muted-gray mt-1">
              Add an additional layer of security using Google Authenticator, Authy, or 1Password.
            </p>
          </div>

          <div>
            {settings?.mfa_enabled ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                MFA ACTIVE
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-mono font-bold">
                MFA INACTIVE
              </span>
            )}
          </div>
        </div>

        {settings?.mfa_enabled ? (
          <div className="p-4 rounded-xl bg-deep-navy/60 border border-white/5 flex items-center justify-between">
            <span className="text-xs font-mono text-muted-gray">MFA is currently protecting your account login.</span>
            <button
              onClick={handleDisableMfa}
              className="px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono font-bold transition-all"
            >
              Disable MFA
            </button>
          </div>
        ) : (
          <div>
            {!totpSetup ? (
              <button
                onClick={handleStartMfaSetup}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-xs uppercase shadow-[0_0_15px_rgba(139,61,255,0.3)] hover:scale-105 transition-all"
              >
                Setup Two-Factor Authentication
              </button>
            ) : (
              <form onSubmit={handleEnableMfa} className="p-5 rounded-xl bg-deep-navy border border-violet-accent/30 space-y-4">
                <div className="space-y-2">
                  <span className="text-xs font-mono text-muted-gray block">Import TOTP Secret into Authenticator:</span>
                  <div className="p-3 rounded-lg bg-midnight-blue border border-white/10 text-electric-cyan font-mono text-xs break-all select-all font-bold">
                    {totpSetup.secret}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-muted-gray uppercase mb-2">
                    Enter 6-Digit Code from App
                  </label>
                  <input
                    type="text"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-2.5 rounded-xl bg-midnight-blue border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-violet-accent"
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setTotpSetup(null)}
                    className="px-4 py-2 rounded-xl text-xs font-mono text-muted-gray"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isVerifyingMfa || !totpCode}
                    className="px-5 py-2 rounded-xl bg-violet-accent text-soft-white font-mono font-bold text-xs uppercase disabled:opacity-50"
                  >
                    {isVerifyingMfa ? 'Verifying...' : 'Verify & Enable MFA'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
