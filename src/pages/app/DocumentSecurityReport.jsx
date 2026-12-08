import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileText,
  Printer,
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  Award,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Lock,
  KeyRound,
  FileCheck,
  Share2,
  Clock,
  ScanLine,
} from 'lucide-react';
import { getDocumentReportApi } from '../../lib/api';

export default function DocumentSecurityReport() {
  const { fileId } = useParams();
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function fetchReport() {
      if (!fileId) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getDocumentReportApi(fileId);
        setReport(data);
      } catch (err) {
        setErrorMsg(err.message || 'Failed to generate document security report.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchReport();
  }, [fileId]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-28 pb-16 flex items-center justify-center font-mono">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-2 border-violet-accent/40 border-t-violet-accent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-gray">Generating official document security report...</p>
        </div>
      </div>
    );
  }

  if (errorMsg || !report) {
    return (
      <div className="min-h-screen pt-28 pb-16 px-4 max-w-xl mx-auto space-y-6 text-center font-mono">
        <div className="p-8 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 space-y-4">
          <AlertTriangle className="w-10 h-10 mx-auto" />
          <h2 className="text-lg font-bold text-soft-white">Report Generation Failed</h2>
          <p className="text-xs text-muted-gray">{errorMsg || 'Unable to generate document report.'}</p>
          <Link
            to="/app/vault"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-soft-white text-xs hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Vault</span>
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

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 font-mono print:p-0 print:pt-2">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to={`/app/vault/files/${report.file_id}/passport`}
          className="inline-flex items-center gap-2 text-xs text-muted-gray hover:text-electric-cyan transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Document Passport</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-accent to-electric-cyan text-deep-navy font-extrabold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(139,61,255,0.3)] hover:scale-105 transition-all"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save Report PDF</span>
        </button>
      </div>

      {/* Main Report Container */}
      <div className="p-8 sm:p-12 rounded-3xl bg-midnight-blue/95 border-2 border-violet-accent/30 shadow-[0_0_50px_rgba(139,61,255,0.15)] space-y-8 print:border-black print:bg-white print:text-black">
        
        {/* Certificate Header Banner */}
        <div className="border-b-2 border-violet-accent/30 pb-6 space-y-3 print:border-gray-400">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-violet-accent/20 border border-violet-accent/40 flex items-center justify-center text-violet-accent print:border-black">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-violet-accent uppercase tracking-widest block print:text-black">
                  CONFIDENTIAL AUDIT REPORT
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white print:text-black">
                  Document Security &amp; Audit Report
                </h1>
              </div>
            </div>

            <div className="text-right font-mono text-xs">
              <span className="text-muted-gray block print:text-gray-600">REPORT ID</span>
              <span className="font-bold text-electric-cyan print:text-black">REP-{report.passport_id}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] leading-relaxed print:border-gray-300 print:text-black">
            <strong>Security Disclaimer:</strong> This official report aggregates verified document security posture metadata. Private keys, account passwords, and unencrypted raw document contents are strictly excluded from this document for zero-trust compliance.
          </div>
        </div>

        {/* 1. Document Identification Matrix */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-soft-white flex items-center gap-2 uppercase tracking-wider print:text-black">
            <Award className="w-4 h-4 text-electric-cyan" />
            <span>1. Document Identification &amp; Metadata</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-deep-navy/70 border border-white/10 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">FILE NAME</span>
              <span className="font-bold text-soft-white truncate block print:text-black">{report.original_name}</span>
            </div>
            <div className="p-3 rounded-xl bg-deep-navy/70 border border-white/10 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">FILE SIZE</span>
              <span className="font-bold text-soft-white block print:text-black">{formatFileSize(report.file_size_bytes)}</span>
            </div>
            <div className="p-3 rounded-xl bg-deep-navy/70 border border-white/10 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">SECURITY POLICY</span>
              <span className="font-bold text-electric-cyan block print:text-black">{report.security_policy}</span>
            </div>
            <div className="p-3 rounded-xl bg-deep-navy/70 border border-white/10 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">SECURITY SCORE</span>
              <span className="font-bold text-emerald-400 block print:text-black">{report.score_card?.score}/100 ({report.score_card?.band})</span>
            </div>
          </div>
        </div>

        {/* 2. Cryptographic Specifications & Integrity */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-soft-white flex items-center gap-2 uppercase tracking-wider print:text-black">
            <Lock className="w-4 h-4 text-violet-accent" />
            <span>2. Cryptographic Specifications &amp; Integrity Digest</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-deep-navy/70 border border-white/10 space-y-1.5 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">CONTAINER &amp; ENCRYPTION CIPHER</span>
              <p className="font-bold text-soft-white print:text-black">
                {report.encryption_specs?.cipher} &bull; {report.encryption_specs?.kdf} (Zero-Knowledge Architecture)
              </p>
              <span className="text-[11px] text-muted-gray block">Format Version: {report.encryption_specs?.format_version}</span>
            </div>
            <div className="p-4 rounded-xl bg-deep-navy/70 border border-white/10 space-y-1.5 print:border-gray-300">
              <span className="text-[10px] text-muted-gray block">SHA-256 CONTENT FINGERPRINT DIGEST</span>
              <p className="font-mono text-[11px] text-electric-cyan font-bold break-all print:text-black">
                {report.integrity?.sha256_hash || 'SHA-256 Fingerprint Pending'}
              </p>
              <span className="text-[11px] text-muted-gray block">Integrity Status: {report.integrity?.status}</span>
            </div>
          </div>
        </div>

        {/* 3. 10-Stage Visual Lifecycle Sequence */}
        {report.lifecycle && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-soft-white flex items-center gap-2 uppercase tracking-wider print:text-black">
              <Layers className="w-4 h-4 text-electric-cyan" />
              <span>3. 10-Stage Document Security Lifecycle Sequence</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              {report.lifecycle.map((st) => {
                const isDone = st.status === 'COMPLETED';
                const isOpt = st.status === 'OPTIONAL';
                return (
                  <div
                    key={st.key}
                    className={`p-2.5 rounded-xl border flex flex-col justify-between space-y-1 ${
                      isDone ? 'bg-emerald-500/10 border-emerald-500/30' : isOpt ? 'bg-blue-500/10 border-blue-500/30' : 'bg-amber-500/10 border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-bold">
                      <span className="text-muted-gray">STEP {st.step}</span>
                      <span className={isDone ? 'text-emerald-400' : isOpt ? 'text-blue-300' : 'text-amber-300'}>
                        {isDone ? '✓ DONE' : isOpt ? 'OPTIONAL' : '⏳ PENDING'}
                      </span>
                    </div>
                    <span className="font-bold text-soft-white text-[11px] block print:text-black">{st.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. Digital Signatures & PII Scanner Findings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-deep-navy/70 border border-white/10 space-y-2 print:border-gray-300">
            <h4 className="font-bold text-soft-white flex items-center gap-1.5 print:text-black">
              <KeyRound className="w-4 h-4 text-neon-blue" />
              <span>Digital Signature Posture</span>
            </h4>
            <p className="text-muted-gray text-[11px]">
              Status: <strong className="text-soft-white print:text-black">{report.digital_signature?.status}</strong>
            </p>
            {report.digital_signature?.has_digital_signature && (
              <div className="space-y-1 text-[11px] text-muted-gray">
                <p>Signer: <strong className="text-electric-cyan">{report.digital_signature.latest_signer}</strong></p>
                <p>Algorithm: {report.digital_signature.algorithm}</p>
                <p>Key FP: {report.digital_signature.public_key_fingerprint}</p>
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-deep-navy/70 border border-white/10 space-y-2 print:border-gray-300">
            <h4 className="font-bold text-soft-white flex items-center gap-1.5 print:text-black">
              <ScanLine className="w-4 h-4 text-orange-400" />
              <span>Sensitive PII Data Findings</span>
            </h4>
            <p className="text-muted-gray text-[11px]">
              Scanner Status: <strong className="text-soft-white print:text-black">{report.scanner?.status}</strong>
            </p>
            <p className="text-[11px] text-muted-gray">
              Detected Items: <strong className="text-orange-400">{report.scanner?.findings_count}</strong>
            </p>
          </div>
        </div>

        {/* 5. Sharing Center & Access Governance */}
        <div className="p-4 rounded-xl bg-deep-navy/70 border border-white/10 space-y-2 text-xs print:border-gray-300">
          <h4 className="font-bold text-soft-white flex items-center gap-1.5 print:text-black">
            <Share2 className="w-4 h-4 text-green-400" />
            <span>Sharing Center Governance</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-muted-gray">
            <p>Active Share Links: <strong className="text-soft-white">{report.sharing?.active_share_count}</strong></p>
            <p>Expiring Shares: <strong className="text-amber-400">{report.sharing?.expiring_share_count}</strong></p>
            <p>Total Created: <strong className="text-soft-white">{report.sharing?.total_shares_created}</strong></p>
          </div>
        </div>

        {/* 6. Recommendations */}
        {report.score_card?.structured_recommendations?.length > 0 && (
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-amber-300 uppercase tracking-wider print:text-black">
              Actionable Remediation Recommendations
            </h4>
            <div className="space-y-2">
              {report.score_card.structured_recommendations.map((rec) => (
                <div key={rec.id} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
                  <strong className="block text-amber-300">{rec.title}</strong>
                  <p className="text-[11px] leading-relaxed text-amber-200/90">{rec.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Audit Stamp */}
        <div className="pt-6 border-t border-white/10 text-center text-[10px] text-muted-gray space-y-1 print:border-gray-400 print:text-gray-600">
          <p>SecureVault Platform &bull; Official Cryptographic Document Audit Report</p>
          <p>Generated at {new Date().toLocaleString()} for Document ID #{report.file_id}</p>
        </div>
      </div>
    </div>
  );
}
