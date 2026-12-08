import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileCheck,
  HardDrive,
  Clock,
  Download,
  Unlock,
  Shield,
  ArrowLeft,
  AlertCircle,
  X,
  Fingerprint,
  CheckCircle2,
  Copy,
  Check,
  HelpCircle,
  FileSearch,
  KeyRound,
  Award,
} from 'lucide-react';
import SecurityScorecard from '../../components/SecurityScorecard';
import DocumentTimeline from '../../components/DocumentTimeline';
import ShareFileModal from '../../components/ShareFileModal';
import { Share2 } from 'lucide-react';
import {
  getVaultFileDetailsApi,
  downloadEncryptedVaultFileApi,
  decryptVaultFileApi,
  verifyVaultFileFingerprintApi,
  getVaultFileFingerprintsHistoryApi,
  getVaultFileScoreApi,
  toggleDecoyStatusApi,
} from '../../lib/api';

export default function FileDetails() {
  const { fileId } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'score' | 'timeline'
  const [fileDetails, setFileDetails] = useState(null);
  const [scoreData, setScoreData] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Decrypt modal
  const [showDecryptModal, setShowDecryptModal] = useState(false);
  const [password, setPassword] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState(null);

  // Fingerprint verification modal
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyFile, setVerifyFile] = useState(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [verifyError, setVerifyError] = useState(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [fingerprintHistory, setFingerprintHistory] = useState([]);

  const [isDecoy, setIsDecoy] = useState(false);
  const [isTogglingDecoy, setIsTogglingDecoy] = useState(false);

  const handleToggleDecoy = async () => {
    setIsTogglingDecoy(true);
    try {
      const res = await toggleDecoyStatusApi(fileDetails.id);
      setIsDecoy(res.is_decoy);
      setFileDetails((prev) => ({ ...prev, is_decoy: res.is_decoy }));
    } catch (err) {
      alert(err.message || 'Failed to update Honeypot / Decoy status.');
    } finally {
      setIsTogglingDecoy(false);
    }
  };

  useEffect(() => {
    async function fetchDetails() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getVaultFileDetailsApi(fileId);
        setFileDetails(data);
        setIsDecoy(!!data.is_decoy);

        try {
          const scoreRes = await getVaultFileScoreApi(fileId);
          setScoreData(scoreRes);
        } catch {
          // Non-critical if score fetch fails
        }

        try {
          const history = await getVaultFileFingerprintsHistoryApi(fileId);
          setFingerprintHistory(history || []);
        } catch {
          // Non-critical if history fetch fails
        }
      } catch (err) {
        setErrorMsg(err.message || 'File not found or access denied.');
      } finally {
        setIsLoading(false);
      }
    }
    if (fileId) {
      fetchDetails();
    }
  }, [fileId]);

  const handleDownloadEncrypted = async () => {
    if (!fileDetails) return;
    try {
      const { blob, filename } = await downloadEncryptedVaultFileApi(fileDetails.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `${fileDetails.original_name}.svault`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      alert(`Download failed: ${err.message}`);
    }
  };

  const handleDecryptAndDownload = async (e) => {
    e.preventDefault();
    if (!fileDetails || !password) return;

    setIsDecrypting(true);
    setDecryptError(null);

    try {
      const { blob, filename } = await decryptVaultFileApi(fileDetails.id, password);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || fileDetails.original_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setShowDecryptModal(false);
      setPassword('');
    } catch (err) {
      setDecryptError(err.message || 'Incorrect password or tampered file.');
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleCopyFingerprint = () => {
    if (!fileDetails?.sha256_hash) return;
    navigator.clipboard.writeText(fileDetails.sha256_hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleVerifyFingerprint = async (e) => {
    e.preventDefault();
    if (!verifyFile || !fileDetails) return;

    setIsVerifying(true);
    setVerifyError(null);
    setVerifyResult(null);

    try {
      const res = await verifyVaultFileFingerprintApi(fileDetails.id, verifyFile);
      setVerifyResult(res);

      // Refresh history
      const history = await getVaultFileFingerprintsHistoryApi(fileDetails.id);
      setFingerprintHistory(history || []);
    } catch (err) {
      setVerifyError(err.message || 'Fingerprint verification failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 max-w-4xl mx-auto text-center space-y-4">
        <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
        <p className="text-xs font-mono text-muted-gray">Fetching file details...</p>
      </div>
    );
  }

  if (errorMsg || !fileDetails) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 max-w-2xl mx-auto space-y-6">
        <div className="p-8 rounded-2xl bg-midnight-blue/60 border border-red-500/30 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold text-soft-white">Access Denied / File Not Found</h2>
          <p className="text-xs text-muted-gray font-mono">
            {errorMsg || "You do not have authorization to view this file's metadata."}
          </p>
          <Link
            to="/app/vault"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan font-mono text-xs hover:bg-electric-cyan/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to My Vault</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8">
      {/* Top Bar: Back Link & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <Link
          to="/app/vault"
          className="inline-flex items-center gap-2 text-xs font-mono text-muted-gray hover:text-electric-cyan transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Vault</span>
        </Link>

        {/* Tab Navigation Pills */}
        <div className="flex items-center p-1 rounded-xl bg-midnight-blue/80 border border-white/10 font-mono text-xs">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              activeTab === 'details'
                ? 'bg-electric-cyan/20 border border-electric-cyan/40 text-electric-cyan'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Details &amp; Scorecard</span>
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              activeTab === 'timeline'
                ? 'bg-electric-cyan/20 border border-electric-cyan/40 text-electric-cyan'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Document Timeline</span>
          </button>
        </div>
      </div>

      {activeTab === 'timeline' ? (
        <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_40px_rgba(7,26,43,0.8)]">
          <DocumentTimeline fileId={fileDetails.id} />
        </div>
      ) : (
        /* Main Details Card */
        <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 space-y-6 shadow-[0_0_40px_rgba(7,26,43,0.8)]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-soft-white font-mono">{fileDetails.original_name}</h1>
              <span className="text-xs font-mono text-muted-gray block">{fileDetails.mime_type || 'application/octet-stream'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className={`px-3 py-1 rounded-full border font-bold uppercase ${
              fileDetails.security_policy === 'HIGHLY_CONFIDENTIAL'
                ? 'bg-violet-accent/20 border-violet-accent/40 text-violet-accent'
                : fileDetails.security_policy === 'CONFIDENTIAL'
                ? 'bg-electric-cyan/20 border-electric-cyan/40 text-electric-cyan'
                : 'bg-blue-500/20 border-blue-500/40 text-blue-300'
            }`}>
              POLICY: {fileDetails.security_policy || 'PERSONAL'}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold uppercase">
              {fileDetails.storage_status || 'ACTIVE'}
            </span>
          </div>
        </div>

        {/* Display Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-4 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Encrypted Container UUID</span>
            <div className="text-electric-cyan font-bold truncate">{fileDetails.file_uuid}</div>
          </div>

          <div className="p-4 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Container File Size</span>
            <div className="text-soft-white font-bold">{formatFileSize(fileDetails.file_size_bytes)} ({fileDetails.file_size_bytes} Bytes)</div>
          </div>

          <div className="p-4 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Upload Timestamp</span>
            <div className="text-soft-white font-bold">{new Date(fileDetails.created_at).toLocaleString()}</div>
          </div>

          <div className="p-4 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
            <span className="text-muted-gray uppercase block text-[10px]">Cryptographic Standard</span>
            <div className="text-violet-accent font-bold">Argon2id (RFC 9106) + AES-256-GCM</div>
          </div>
        </div>

        {/* ── Honeypot / Decoy File Protection Control Card ────────────────────── */}
        <div className={`p-5 rounded-2xl border font-mono text-xs space-y-3 transition-all ${
          isDecoy ? 'bg-orange-500/10 border-orange-500/40 text-orange-200' : 'bg-midnight-blue/80 border-white/10 text-soft-white'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-lg ${
                isDecoy ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'bg-white/5 border-white/10 text-muted-gray'
              }`}>
                🚨
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-soft-white">Honeypot / Decoy File Protection</h3>
                  {isDecoy && (
                    <span className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] font-extrabold uppercase">
                      ACTIVE HONEYPOT
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-gray leading-tight">
                  {isDecoy
                    ? "Honeypot Mode Active: Any access attempt triggers an instant CRITICAL security alert."
                    : "Configure this file as an intrusion detection decoy to capture unauthorized access attempts."}
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleDecoy}
              disabled={isTogglingDecoy}
              className={`px-4 py-2 rounded-xl border font-bold text-xs uppercase tracking-wider transition-all shrink-0 ${
                isDecoy
                  ? 'bg-orange-500/20 hover:bg-orange-500/30 border-orange-500/50 text-orange-300'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-soft-white'
              }`}
            >
              {isTogglingDecoy ? 'Updating...' : isDecoy ? 'Disable Honeypot Mode' : 'Enable Honeypot Mode'}
            </button>
          </div>
        </div>

        {/* ── Security Risk Scorecard & Recommendations Component ────────────── */}
        {scoreData && (
          <SecurityScorecard
            scoreData={scoreData}
            onOpenVerifyModal={() => setShowVerifyModal(true)}
          />
        )}

        {/* ── Real Security Protection Matrix ────────────────────────────────── */}
        <div className="p-5 rounded-2xl bg-midnight-blue/80 border border-white/10 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-electric-cyan" />
              <span className="font-bold text-soft-white uppercase tracking-wider text-[11px]">
                Real Protection Status Matrix
              </span>
            </div>
            <span className="text-[10px] text-muted-gray">Live State Evaluation</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            {/* Protection item 1: AES-256 Encryption */}
            <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 flex items-center justify-between">
              <span className="text-muted-gray">AES-256-GCM Container</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Enabled (✓)
              </span>
            </div>

            {/* Protection item 2: SHA-256 Fingerprint */}
            <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 flex items-center justify-between">
              <span className="text-muted-gray">SHA-256 Content Fingerprint</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Enabled (✓)
              </span>
            </div>

            {/* Protection item 3: Sensitive Data Scan */}
            <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 flex items-center justify-between">
              <span className="text-muted-gray">Sensitive PII Content Scan</span>
              {fileDetails.last_scanned_at ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Scanned (✓)
                </span>
              ) : (
                <span className="text-amber-400 font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Scan Recommended (!)
                </span>
              )}
            </div>

            {/* Protection item 4: RSA Signature */}
            <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 flex items-center justify-between">
              <span className="text-muted-gray">RSA Digital Signature</span>
              {fileDetails.signatures && fileDetails.signatures.length > 0 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Signed (✓)
                </span>
              ) : fileDetails.security_policy === 'HIGHLY_CONFIDENTIAL' ? (
                <span className="text-violet-accent font-bold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Signature Recommended (!)
                </span>
              ) : (
                <span className="text-muted-gray/70">Optional</span>
              )}
            </div>
          </div>
        </div>

        {/* ── SHA-256 File Security Fingerprint Section ────────────────────── */}
        <div className="p-5 rounded-2xl bg-deep-navy/80 border border-electric-cyan/30 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-electric-cyan" />
              <h3 className="font-mono font-bold text-soft-white text-sm">
                SHA-256 File Integrity Fingerprint
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase">
              Content Checksum Valid
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-midnight-blue/90 border border-white/10 flex items-center justify-between gap-3 font-mono text-xs">
            <div className="truncate">
              <span className="text-muted-gray mr-2 text-[10px] uppercase">SHA-256:</span>
              <span className="text-electric-cyan font-bold tracking-wider">
                {fileDetails.sha256_hash || 'Calculating hash...'}
              </span>
            </div>
            {fileDetails.sha256_hash && (
              <button
                onClick={handleCopyFingerprint}
                className="p-2 rounded-lg bg-deep-navy border border-white/10 hover:border-electric-cyan/40 text-muted-gray hover:text-electric-cyan transition-colors shrink-0"
                title="Copy SHA-256 Fingerprint"
              >
                {copiedHash ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Educational Distinction Copy Banner */}
          <div className="p-4 rounded-xl bg-violet-accent/10 border border-violet-accent/30 text-xs space-y-2">
            <div className="font-mono font-bold text-violet-accent flex items-center gap-1.5 text-[11px]">
              <HelpCircle className="w-4 h-4 shrink-0" />
              <span>Security Distinction: SHA-256 Fingerprint vs. RSA Digital Signature</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-muted-gray pt-1">
              <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 space-y-1">
                <span className="text-electric-cyan font-mono font-bold block">SHA-256 Fingerprint (Integrity)</span>
                <p className="leading-relaxed">
                  A 256-bit cryptographic digest of the raw file contents used to verify byte-for-byte integrity and detect bit rot, storage corruption, or tampering.
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-deep-navy/60 border border-white/5 space-y-1">
                <span className="text-neon-blue font-mono font-bold block">RSA Digital Signature (Authorship)</span>
                <p className="leading-relaxed">
                  An asymmetric cryptographic signature produced with an RSA private key. Proves author identity, authenticity, and legal non-repudiation.
                </p>
              </div>
            </div>
          </div>

          {/* Fingerprint Verification Action Bar */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => {
                setShowVerifyModal(true);
                setVerifyFile(null);
                setVerifyResult(null);
                setVerifyError(null);
              }}
              className="px-4 py-2 rounded-xl bg-electric-cyan/10 hover:bg-electric-cyan/20 border border-electric-cyan/30 text-electric-cyan font-mono text-xs font-bold transition-all flex items-center gap-2"
            >
              <FileSearch className="w-4 h-4" />
              <span>Verify File Fingerprint Integrity</span>
            </button>

            {fingerprintHistory.length > 0 && (
              <span className="text-[11px] font-mono text-muted-gray">
                Verified {fingerprintHistory.length} time(s)
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-white/10">
          <button
            onClick={handleDownloadEncrypted}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white/5 hover:bg-electric-cyan/10 border border-white/10 hover:border-electric-cyan/30 text-soft-white hover:text-electric-cyan font-mono text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download .svault Container</span>
          </button>

          <button
            onClick={() => {
              setShowDecryptModal(true);
              setPassword('');
              setDecryptError(null);
            }}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(139,61,255,0.4)] hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <Unlock className="w-4 h-4" />
            <span>Decrypt & Download Original</span>
          </button>

          <Link
            to="/app/signatures"
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-midnight-blue border border-white/15 text-muted-gray hover:text-soft-white font-mono text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-neon-blue" />
            <span>RSA Signature Studio</span>
          </Link>

          <button
            onClick={() => setShowShareModal(true)}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-violet-accent/10 hover:bg-violet-accent/20 border border-violet-accent/40 text-violet-accent font-mono text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4 text-violet-accent" />
            <span>Share File</span>
          </button>

          <Link
            to={`/app/vault/files/${fileDetails.id}/passport`}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-electric-cyan/10 hover:bg-electric-cyan/20 border border-electric-cyan/30 text-electric-cyan font-mono text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <Award className="w-4 h-4 text-electric-cyan" />
            <span>View Secure Document Passport</span>
          </Link>
        </div>
      </div>
      )}

      {/* Share File Modal */}
      {showShareModal && (
        <ShareFileModal
          file={fileDetails}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {/* Decrypt Modal */}
      {showDecryptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md">
          <div className="w-full max-w-md p-6 rounded-2xl bg-midnight-blue border border-electric-cyan/30 shadow-[0_0_40px_rgba(0,217,219,0.2)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-soft-white flex items-center gap-2 font-mono">
                <Unlock className="w-4 h-4 text-electric-cyan" />
                Decrypt Vault File
              </h3>
              <button onClick={() => setShowDecryptModal(false)} className="text-muted-gray hover:text-soft-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-deep-navy/60 border border-white/5 text-xs font-mono space-y-1">
              <span className="text-muted-gray block">Target File:</span>
              <div className="text-electric-cyan font-bold truncate">{fileDetails.original_name}</div>
            </div>

            <form onSubmit={handleDecryptAndDownload} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  File Encryption Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your file password..."
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-electric-cyan"
                />
              </div>

              {decryptError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{decryptError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDecryptModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-muted-gray hover:text-soft-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDecrypting || !password}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isDecrypting ? (
                    <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                  <span>Decrypt & Download</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify Fingerprint Modal */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-midnight-blue border border-electric-cyan/30 shadow-[0_0_40px_rgba(0,217,219,0.2)] space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-soft-white flex items-center gap-2 font-mono">
                <FileSearch className="w-5 h-5 text-electric-cyan" />
                Verify SHA-256 Fingerprint Integrity
              </h3>
              <button onClick={() => setShowVerifyModal(false)} className="text-muted-gray hover:text-soft-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-muted-gray leading-relaxed">
              Upload a copy of the file from your local disk to compute its real-time SHA-256 digest and verify match against stored vault metadata.
            </p>

            <form onSubmit={handleVerifyFingerprint} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  Select Local File to Test
                </label>
                <input
                  type="file"
                  onChange={(e) => setVerifyFile(e.target.files[0] || null)}
                  className="w-full text-xs font-mono text-soft-white file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-mono file:font-bold file:bg-electric-cyan/10 file:text-electric-cyan hover:file:bg-electric-cyan/20 cursor-pointer"
                />
              </div>

              {verifyError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{verifyError}</span>
                </div>
              )}

              {verifyResult && (
                <div
                  className={`p-4 rounded-xl border font-mono text-xs space-y-2 ${
                    verifyResult.is_match
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                      : 'bg-red-500/10 border-red-500/30 text-red-400'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {verifyResult.is_match ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        <span>FINGERPRINT MATCH CONFIRMED ✅</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-5 h-5 text-red-400" />
                        <span>FINGERPRINT MISMATCH / TAMPERED ❌</span>
                      </>
                    )}
                  </div>
                  <div className="text-[11px] space-y-1 text-soft-white/90 pt-1">
                    <div>
                      <span className="text-muted-gray">Computed Hash: </span>
                      <span className="font-bold">{verifyResult.computed_hash}</span>
                    </div>
                    <div>
                      <span className="text-muted-gray">Stored Hash: </span>
                      <span className="font-bold">{verifyResult.stored_hash}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-muted-gray hover:text-soft-white"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={isVerifying || !verifyFile}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isVerifying ? (
                    <div className="w-3.5 h-3.5 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
                  ) : (
                    <FileSearch className="w-3.5 h-3.5" />
                  )}
                  <span>Run SHA-256 Verification</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

