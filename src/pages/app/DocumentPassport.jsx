import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  FileCheck,
  Share2,
  Clock,
  Printer,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileSearch,
  Globe,
  Award,
  Calendar,
  Layers,
  Sparkles,
} from 'lucide-react';
import { getDocumentPassportApi } from '../../lib/api';

export default function DocumentPassport() {
  const { fileId } = useParams();
  const navigate = useNavigate();

  const [passport, setPassport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function fetchPassport() {
      if (!fileId) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getDocumentPassportApi(fileId);
        setPassport(data);
      } catch (err) {
        setErrorMsg(err.message || 'Failed to load document passport certificate.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchPassport();
  }, [fileId]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex items-center justify-center font-mono">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-gray">Assembling aggregated Secure Document Passport...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !passport) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 max-w-xl mx-auto space-y-6 text-center font-mono">
        <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 space-y-4">
          <AlertCircle className="w-10 h-10 mx-auto" />
          <h2 className="text-lg font-bold text-soft-white">Passport Generation Error</h2>
          <p className="text-xs text-muted-gray">{errorMsg || 'Unable to retrieve document passport.'}</p>
          <Link
            to="/app/vault"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-soft-white text-xs hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to My Vault</span>
          </Link>
        </div>
      </div>
    );
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getScoreBand = (score) => {
    if (score >= 90) return { label: 'EXCELLENT', color: 'text-emerald-400', border: 'border-emerald-500/40', bg: 'bg-emerald-500/10' };
    if (score >= 75) return { label: 'GOOD', color: 'text-electric-cyan', border: 'border-electric-cyan/40', bg: 'bg-electric-cyan/10' };
    if (score >= 50) return { label: 'NEEDS IMPROVEMENT', color: 'text-amber-400', border: 'border-amber-500/40', bg: 'bg-amber-500/10' };
    return { label: 'HIGH RISK', color: 'text-red-400', border: 'border-red-500/40', bg: 'bg-red-500/10' };
  };

  const band = getScoreBand(passport.score_card?.score || 100);

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 font-mono print:p-0 print:pt-4">
      {/* Top Header Actions */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to={`/app/vault/files/${passport.file_id}`}
          className="inline-flex items-center gap-2 text-xs text-muted-gray hover:text-electric-cyan transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to File Details</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            to={`/app/vault/files/${passport.file_id}/report`}
            className="px-4 py-2 rounded-xl bg-violet-accent/10 hover:bg-violet-accent/20 border border-violet-accent/40 text-violet-accent text-xs font-bold transition-all flex items-center gap-2"
          >
            <FileSearch className="w-4 h-4" />
            <span>Generate Security Report</span>
          </Link>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-electric-cyan/10 hover:bg-electric-cyan/20 border border-electric-cyan/30 text-electric-cyan text-xs font-bold transition-all flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Export Passport PDF</span>
          </button>
        </div>
      </div>

      {/* Main Passport Document Outer Wrapper */}
      <div className="relative p-6 sm:p-10 rounded-3xl bg-midnight-blue/90 border-2 border-electric-cyan/30 shadow-[0_0_60px_rgba(0,217,219,0.15)] space-y-8 overflow-hidden print:border-black print:bg-white print:text-black">
        
        {/* Background Seal Watermark Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-electric-cyan/5 rounded-full blur-3xl pointer-events-none print:hidden" />

        {/* Passport Header Stamp & Serial */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6 print:border-gray-300">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-[11px] font-bold mb-2">
              <Award className="w-3.5 h-3.5" />
              <span>OFFICIAL SECUREVAULT DOCUMENT PASSPORT</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight print:text-black">
              {passport.original_name}
            </h1>
            <span className="text-xs text-muted-gray font-mono block mt-1 print:text-gray-600">
              DOCUMENT UUID: <code className="text-electric-cyan font-bold print:text-black">{passport.document_uuid}</code>
            </span>
          </div>

          {/* Passport Serial Badge */}
          <div className="p-4 rounded-2xl bg-deep-navy border border-electric-cyan/30 text-center shrink-0 print:border-gray-400">
            <span className="text-[10px] text-muted-gray uppercase block tracking-widest print:text-gray-600">PASSPORT SERIAL</span>
            <span className="text-sm font-bold text-electric-cyan tracking-wider font-mono print:text-black">{passport.passport_id}</span>
          </div>
        </div>

        {/* 10-Stage Document Lifecycle View Widget */}
        {passport.lifecycle && passport.lifecycle.length > 0 && (
          <div className="p-5 rounded-2xl bg-deep-navy/70 border border-white/10 space-y-4 print:border-gray-300">
            <div className="flex items-center gap-2 text-soft-white font-bold text-xs uppercase tracking-wider print:text-black">
              <Layers className="w-4 h-4 text-electric-cyan" />
              <span>10-Stage Document Security Lifecycle Sequence</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {passport.lifecycle.map((step) => {
                const isComplete = step.status === 'COMPLETED';
                const isOptional = step.status === 'OPTIONAL';

                return (
                  <div
                    key={step.key}
                    className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 transition-all ${
                      isComplete
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : isOptional
                        ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                        : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-muted-gray">STEP {step.step}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                        isComplete ? 'bg-emerald-500/20 text-emerald-400' : isOptional ? 'bg-blue-500/20 text-blue-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {isComplete ? '✓ DONE' : isOptional ? 'OPTIONAL' : '⏳ PENDING'}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-soft-white text-xs print:text-black">{step.name}</h4>
                      <p className="text-[10px] text-muted-gray leading-tight print:text-gray-600 line-clamp-2 mt-0.5">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4 Pillars Matrix Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Pillar 1: Encryption & Container Specs */}
          <div className="p-5 rounded-2xl bg-deep-navy/80 border border-white/10 space-y-3 print:border-gray-300">
            <div className="flex items-center gap-2 text-electric-cyan font-bold text-xs uppercase border-b border-white/10 pb-2">
              <Lock className="w-4 h-4" />
              <span>Cryptographic Container Standard</span>
            </div>
            <div className="text-xs space-y-2 text-muted-gray print:text-gray-800">
              <div className="flex justify-between"><span>Cipher Algorithm:</span> <strong className="text-soft-white print:text-black">{passport.encryption_specs.cipher}</strong></div>
              <div className="flex justify-between"><span>Key Derivation:</span> <strong className="text-soft-white print:text-black">{passport.encryption_specs.kdf}</strong></div>
              <div className="flex justify-between"><span>Container Version:</span> <strong className="text-soft-white print:text-black">{passport.encryption_specs.format_version}</strong></div>
              <div className="flex justify-between"><span>Zero-Knowledge Mode:</span> <strong className="text-emerald-400 font-bold print:text-black">ACTIVE (100% Client-Side)</strong></div>
            </div>
          </div>

          {/* Pillar 2: SHA-256 Integrity Fingerprint */}
          <div className="p-5 rounded-2xl bg-deep-navy/80 border border-white/10 space-y-3 print:border-gray-300">
            <div className="flex items-center gap-2 text-electric-cyan font-bold text-xs uppercase border-b border-white/10 pb-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>SHA-256 Content Integrity Digest</span>
            </div>
            <div className="text-xs space-y-2 text-muted-gray print:text-gray-800">
              <div>
                <span className="block text-[10px] uppercase text-muted-gray mb-1">SHA-256 Fingerprint:</span>
                <code className="text-[11px] font-bold text-electric-cyan break-all block print:text-black">
                  {passport.integrity.sha256_hash || 'Initializing...'}
                </code>
              </div>
              <div className="flex justify-between pt-1">
                <span>Integrity Status:</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase border ${
                  passport.integrity.status === 'VERIFIED'
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : passport.integrity.status === 'TAMPERED_WARNING'
                    ? 'bg-red-500/20 border-red-500/40 text-red-400'
                    : 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                }`}>
                  {passport.integrity.status}
                </span>
              </div>
            </div>
          </div>

          {/* Pillar 3: RSA-2048 Digital Signature */}
          <div className="p-5 rounded-2xl bg-deep-navy/80 border border-white/10 space-y-3 print:border-gray-300">
            <div className="flex items-center gap-2 text-violet-accent font-bold text-xs uppercase border-b border-white/10 pb-2">
              <KeyRound className="w-4 h-4" />
              <span>RSA Digital Signature &amp; Authorship</span>
            </div>
            <div className="text-xs space-y-2 text-muted-gray print:text-gray-800">
              <div className="flex justify-between"><span>Signature Status:</span> <strong className="text-soft-white print:text-black">{passport.digital_signature.status}</strong></div>
              {passport.digital_signature.has_digital_signature ? (
                <>
                  <div className="flex justify-between"><span>Signer:</span> <strong className="text-violet-accent print:text-black">{passport.digital_signature.latest_signer}</strong></div>
                  <div className="flex justify-between"><span>Public Key Fingerprint:</span> <strong className="text-soft-white text-[10px] print:text-black">{passport.digital_signature.public_key_fingerprint}</strong></div>
                </>
              ) : (
                <div className="p-2 rounded bg-white/5 text-[11px] text-muted-gray italic">
                  No digital signature attached. Recommended for Highly Confidential files.
                </div>
              )}
            </div>
          </div>

          {/* Pillar 4: Sensitive Data Scanner & Policy */}
          <div className="p-5 rounded-2xl bg-deep-navy/80 border border-white/10 space-y-3 print:border-gray-300">
            <div className="flex items-center gap-2 text-electric-cyan font-bold text-xs uppercase border-b border-white/10 pb-2">
              <FileSearch className="w-4 h-4" />
              <span>Security Policy &amp; Scanner Audit</span>
            </div>
            <div className="text-xs space-y-2 text-muted-gray print:text-gray-800">
              <div className="flex justify-between"><span>Applied Policy:</span> <strong className="text-electric-cyan uppercase font-bold print:text-black">{passport.security_policy}</strong></div>
              <div className="flex justify-between"><span>PII Findings Count:</span> <strong className="text-soft-white font-bold print:text-black">{passport.scanner.findings_count} Items</strong></div>
              <div className="flex justify-between"><span>Scan Audit Status:</span> <strong className="text-emerald-400 font-bold print:text-black">{passport.scanner.status}</strong></div>
            </div>
          </div>

        </div>

        {/* Security Score Breakdown Card */}
        <div className="p-6 rounded-2xl bg-deep-navy border border-electric-cyan/20 space-y-4 print:border-gray-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-xl font-bold font-mono ${band.border} ${band.bg} ${band.color}`}>
                {passport.score_card?.score || 100}
              </div>
              <div>
                <span className="text-[10px] text-muted-gray uppercase block tracking-wider">AGGREGATED SECURITY RISK SCORE</span>
                <span className={`text-sm font-extrabold uppercase ${band.color}`}>
                  {band.label} BAND
                </span>
              </div>
            </div>

            <div className="text-xs text-muted-gray text-right font-mono">
              <div>Active Shares: <strong className="text-soft-white">{passport.sharing.active_share_count}</strong></div>
              <div>Unresolved Alerts: <strong className="text-soft-white">{passport.active_warnings.length}</strong></div>
            </div>
          </div>

          {/* Positive / Negative Audit Factor Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="space-y-1">
              <span className="text-[11px] font-bold text-emerald-400 block uppercase">Positive Security Factors:</span>
              <ul className="space-y-1 text-muted-gray">
                {passport.score_card?.positive_factors?.map((fac, idx) => (
                  <li key={idx} className="flex items-center gap-1.5 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{fac}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-bold text-red-400 block uppercase">Security Risk Penalties:</span>
              {passport.score_card?.negative_factors?.length > 0 ? (
                <ul className="space-y-1 text-muted-gray">
                  {passport.score_card.negative_factors.map((fac, idx) => (
                    <li key={idx} className="flex items-center gap-1.5 text-[11px] text-red-400">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span>{fac}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[11px] text-muted-gray italic">No security penalties detected against this document.</p>
              )}
            </div>
          </div>
        </div>

        {/* Passport Footer & Official Timestamps */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[11px] text-muted-gray font-mono print:border-gray-300 print:text-black">
          <div>
            <div>FILE SIZE: {formatFileSize(passport.file_size_bytes)} ({passport.file_size_bytes} bytes)</div>
            <div>CREATED AT: {new Date(passport.created_at).toLocaleString()}</div>
          </div>

          <div className="text-right sm:text-right">
            <div>PASSPORT GENERATED: {new Date().toLocaleString()}</div>
            <div className="text-electric-cyan font-bold print:text-black">SECUREVAULT AGGREGATED METADATA SEAL</div>
          </div>
        </div>

      </div>
    </div>
  );
}
