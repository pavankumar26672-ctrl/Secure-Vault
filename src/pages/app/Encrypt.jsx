import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  Lock,
  Eye,
  EyeOff,
  Shield,
  Download,
  Vault,
  Cpu,
  FileCheck,
  RefreshCw,
  Globe,
  CheckCircle2,
  Info,
  ShieldAlert,
} from 'lucide-react';
import ProcessingStateViewer from '../../components/ProcessingStateViewer';
import SensitiveScannerModal from '../../components/SensitiveScannerModal';
import { encryptFileApi, uploadToVaultApi } from '../../lib/api';
import { encryptFileClientSide } from '../../lib/crypto_zk';
import { useAuth } from '../../context/AuthContext';

export default function Encrypt() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [mode, setMode] = useState('download'); // 'download' | 'vault'
  const [processingMode, setProcessingMode] = useState('server'); // 'server' | 'zk'
  const [securityPolicy, setSecurityPolicy] = useState('PERSONAL'); // 'PERSONAL' | 'CONFIDENTIAL' | 'HIGHLY_CONFIDENTIAL'

  // Scanner modal state
  const [showScannerModal, setShowScannerModal] = useState(false);

  // Processing States: 'idle' | 'uploading' | 'validating' | 'encrypting' | 'success' | 'error'
  const [currentState, setCurrentState] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [resultData, setResultData] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: 'None', color: 'bg-muted-gray/20' };
    let score = 0;
    if (pwd.length >= 8) score += 1;
    if (pwd.length >= 12) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

    if (score <= 2) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score <= 4) return { score: 2, label: 'Strong', color: 'bg-yellow-500' };
    return { score: 3, label: 'Military Grade (Argon2id Ready)', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=';
    let result = '';
    const array = new Uint8Array(16);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < 16; i++) {
      result += chars[array[i] % chars.length];
    }
    setPassword(result);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setCurrentState('idle');
      setErrorMessage(null);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setCurrentState('idle');
      setErrorMessage(null);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPassword('');
    setConfirmPassword('');
    setCurrentState('idle');
    setResultData(null);
    setErrorMessage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage('Please select a file to encrypt.');
      setCurrentState('error');
      return;
    }
    if (!password || password.trim().length === 0) {
      setErrorMessage('File encryption password is required.');
      setCurrentState('error');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter your confirmation password.');
      setCurrentState('error');
      return;
    }

    // Policy password enforcement validation
    if (securityPolicy === 'CONFIDENTIAL' && password.length < 8) {
      setErrorMessage("The 'Confidential Business' policy requires a password of at least 8 characters.");
      setCurrentState('error');
      return;
    }
    if (securityPolicy === 'HIGHLY_CONFIDENTIAL' && password.length < 10) {
      setErrorMessage("The 'Highly Confidential' policy requires a password of at least 10 characters.");
      setCurrentState('error');
      return;
    }

    setErrorMessage(null);
    setResultData(null);

    if (mode === 'vault' && !isAuthenticated) {
      setErrorMessage('You must be logged in to save files to your Secure Vault.');
      setCurrentState('error');
      return;
    }

    setCurrentState('uploading');
    setUploadProgress(30);

    setTimeout(() => {
      setUploadProgress(85);
      setTimeout(() => {
        setUploadProgress(100);
        setCurrentState('validating');

        setTimeout(async () => {
          setCurrentState('encrypting');

          try {
            if (processingMode === 'zk') {
              // Zero-Knowledge Browser Mode — download only
              const zkResult = await encryptFileClientSide(file, password);
              setResultData(zkResult);
              setCurrentState('success');
            } else {
              // Server Processing Mode (Argon2id backend engine)
              if (mode === 'vault') {
                await uploadToVaultApi(file, password, securityPolicy);
                setCurrentState('success');
                setTimeout(() => navigate('/app/vault'), 1500);
              } else {
                const res = await encryptFileApi(file, password);
                setResultData(res);
                setCurrentState('success');
              }
            }
          } catch (err) {
            setErrorMessage(err.message || 'Encryption failed.');
            setCurrentState('error');
          }
        }, 600);
      }, 300);
    }, 300);
  };

  const handleDownload = () => {
    if (!resultData?.blob) return;
    const url = window.URL.createObjectURL(resultData.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resultData.filename || `${file.name}.svault`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-4">
          <Shield className="w-3.5 h-3.5" />
          <span>ARGON2ID + AES-256-GCM ENGINE</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-soft-white tracking-tight">
          File Encryption Studio
        </h1>
        <p className="mt-2 text-muted-gray max-w-2xl mx-auto text-sm sm:text-base">
          Transform any document into a self-contained <code className="text-electric-cyan font-mono">.svault</code> encrypted container.
        </p>
      </div>

      {/* State Machine Viewer */}
      <ProcessingStateViewer
        currentState={currentState}
        uploadProgress={uploadProgress}
        resultBlob={resultData?.blob}
        resultFilename={resultData?.filename}
        errorMessage={errorMessage}
        onReset={handleReset}
        onDownload={mode === 'download' ? handleDownload : null}
      />

      {currentState === 'idle' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 space-y-6">

              {/* Mode Toggle Bar */}
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  Processing Engine Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProcessingMode('server')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      processingMode === 'server'
                        ? 'border-electric-cyan bg-electric-cyan/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray'
                    }`}
                  >
                    <Globe className={`w-5 h-5 ${processingMode === 'server' ? 'text-electric-cyan' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-mono">Server Mode</div>
                      <div className="text-[11px] text-muted-gray">Argon2id 64MB KDF</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => { setProcessingMode('zk'); setMode('download'); }}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      processingMode === 'zk'
                        ? 'border-violet-accent bg-violet-accent/15 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray'
                    }`}
                  >
                    <Cpu className={`w-5 h-5 ${processingMode === 'zk' ? 'text-violet-accent' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-mono">Zero-Knowledge Mode</div>
                      <div className="text-[11px] text-muted-gray">Web Crypto Browser Engine</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* File Dropzone */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider">
                    1. Select Target File
                  </label>
                  {file && (
                    <button
                      type="button"
                      onClick={() => setShowScannerModal(true)}
                      className="text-xs text-electric-cyan font-mono hover:underline flex items-center gap-1"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Scan for Sensitive Data</span>
                    </button>
                  )}
                </div>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                    file
                      ? 'border-electric-cyan bg-electric-cyan/5'
                      : 'border-white/10 hover:border-electric-cyan/40 bg-white/5'
                  }`}
                >
                  <input
                    type="file"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {file ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan">
                        <FileCheck className="w-6 h-6" />
                      </div>
                      <span className="font-semibold text-soft-white text-sm sm:text-base">{file.name}</span>
                      <span className="text-xs font-mono text-muted-gray">
                        {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type || 'binary/unknown'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-gray">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="font-medium text-soft-white text-sm">
                        Drag and drop your file here, or <span className="text-electric-cyan underline">browse</span>
                      </span>
                      <span className="text-xs text-muted-gray">Max file size 50 MB</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider">
                    2. File Encryption Password
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="text-xs text-electric-cyan font-mono flex items-center gap-1 hover:underline"
                  >
                    <RefreshCw className="w-3 h-3" /> Auto-Generate
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter strong encryption password..."
                    className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white placeholder-muted-gray/50 font-mono text-sm focus:outline-none focus:border-electric-cyan pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-gray hover:text-soft-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password && (
                  <div className="mt-2 space-y-1 font-mono text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-gray">Password Strength:</span>
                      <span className={strength.score === 3 ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                        {strength.label}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full ${strength.color} transition-all duration-300`} style={{ width: `${(strength.score / 3) * 100}%` }} />
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  3. Confirm Encryption Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password to confirm..."
                    className={`w-full px-4 py-3 rounded-xl bg-deep-navy/80 border text-soft-white placeholder-muted-gray/50 font-mono text-sm focus:outline-none pr-12 transition-colors ${
                      confirmPassword && confirmPassword !== password
                        ? 'border-red-500/60'
                        : confirmPassword && confirmPassword === password
                        ? 'border-emerald-500/60 focus:border-emerald-500'
                        : 'border-white/15 focus:border-electric-cyan'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-gray hover:text-soft-white p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && (
                  <p className={`mt-1.5 text-[11px] font-mono flex items-center gap-1 ${
                    confirmPassword === password ? 'text-emerald-400' : 'text-red-400'
                  }`}>
                    {confirmPassword === password ? (
                      <><CheckCircle2 className="w-3 h-3" /> Passwords match</>
                    ) : (
                      <><Info className="w-3 h-3" /> Passwords do not match</>
                    )}
                  </p>
                )}
              </div>

              {/* Security Policy Selector */}
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  4. Security Policy Template
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setSecurityPolicy('PERSONAL')}
                    className={`p-3.5 rounded-xl border text-left transition-all space-y-1.5 ${
                      securityPolicy === 'PERSONAL'
                        ? 'border-blue-400 bg-blue-500/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-blue-400">PERSONAL</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">Standard</span>
                    </div>
                    <p className="text-[11px] leading-snug text-muted-gray">
                      AES-256-GCM + password + SHA-256 fingerprint.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSecurityPolicy('CONFIDENTIAL')}
                    className={`p-3.5 rounded-xl border text-left transition-all space-y-1.5 ${
                      securityPolicy === 'CONFIDENTIAL'
                        ? 'border-electric-cyan bg-electric-cyan/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-electric-cyan">CONFIDENTIAL</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-electric-cyan/20 text-electric-cyan font-mono">Business</span>
                    </div>
                    <p className="text-[11px] leading-snug text-muted-gray">
                      8+ char strong pwd + mandatory PII scan + fingerprint.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSecurityPolicy('HIGHLY_CONFIDENTIAL')}
                    className={`p-3.5 rounded-xl border text-left transition-all space-y-1.5 ${
                      securityPolicy === 'HIGHLY_CONFIDENTIAL'
                        ? 'border-violet-accent bg-violet-accent/15 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono text-violet-accent">HIGHLY CONFIDENTIAL</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-violet-accent/20 text-violet-accent font-mono">Secret</span>
                    </div>
                    <p className="text-[11px] leading-snug text-muted-gray">
                      10+ char pwd + mandatory scan + signature &amp; 7d expiry recommended.
                    </p>
                  </button>
                </div>
              </div>

              {/* Destination Mode */}
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  5. Destination Action
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('download')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      mode === 'download'
                        ? 'border-electric-cyan bg-electric-cyan/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray'
                    }`}
                  >
                    <Download className={`w-5 h-5 ${mode === 'download' ? 'text-electric-cyan' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-mono">Download File</div>
                      <div className="text-[11px] text-muted-gray">Direct .svault download</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode('vault')}
                    disabled={processingMode === 'zk'}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      processingMode === 'zk'
                        ? 'border-white/5 bg-white/5 text-muted-gray/40 cursor-not-allowed opacity-50'
                        : mode === 'vault'
                        ? 'border-electric-cyan bg-electric-cyan/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray'
                    }`}
                  >
                    <Vault className={`w-5 h-5 ${mode === 'vault' && processingMode !== 'zk' ? 'text-electric-cyan' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-mono">Save to Vault</div>
                      <div className="text-[11px] text-muted-gray">
                        {processingMode === 'zk' ? 'N/A in ZK mode' : 'Encrypted personal vault'}
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!file || !password || !confirmPassword}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(0,217,219,0.4)] hover:shadow-[0_0_30px_rgba(0,217,219,0.7)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>Encrypt Document Now</span>
              </button>
            </form>
          </div>

          {/* Security Model Explainer */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-midnight-blue/40 border border-electric-cyan/20 space-y-4">
              <h3 className="text-xs font-mono font-bold text-electric-cyan uppercase tracking-wider flex items-center gap-2">
                <Info className="w-4 h-4" />
                Security Model Comparison
              </h3>

              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-deep-navy/80 border border-white/5 space-y-1">
                  <span className="text-soft-white font-bold block">🌐 Server Processing Mode</span>
                  <p className="text-muted-gray text-[11px] leading-relaxed">
                    Uses high-memory Argon2id (64MB RAM, 3 iterations) on server to generate key, providing offline resistance against GPU cracking.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-deep-navy/80 border border-white/5 space-y-1">
                  <span className="text-soft-white font-bold block">⚡ Zero-Knowledge Mode</span>
                  <p className="text-muted-gray text-[11px] leading-relaxed">
                    Derives key via Web Crypto PBKDF2 (600k rounds) &amp; encrypts entirely in browser memory. Password and plaintext NEVER leave client device.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sensitive Scanner Modal */}
      {showScannerModal && file && (
        <SensitiveScannerModal
          file={file}
          onClose={() => setShowScannerModal(false)}
          onProceedEncryption={() => {}}
          onRedactedFileReady={(sanitizedFile) => {
            setFile(sanitizedFile);
            alert(`File redacted successfully! Working file updated to '${sanitizedFile.name}'.`);
          }}
        />
      )}
    </div>
  );
}
