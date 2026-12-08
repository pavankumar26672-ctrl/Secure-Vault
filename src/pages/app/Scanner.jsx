import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Search,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Upload,
  FileText,
  Zap,
} from 'lucide-react';
import { scanDataApi } from '../../lib/api';

export default function Scanner() {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!text && !file) {
      setErrorMsg('Please enter text or upload a file to scan.');
      return;
    }

    setIsScanning(true);
    setErrorMsg(null);
    setScanResult(null);

    try {
      const res = await scanDataApi(text || null, file || null);
      setScanResult(res);
    } catch (err) {
      setErrorMsg(err.message || 'Scanning failed.');
    } finally {
      setIsScanning(false);
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'CRITICAL': return 'text-red-400 border-red-500/40 bg-red-500/10';
      case 'HIGH':     return 'text-orange-400 border-orange-500/40 bg-orange-500/10';
      case 'MEDIUM':   return 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10';
      default:         return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-4">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>PII & SECRETS VULNERABILITY SCANNER</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-soft-white tracking-tight">
          Sensitive Data Scanner
        </h1>
        <p className="mt-2 text-muted-gray max-w-2xl mx-auto text-sm sm:text-base">
          Scan text files or code for unencrypted PII, credit cards, SSNs, AWS secrets, and API tokens before transmitting.
        </p>
      </div>

      <form onSubmit={handleScan} className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-electric-cyan/20 space-y-6">
        {/* Input options */}
        <div>
          <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
            Paste Text or Code to Audit
          </label>
          <textarea
            rows={5}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (file) setFile(null);
            }}
            placeholder="Paste code, configuration files, or document text here..."
            className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white placeholder-muted-gray/50 font-mono text-xs focus:outline-none focus:border-electric-cyan"
          />
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <div className="flex items-center gap-3">
            <label className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-electric-cyan/40 text-xs font-mono text-muted-gray hover:text-soft-white cursor-pointer transition-all flex items-center gap-2">
              <Upload className="w-4 h-4 text-electric-cyan" />
              <span>{file ? file.name : 'Or Upload File'}</span>
              <input
                type="file"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setFile(e.target.files[0]);
                    setText('');
                  }
                }}
                className="hidden"
              />
            </label>
            {file && (
              <span className="text-xs font-mono text-electric-cyan">File selected</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isScanning || (!text && !file)}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(0,217,219,0.4)] hover:shadow-[0_0_25px_rgba(0,217,219,0.7)] transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isScanning ? (
              <div className="w-4 h-4 border-2 border-deep-navy/40 border-t-deep-navy rounded-full animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            <span>Scan For Vulnerabilities</span>
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Results */}
      {scanResult && (
        <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-white/10 space-y-6">
          {/* Header Score Meter */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-xl bg-deep-navy/80 border border-white/10">
            <div>
              <span className="text-[11px] font-mono text-muted-gray uppercase block">Audit Risk Classification</span>
              <div className="flex items-center gap-3 mt-1">
                <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${getRiskColor(scanResult.overall_risk)}`}>
                  {scanResult.overall_risk} RISK
                </span>
                <span className="text-sm font-mono text-soft-white font-bold">
                  Score: {scanResult.risk_score} / 100
                </span>
              </div>
            </div>

            <Link
              to="/app/encrypt"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(0,217,219,0.4)]"
            >
              <Lock className="w-4 h-4" />
              <span>Encrypt Document Now</span>
            </Link>
          </div>

          <p className="text-xs font-mono text-muted-gray leading-relaxed p-4 rounded-xl bg-white/5 border border-white/5">
            {scanResult.recommendation}
          </p>

          {/* Findings Table */}
          <div>
            <h4 className="text-xs font-mono font-bold text-soft-white uppercase tracking-wider mb-3">
              Detected Sensitive Data ({scanResult.total_findings})
            </h4>

            {scanResult.findings.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-deep-navy/30 border border-white/5 text-emerald-400 text-xs font-mono flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                <span>Clean Scan: No sensitive PII or credentials detected.</span>
              </div>
            ) : (
              <div className="space-y-2">
                {scanResult.findings.map((f, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-deep-navy/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getRiskColor(f.severity)}`}>
                        {f.severity}
                      </span>
                      <div>
                        <span className="text-soft-white font-bold">{f.rule_name}</span>
                        <span className="text-muted-gray text-[11px] block">Line {f.line_number} • {f.category}</span>
                      </div>
                    </div>
                    <div className="text-electric-cyan text-xs font-mono bg-midnight-blue px-3 py-1 rounded border border-white/5">
                      {f.snippet_masked}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
