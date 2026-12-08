import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  X,
  Eye,
  Scissors,
  Lock,
  Info,
  Mail,
  Phone,
  CreditCard,
  Key,
  Lock as SecretIcon,
  FileText,
} from 'lucide-react';
import { scanFileApi, redactFileApi } from '../lib/api';

export default function SensitiveScannerModal({ file, onClose, onProceedEncryption, onRedactedFileReady }) {
  const [isScanning, setIsScanning] = useState(true);
  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);

  // Redaction Selection State
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isRedacting, setIsRedacting] = useState(false);
  const [redactError, setRedactError] = useState(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    if (!file) return;
    runScan();
  }, [file]);

  const runScan = async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const result = await scanFileApi(file);
      setScanResult(result);
      if (result.supported && result.category_counts) {
        // Pre-select categories with counts > 0
        const activeCats = Object.keys(result.category_counts).filter((cat) => result.category_counts[cat] > 0);
        setSelectedCategories(activeCats);
      }
    } catch (err) {
      setScanError(err.message || 'Scan failed.');
    } finally {
      setIsScanning(false);
    }
  };

  const toggleCategory = (cat) => {
    if (selectedCategories.includes(cat)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const handleConfirmRedaction = async () => {
    if (selectedCategories.length === 0) return;
    setIsRedacting(true);
    setRedactError(null);

    try {
      const { blob, filename } = await redactFileApi(file, selectedCategories);
      const redactedFile = new File([blob], filename, { type: file.type || 'text/plain' });

      onRedactedFileReady(redactedFile);
      onClose();
    } catch (err) {
      setRedactError(err.message || 'Redaction failed.');
    } finally {
      setIsRedacting(false);
    }
  };

  const categoryIcons = {
    email: <Mail className="w-4 h-4 text-electric-cyan" />,
    phone: <Phone className="w-4 h-4 text-neon-blue" />,
    id_number: <FileText className="w-4 h-4 text-amber-400" />,
    credit_card: <CreditCard className="w-4 h-4 text-emerald-400" />,
    api_key: <Key className="w-4 h-4 text-violet-accent" />,
    secret: <SecretIcon className="w-4 h-4 text-red-400" />,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/85 backdrop-blur-md">
      <div className="w-full max-w-2xl p-6 sm:p-8 rounded-2xl bg-midnight-blue border border-electric-cyan/30 shadow-[0_0_50px_rgba(0,217,219,0.2)] space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-soft-white tracking-tight">Pre-Encryption Sensitive Data Scanner</h3>
              <p className="text-xs font-mono text-muted-gray">{file?.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-muted-gray hover:text-soft-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Loading State */}
        {isScanning && (
          <div className="p-12 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-muted-gray">Scanning document for emails, phone numbers, ID numbers, credit cards, API keys & secrets...</p>
          </div>
        )}

        {/* Scan Error */}
        {scanError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{scanError}</span>
          </div>
        )}

        {/* Scan Result */}
        {!isScanning && scanResult && (
          <div className="space-y-6">
            {/* Heuristics Disclaimer Banner */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono flex items-center gap-2.5">
              <Info className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{scanResult.disclaimer}</span>
            </div>

            {/* Unsupported Format Callout */}
            {!scanResult.supported ? (
              <div className="p-5 rounded-2xl bg-deep-navy/80 border border-white/10 space-y-4 text-center">
                <FileText className="w-8 h-8 text-muted-gray mx-auto" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-soft-white">Unsupported File Format for Content Scanning</h4>
                  <p className="text-xs text-muted-gray">{scanResult.message}</p>
                </div>
                <button
                  onClick={() => {
                    onProceedEncryption();
                    onClose();
                  }}
                  className="px-6 py-3 rounded-xl bg-electric-cyan text-deep-navy font-mono font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,217,219,0.3)] hover:scale-105 transition-all"
                >
                  Proceed with Normal Encryption
                </button>
              </div>
            ) : (
              <>
                {/* Findings Breakdown Grid */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-muted-gray uppercase tracking-wider">Detected Categories ({scanResult.total_matches} Total Matches)</span>
                    <button
                      type="button"
                      onClick={() => setShowReview(!showReview)}
                      className="text-electric-cyan hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{showReview ? 'Hide Masked Findings' : 'Review Masked Findings'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
                    {Object.entries(scanResult.category_counts).map(([cat, count]) => (
                      <div
                        key={cat}
                        onClick={() => count > 0 && toggleCategory(cat)}
                        className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          count > 0
                            ? selectedCategories.includes(cat)
                              ? 'bg-electric-cyan/15 border-electric-cyan text-soft-white shadow-[0_0_10px_rgba(0,217,219,0.2)]'
                              : 'bg-midnight-blue border-white/15 text-muted-gray hover:border-electric-cyan/40'
                            : 'bg-deep-navy/40 border-white/5 text-muted-gray/40 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {categoryIcons[cat]}
                          <span className="capitalize text-[11px]">{cat.replace('_', ' ')}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          count > 0 ? 'bg-electric-cyan text-deep-navy' : 'bg-white/5 text-muted-gray/40'
                        }`}>
                          {count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Masked Findings List Review */}
                {showReview && scanResult.matches.length > 0 && (
                  <div className="p-4 rounded-xl bg-deep-navy border border-white/10 space-y-2 max-h-40 overflow-y-auto">
                    <span className="text-[11px] font-mono text-muted-gray uppercase block">Masked Sensitive Items:</span>
                    <div className="space-y-1">
                      {scanResult.matches.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs font-mono text-muted-gray p-1.5 rounded bg-midnight-blue/50">
                          <span className="text-electric-cyan uppercase text-[10px] font-bold">{item.category}:</span>
                          <span className="text-soft-white font-bold">{item.masked_preview}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Redaction Error */}
                {redactError && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{redactError}</span>
                  </div>
                )}

                {/* Post-Scan Actions */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onProceedEncryption();
                      onClose();
                    }}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-deep-navy hover:bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-xs font-bold uppercase transition-all"
                  >
                    Encrypt Original File Normally
                  </button>

                  {scanResult.total_matches > 0 && (
                    <button
                      type="button"
                      disabled={isRedacting || selectedCategories.length === 0}
                      onClick={handleConfirmRedaction}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,61,255,0.4)] hover:shadow-[0_0_30px_rgba(139,61,255,0.7)] transition-all disabled:opacity-50"
                    >
                      {isRedacting ? (
                        <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Scissors className="w-4 h-4" />
                      )}
                      <span>Redact {selectedCategories.length} Category(ies) First</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
