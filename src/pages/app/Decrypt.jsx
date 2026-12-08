import React, { useState } from 'react';
import {
  Unlock,
  Upload,
  Eye,
  EyeOff,
  FileSearch,
  Layers,
  Info,
  Globe,
  Cpu,
} from 'lucide-react';
import ProcessingStateViewer from '../../components/ProcessingStateViewer';
import { inspectSvaultHeaderApi, decryptFileApi } from '../../lib/api';
import { decryptFileClientSide } from '../../lib/crypto_zk';

export default function Decrypt() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [processingMode, setProcessingMode] = useState('server'); // 'server' | 'zk'

  const handleModeChange = (newMode) => {
    setProcessingMode(newMode);
    // Re-run header inspection when mode changes and a file is already loaded
    if (file) {
      setHeaderInfo(null);
      if (newMode === 'server') {
        inspectSvaultHeaderApi(file)
          .then((h) => setHeaderInfo(h))
          .catch((err) => {
            const msg = err.message || '';
            if (msg.toLowerCase().includes('magic') || msg.toLowerCase().includes('invalid') || err.status === 400) {
              setHeaderInfo({ _error: 'This file was encrypted in Zero-Knowledge mode — switch to ZK mode to decrypt it, or it may be corrupted.' });
            } else {
              setHeaderInfo({ _error: msg || 'Could not read container header.' });
            }
          });
      } else {
        setHeaderInfo(null); // ZK mode — no server inspect
      }
    }
  };
  // States: 'idle' | 'uploading' | 'validating' | 'decrypting' | 'success' | 'error'
  const [currentState, setCurrentState] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [resultData, setResultData] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [headerInfo, setHeaderInfo] = useState(null);

  const handleFileChange = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setErrorMessage(null);
    setHeaderInfo(null);
    setResultData(null);
    setCurrentState('idle');

    // Only try server-side inspect for server mode; ZK containers use a different
    // magic header (b"SVAULT") that the backend correctly rejects.
    if (processingMode === 'server') {
      try {
        const header = await inspectSvaultHeaderApi(selectedFile);
        setHeaderInfo(header);
      } catch (err) {
        // Provide a clear message instead of showing a raw API error
        const msg = err.message || '';
        if (msg.toLowerCase().includes('magic') || msg.toLowerCase().includes('invalid') || err.status === 400) {
          setHeaderInfo({ _error: 'This file was encrypted in Zero-Knowledge mode — switch to ZK mode to decrypt it, or it may be corrupted.' });
        } else {
          setHeaderInfo({ _error: msg || 'Could not read container header.' });
        }
      }
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPassword('');
    setCurrentState('idle');
    setResultData(null);
    setErrorMessage(null);
    setHeaderInfo(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage('Please select an .svault file container.');
      setCurrentState('error');
      return;
    }
    if (!password || password.trim().length === 0) {
      setErrorMessage('File encryption password is required for decryption.');
      setCurrentState('error');
      return;
    }

    setErrorMessage(null);
    setResultData(null);

    setCurrentState('uploading');
    setUploadProgress(30);

    setTimeout(() => {
      setUploadProgress(85);
      setTimeout(() => {
        setUploadProgress(100);
        setCurrentState('validating');

        setTimeout(async () => {
          setCurrentState('decrypting');
          try {
            if (processingMode === 'zk') {
              // Zero-Knowledge Browser Mode (Web Crypto API)
              const zkResult = await decryptFileClientSide(file, password);
              setResultData(zkResult);
              setCurrentState('success');
            } else {
              // Server Processing Mode (Python backend engine)
              const res = await decryptFileApi(file, password);
              setResultData(res);
              setCurrentState('success');
            }
          } catch (err) {
            setErrorMessage(err.message || 'Decryption failed: Incorrect password or tampered file.');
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
    a.download = resultData.filename || headerInfo?.original_filename || 'decrypted_file';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-accent/10 border border-violet-accent/30 text-violet-accent text-xs font-mono mb-4">
          <Unlock className="w-3.5 h-3.5" />
          <span>ZERO-KNOWLEDGE DECRYPTION ENGINE</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-soft-white tracking-tight">
          File Decryption Studio
        </h1>
        <p className="mt-2 text-muted-gray max-w-2xl mx-auto text-sm sm:text-base">
          Inspect, authenticate, and decrypt <code className="text-electric-cyan font-mono">.svault</code> containers using your zero-knowledge file password.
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
        onDownload={handleDownload}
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
                    onClick={() => handleModeChange('server')}
                    className={`p-3.5 rounded-xl border text-left transition-all flex items-center gap-3 ${
                      processingMode === 'server'
                        ? 'border-electric-cyan bg-electric-cyan/10 text-soft-white'
                        : 'border-white/10 bg-white/5 text-muted-gray'
                    }`}
                  >
                    <Globe className={`w-5 h-5 ${processingMode === 'server' ? 'text-electric-cyan' : ''}`} />
                    <div>
                      <div className="text-xs font-bold font-mono">Server Engine</div>
                      <div className="text-[11px] text-muted-gray">Backend Argon2id Decryption</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleModeChange('zk')}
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
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  1. Select .svault Container
                </label>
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
                    accept=".svault"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {file ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-violet-accent/20 border border-violet-accent/40 flex items-center justify-center text-violet-accent">
                        <FileSearch className="w-6 h-6" />
                      </div>
                      <span className="font-semibold text-soft-white text-sm sm:text-base">{file.name}</span>
                      <span className="text-xs font-mono text-muted-gray">
                        {(file.size / 1024).toFixed(1)} KB • Encrypted Container
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-gray">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="font-medium text-soft-white text-sm">
                        Drag and drop your <span className="text-electric-cyan font-mono">.svault</span> file here
                      </span>
                      <span className="text-xs text-muted-gray">Only valid .svault container files</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  2. Enter File Encryption Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-electric-cyan"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-gray hover:text-soft-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={!file || !password}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(139,61,255,0.4)] hover:shadow-[0_0_30px_rgba(139,61,255,0.7)] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                <span>Decrypt ({processingMode === 'zk' ? 'Zero-Knowledge Client' : 'Server Engine'}) &amp; Download</span>
              </button>
            </form>
          </div>

          {/* Right Col: Header Inspector */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-midnight-blue/40 border border-white/10 space-y-4">
              <h3 className="text-sm font-mono font-bold text-soft-white uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-electric-cyan" />
                Container Header Inspector
              </h3>

              {headerInfo ? (
                <div className="space-y-3 text-xs font-mono">
                  {headerInfo._error ? (
                    <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-[11px] leading-relaxed">
                      ⚠️ {headerInfo._error}
                    </div>
                  ) : (
                    <>
                      <div className="p-3 rounded-xl bg-deep-navy/60 border border-electric-cyan/20 space-y-1">
                        <span className="text-muted-gray uppercase block text-[10px]">Restored Filename</span>
                        <div className="text-electric-cyan font-bold truncate">{headerInfo.original_filename}</div>
                        <div className="text-muted-gray text-[11px]">MIME: {headerInfo.mime_type}</div>
                      </div>

                      <div className="p-3 rounded-xl bg-deep-navy/60 border border-white/5 space-y-1">
                        <span className="text-muted-gray uppercase block text-[10px]">KDF Engine</span>
                        <div className="text-soft-white font-bold">{headerInfo.kdf_algorithm}</div>
                        <div className="text-muted-gray text-[11px]">
                          Mem: {headerInfo.kdf_params?.memory_cost_mb} MB • Time: {headerInfo.kdf_params?.time_cost}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center rounded-xl bg-deep-navy/30 border border-white/5 space-y-2">
                  <Info className="w-6 h-6 text-muted-gray mx-auto" />
                  <p className="text-xs text-muted-gray">Select an <span className="text-electric-cyan font-mono">.svault</span> file to inspect its header parameters.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
