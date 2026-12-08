import React from 'react';
import {
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Download,
  RefreshCw,
  Cpu,
  ShieldCheck,
  FileCheck,
  Zap,
} from 'lucide-react';

/**
 * ProcessingStateViewer Component
 *
 * Renders animated processing states for Encrypt, Decrypt, and Quick Process workflows.
 * States:
 *   - 'idle'
 *   - 'uploading'
 *   - 'validating'
 *   - 'encrypting'
 *   - 'decrypting'
 *   - 'success'
 *   - 'error'
 */
export default function ProcessingStateViewer({
  currentState,
  uploadProgress = 0,
  resultBlob = null,
  resultFilename = '',
  errorMessage = null,
  onReset = null,
  onDownload = null,
}) {
  if (currentState === 'idle') return null;

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/90 backdrop-blur-xl border border-electric-cyan/30 shadow-[0_0_40px_rgba(7,26,43,0.9)] animate-in fade-in duration-300 space-y-6">

      {/* STATE: Uploading */}
      {currentState === 'uploading' && (
        <div className="text-center space-y-4 py-6">
          <div className="w-14 h-14 rounded-2xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan mx-auto animate-bounce">
            <Zap className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-soft-white font-mono">Uploading File Payload</h3>
            <p className="text-xs text-muted-gray mt-1">Transmitting file to isolated processing memory...</p>
          </div>

          <div className="max-w-md mx-auto space-y-1.5">
            <div className="flex justify-between text-xs font-mono text-electric-cyan">
              <span>Transferring...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-deep-navy overflow-hidden border border-white/10">
              <div
                className="h-full bg-gradient-to-r from-electric-cyan to-neon-blue transition-all duration-300 shadow-[0_0_10px_rgba(0,217,219,0.8)]"
                style={{ width: `${Math.max(uploadProgress, 10)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* STATE: Validating */}
      {currentState === 'validating' && (
        <div className="text-center space-y-4 py-6">
          <div className="w-14 h-14 rounded-2xl bg-violet-accent/10 border border-violet-accent/30 flex items-center justify-center text-violet-accent mx-auto animate-spin">
            <Cpu className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-soft-white font-mono">Validating Container & Sanity Checks</h3>
            <p className="text-xs text-muted-gray mt-1">Running zero-knowledge memory validation & header inspection...</p>
          </div>
        </div>
      )}

      {/* STATE: Encrypting */}
      {currentState === 'encrypting' && (
        <div className="text-center space-y-5 py-6">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-electric-cyan/30 border-t-electric-cyan animate-spin" />
            <div className="w-14 h-14 rounded-2xl bg-electric-cyan/20 border border-electric-cyan/50 flex items-center justify-center text-electric-cyan shadow-[0_0_20px_rgba(0,217,219,0.6)] animate-pulse">
              <Lock className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-soft-white font-mono">
              Argon2id KDF + AES-256-GCM Encrypting...
            </h3>
            <p className="text-xs font-mono text-electric-cyan mt-1">
              Deriving key (64 MB Memory, 3 Iterations, 4 Threads) & Packing .svault
            </p>
          </div>
        </div>
      )}

      {/* STATE: Decrypting */}
      {currentState === 'decrypting' && (
        <div className="text-center space-y-5 py-6">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-violet-accent/30 border-t-violet-accent animate-spin" />
            <div className="w-14 h-14 rounded-2xl bg-violet-accent/20 border border-violet-accent/50 flex items-center justify-center text-violet-accent shadow-[0_0_20px_rgba(139,61,255,0.6)] animate-pulse">
              <Unlock className="w-8 h-8" />
            </div>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-soft-white font-mono">
              Decrypting AES-256-GCM Payload...
            </h3>
            <p className="text-xs font-mono text-violet-accent mt-1">
              Verifying 16-byte GCM Tag & Unpacking Container
            </p>
          </div>
        </div>
      )}

      {/* STATE: Success */}
      {currentState === 'success' && (
        <div className="text-center space-y-6 py-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto shadow-[0_0_30px_rgba(16,185,129,0.4)]">
            <ShieldCheck className="w-9 h-9" />
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-soft-white tracking-tight">Processing Complete!</h3>
            <p className="text-xs font-mono text-muted-gray mt-1">
              File processed successfully. Temporary memory buffer purged.
            </p>
          </div>

          {resultFilename && (
            <div className="p-3.5 rounded-xl bg-deep-navy/80 border border-emerald-500/30 text-xs font-mono text-emerald-400 flex items-center justify-center gap-2 max-w-md mx-auto truncate">
              <FileCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">{resultFilename}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {onDownload && (
              <button
                onClick={onDownload}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(0,217,219,0.4)] hover:shadow-[0_0_30px_rgba(0,217,219,0.7)] hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Processed File</span>
              </button>
            )}

            {onReset && (
              <button
                onClick={onReset}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-muted-gray hover:text-soft-white font-mono text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Process Another File</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* STATE: Error */}
      {currentState === 'error' && (
        <div className="text-center space-y-6 py-4">
          <div className="w-16 h-16 rounded-2xl bg-red-500/20 border border-red-500/40 flex items-center justify-center text-red-400 mx-auto shadow-[0_0_30px_rgba(239,68,68,0.4)]">
            <AlertCircle className="w-9 h-9" />
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-red-400 tracking-tight">Processing Failed</h3>
            <p className="text-xs font-mono text-muted-gray mt-1.5 max-w-md mx-auto leading-relaxed">
              {errorMessage || 'An error occurred during file processing. Any temporary files have been verifiably deleted.'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-deep-navy/80 border border-white/10 text-left text-xs font-mono text-muted-gray space-y-1.5 max-w-md mx-auto">
            <div className="text-soft-white font-bold flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-electric-cyan" /> Retry Guidance:
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] pl-1">
              <li>Check that your file size is under 50 MB.</li>
              <li>Verify your file encryption password is typed correctly.</li>
              <li>Ensure the file container has not been corrupted or altered.</li>
            </ul>
          </div>

          {onReset && (
            <button
              onClick={onReset}
              className="px-6 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 font-mono text-xs font-bold transition-all inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Processing</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
