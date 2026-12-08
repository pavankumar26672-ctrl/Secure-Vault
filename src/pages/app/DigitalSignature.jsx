import React, { useState } from 'react';
import {
  FileCode,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Cpu,
  RefreshCw,
  PenTool,
  FileSearch,
  Lock,
  Globe,
  Info,
} from 'lucide-react';
import { generateKeyPairApi, signDataApi, verifySignatureApi, registerPublicKeyApi } from '../../lib/api';

export default function DigitalSignature() {
  const [activeTab, setActiveTab] = useState('sign'); // 'sign' | 'verify' | 'keys'

  // Key Pair State
  const [generatedKey, setGeneratedKey] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedPrivate, setCopiedPrivate] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(null);

  // Sign Form State
  const [signPrivateKey, setSignPrivateKey] = useState('');
  const [signText, setSignText] = useState('');
  const [signatureOutput, setSignatureOutput] = useState(null);
  const [isSigning, setIsSigning] = useState(false);
  const [signError, setSignError] = useState(null);

  // Verify Form State
  const [verifyPublicKey, setVerifyPublicKey] = useState('');
  const [verifySignatureHex, setVerifySignatureHex] = useState('');
  const [verifyText, setVerifyText] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState(null);

  const handleGenerateKeyPair = async () => {
    setIsGenerating(true);
    try {
      const data = await generateKeyPairApi();
      setGeneratedKey(data);
      setSignPrivateKey(data.private_key_pem);
      setVerifyPublicKey(data.public_key_pem);
    } catch (err) {
      alert(`Keypair generation failed: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegisterPublicKey = async () => {
    if (!generatedKey?.public_key_pem) return;
    setIsRegistering(true);
    setRegisterSuccess(null);
    try {
      await registerPublicKeyApi(`RSA Key ${new Date().toLocaleDateString()}`, generatedKey.public_key_pem);
      setRegisterSuccess('Public key registered successfully to backend PUBLIC_KEYS registry!');
    } catch (err) {
      alert(`Registration failed: ${err.message}`);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCopyPrivateKey = () => {
    if (!generatedKey) return;
    navigator.clipboard.writeText(generatedKey.private_key_pem);
    setCopiedPrivate(true);
    setTimeout(() => setCopiedPrivate(false), 2000);
  };

  const handleSignSubmit = async (e) => {
    e.preventDefault();
    if (!signPrivateKey || !signText) {
      setSignError('Both RSA private key PEM and text content are required.');
      return;
    }

    setIsSigning(true);
    setSignError(null);
    setSignatureOutput(null);

    try {
      const res = await signDataApi(signPrivateKey, signText);
      setSignatureOutput(res);
      setVerifySignatureHex(res.signature_hex);
    } catch (err) {
      setSignError(err.message || 'Digital signing failed.');
    } finally {
      setIsSigning(false);
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyPublicKey || !verifySignatureHex || !verifyText) {
      setVerifyError('Public key, signature hex, and target text content are required.');
      return;
    }

    setIsVerifying(true);
    setVerifyError(null);
    setVerifyResult(null);

    try {
      const res = await verifySignatureApi(verifyPublicKey, verifySignatureHex, verifyText);
      setVerifyResult(res);
    } catch (err) {
      setVerifyError(err.message || 'Signature verification failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-4">
          <PenTool className="w-3.5 h-3.5" />
          <span>RSA-2048 + PSS SHA-256 DIGITAL SIGNATURES</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-soft-white tracking-tight">
          RSA Digital Signature Studio
        </h1>
        <p className="mt-2 text-muted-gray max-w-2xl mx-auto text-sm sm:text-base">
          Authenticate author identity, enforce non-repudiation, and verify document integrity with asymmetric cryptography.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-white/10">
        <div className="flex space-x-2 p-1 bg-midnight-blue/60 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('sign')}
            className={`px-5 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === 'sign'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_12px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            1. Digital Signer
          </button>
          <button
            onClick={() => setActiveTab('verify')}
            className={`px-5 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === 'verify'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_12px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            2. Verify Signature
          </button>
          <button
            onClick={() => setActiveTab('keys')}
            className={`px-5 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === 'keys'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_12px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            3. KeyPair Studio
          </button>
        </div>
      </div>

      {/* TAB 1: Sign Data */}
      {activeTab === 'sign' && (
        <form onSubmit={handleSignSubmit} className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-electric-cyan/20 space-y-6">
          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              Text Content / Payload to Sign
            </label>
            <textarea
              rows={3}
              value={signText}
              onChange={(e) => setSignText(e.target.value)}
              placeholder="Paste or type text document content to sign digitally..."
              className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white placeholder-muted-gray/50 font-mono text-sm focus:outline-none focus:border-electric-cyan"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider">
                RSA Private Key PEM
              </label>
              {!generatedKey && (
                <button
                  type="button"
                  onClick={handleGenerateKeyPair}
                  className="text-xs text-electric-cyan font-mono hover:underline flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Auto-Generate RSA-2048 Key
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={signPrivateKey}
              onChange={(e) => setSignPrivateKey(e.target.value)}
              placeholder="-----BEGIN PRIVATE KEY----- ..."
              className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-electric-cyan placeholder-muted-gray/50 font-mono text-xs focus:outline-none focus:border-electric-cyan"
            />
          </div>

          {signError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{signError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSigning || !signPrivateKey || !signText}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(0,217,219,0.4)] hover:shadow-[0_0_30px_rgba(0,217,219,0.7)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSigning ? (
              <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
            ) : (
              <PenTool className="w-4 h-4" />
            )}
            <span>Generate RSA-PSS Digital Signature</span>
          </button>

          {signatureOutput && (
            <div className="p-5 rounded-2xl bg-deep-navy/80 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{signatureOutput.message}</span>
              </div>
              <div>
                <span className="text-[11px] font-mono text-muted-gray uppercase block mb-1">
                  RSA-PSS Digital Signature (Hex):
                </span>
                <div className="p-3 rounded-xl bg-midnight-blue border border-white/10 text-electric-cyan text-xs font-mono break-all select-all">
                  {signatureOutput.signature_hex}
                </div>
              </div>
            </div>
          )}
        </form>
      )}

      {/* TAB 2: Verify Signature */}
      {activeTab === 'verify' && (
        <form onSubmit={handleVerifySubmit} className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-electric-cyan/20 space-y-6">
          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              Original Text Payload
            </label>
            <textarea
              rows={3}
              value={verifyText}
              onChange={(e) => setVerifyText(e.target.value)}
              placeholder="Paste exact text document content that was signed..."
              className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-electric-cyan"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              Signature Hex String
            </label>
            <input
              type="text"
              value={verifySignatureHex}
              onChange={(e) => setVerifySignatureHex(e.target.value)}
              placeholder="Paste signature hex string..."
              className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-electric-cyan font-mono text-xs focus:outline-none focus:border-electric-cyan"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              Signer's RSA Public Key PEM
            </label>
            <textarea
              rows={4}
              value={verifyPublicKey}
              onChange={(e) => setVerifyPublicKey(e.target.value)}
              placeholder="-----BEGIN PUBLIC KEY----- ..."
              className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-xs focus:outline-none focus:border-electric-cyan"
            />
          </div>

          {verifyError && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{verifyError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isVerifying || !verifyPublicKey || !verifySignatureHex || !verifyText}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(139,61,255,0.4)] hover:shadow-[0_0_30px_rgba(139,61,255,0.7)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isVerifying ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <FileSearch className="w-4 h-4" />
            )}
            <span>Verify Signature Authenticity</span>
          </button>

          {verifyResult && (
            <div
              className={`p-5 rounded-2xl border space-y-2 ${
                verifyResult.is_valid
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              <div className="flex items-center gap-2 font-mono font-bold text-sm">
                {verifyResult.is_valid ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                <span>{verifyResult.is_valid ? '✅ VALID SIGNATURE: AUTHENTIC DATA' : '❌ INVALID SIGNATURE: TAMPERED PAYLOAD'}</span>
              </div>
              <p className="text-xs font-mono text-muted-gray">{verifyResult.message}</p>
            </div>
          )}
        </form>
      )}

      {/* TAB 3: Key Pair Studio */}
      {activeTab === 'keys' && (
        <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-electric-cyan/20 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-soft-white">RSA-2048 Key Pair Generator</h3>
              <p className="text-xs text-muted-gray">Generates standard PKCS#8 private key and SubjectPublicKeyInfo public key.</p>
            </div>
            <button
              onClick={handleGenerateKeyPair}
              disabled={isGenerating}
              className="px-4 py-2.5 rounded-xl bg-electric-cyan text-deep-navy font-mono font-bold text-xs uppercase flex items-center gap-2 shadow-[0_0_15px_rgba(0,217,219,0.3)] hover:scale-105 transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>Generate KeyPair</span>
            </button>
          </div>

          {generatedKey && (
            <div className="space-y-4">
              {registerSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{registerSuccess}</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-mono text-muted-gray uppercase">Private Key (Keep Secret)</label>
                  <button
                    onClick={handleCopyPrivateKey}
                    className="text-xs text-electric-cyan font-mono flex items-center gap-1 hover:underline"
                  >
                    {copiedPrivate ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedPrivate ? 'Copied!' : 'Copy Private Key'}
                  </button>
                </div>
                <textarea
                  rows={5}
                  readOnly
                  value={generatedKey.private_key_pem}
                  className="w-full p-3 rounded-xl bg-deep-navy border border-white/10 text-electric-cyan text-xs font-mono select-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-mono text-muted-gray uppercase">Public Key (Shareable)</label>
                  <button
                    onClick={handleRegisterPublicKey}
                    disabled={isRegistering}
                    className="text-xs text-violet-accent font-mono hover:underline flex items-center gap-1"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Register to PUBLIC_KEYS Registry</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  readOnly
                  value={generatedKey.public_key_pem}
                  className="w-full p-3 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-xs font-mono select-all"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Private Key Handling Architecture Callout */}
      <div className="p-6 rounded-2xl bg-midnight-blue/40 border border-electric-cyan/30 space-y-3">
        <h3 className="text-xs font-mono font-bold text-electric-cyan uppercase tracking-wider flex items-center gap-2">
          <Info className="w-4 h-4" />
          Key Architecture &amp; Security Model Rationale
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono text-muted-gray">
          <div className="p-3.5 rounded-xl bg-deep-navy/80 border border-white/5 space-y-1">
            <span className="text-soft-white font-bold block">Client-Held Private Keys</span>
            <p className="text-[11px] leading-relaxed">
              Private keys are retained client-side in browser memory or user keychains. Server NEVER stores unencrypted private keys, guaranteeing mathematical non-repudiation.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-deep-navy/80 border border-white/5 space-y-1">
            <span className="text-soft-white font-bold block">Server Public Key Registry</span>
            <p className="text-[11px] leading-relaxed">
              Public keys are stored in the <code className="text-electric-cyan font-mono">PUBLIC_KEYS</code> table, enabling any recipient to independently verify document signatures without exposing private keys.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
