import React, { useState, useEffect } from 'react';
import {
  Shield,
  Clock,
  Lock,
  Unlock,
  Share2,
  Trash2,
  AlertCircle,
  ShieldAlert,
  Cpu,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import { getAuditLogsApi } from '../../lib/api';

export default function SecurityActivity() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function fetchLogs() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getAuditLogsApi();
        setLogs(data);
      } catch (err) {
        setErrorMsg(err.message || 'Failed to fetch audit activity logs.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchLogs();
  }, []);

  const getActionIcon = (action) => {
    if (action.includes('LOCKOUT')) return <ShieldAlert className="w-4 h-4 text-red-400" />;
    if (action.includes('FAILED') || action.includes('WRONG') || action.includes('TAMPER'))
      return <AlertCircle className="w-4 h-4 text-amber-400" />;
    if (action.includes('ENCRYPT')) return <Lock className="w-4 h-4 text-electric-cyan" />;
    if (action.includes('DECRYPT')) return <Unlock className="w-4 h-4 text-violet-accent" />;
    if (action.includes('SHARE')) return <Share2 className="w-4 h-4 text-neon-blue" />;
    if (action.includes('DELETE')) return <Trash2 className="w-4 h-4 text-red-400" />;
    return <Shield className="w-4 h-4 text-emerald-400" />;
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)]">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-3">
          <Clock className="w-3.5 h-3.5" />
          <span>IMMUTABLE AUDIT TRAIL</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
          Security Activity Log
        </h1>
        <p className="text-xs sm:text-sm text-muted-gray mt-1">
          Chronological security audit trail of all authentication, encryption, vault, and rate limiting events.
        </p>
      </div>

      {/* Online vs Offline Security Copy Distinction Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/40 border border-electric-cyan/30 space-y-4">
        <h3 className="text-sm font-mono font-bold text-soft-white uppercase tracking-wider flex items-center gap-2">
          <Shield className="w-4 h-4 text-electric-cyan" />
          Security Architecture: Online Rate Limiting vs. Offline File Resistance
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          {/* Online API Rate Limiting */}
          <div className="p-4 rounded-xl bg-deep-navy/80 border border-electric-cyan/20 space-y-2">
            <div className="flex items-center gap-2 text-electric-cyan font-bold">
              <Globe className="w-4 h-4" />
              <span>1. Online Account Protection (API Rate Limiting)</span>
            </div>
            <p className="text-muted-gray leading-relaxed">
              Protects API endpoints against online credential stuffing. 5 consecutive failed login attempts trigger an immediate <strong className="text-soft-white">15-minute temporary IP/account lockout</strong>.
            </p>
          </div>

          {/* Offline Argon2id Resistance */}
          <div className="p-4 rounded-xl bg-deep-navy/80 border border-violet-accent/30 space-y-2">
            <div className="flex items-center gap-2 text-violet-accent font-bold">
              <Cpu className="w-4 h-4" />
              <span>2. Offline File Resistance (Argon2id KDF)</span>
            </div>
            <p className="text-muted-gray leading-relaxed">
              Protects downloaded <code className="text-electric-cyan font-mono">.svault</code> containers against offline GPU cracking. Requires <strong className="text-soft-white">64 MB RAM &amp; 3 iterations</strong> per guess, rendering brute-force mathematically futile.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3">
          <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-muted-gray">Loading audit timeline...</p>
        </div>
      ) : logs.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3">
          <Clock className="w-8 h-8 text-muted-gray mx-auto" />
          <h3 className="text-base font-bold text-soft-white">No security logs recorded yet</h3>
          <p className="text-xs text-muted-gray">Actions taken on your account will appear in this timeline.</p>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-midnight-blue/50 border border-white/10 space-y-4">
          <div className="relative border-l-2 border-electric-cyan/20 ml-4 pl-6 space-y-6">
            {logs.map((log) => (
              <div key={log.id} className="relative group">
                {/* Timeline Node */}
                <div className="absolute -left-[31px] top-1 w-6 h-6 rounded-full bg-deep-navy border border-electric-cyan/40 flex items-center justify-center">
                  {getActionIcon(log.action)}
                </div>

                <div className="p-4 rounded-xl bg-deep-navy/80 border border-white/5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`font-mono font-bold text-xs uppercase ${log.action.includes('LOCKOUT') ? 'text-red-400' : log.action.includes('FAILED') ? 'text-amber-400' : 'text-electric-cyan'}`}>
                      {log.action}
                    </span>
                    <span className="text-[11px] font-mono text-muted-gray">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-soft-white font-mono">{log.details || log.resource_type || 'Security event logged'}</p>

                  <div className="text-[10px] font-mono text-muted-gray pt-1 flex items-center gap-4">
                    <span>IP: {log.ip_address || '127.0.0.1'}</span>
                    <span>Target: {log.resource_type || 'System'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
