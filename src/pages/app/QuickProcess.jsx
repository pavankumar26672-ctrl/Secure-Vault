import React, { useState } from 'react';
import {
  Zap,
  Lock,
  Unlock,
  Upload,
  Eye,
  EyeOff,
  Shield,
  FileCheck,
  Clock,
  Trash2,
  Cpu,
  RefreshCw,
  AlertCircle,
  FileSearch,
} from 'lucide-react';
import ProcessingStateViewer from '../../components/ProcessingStateViewer';
import { quickEncryptApi, quickDecryptApi, quickInspectApi } from '../../lib/api';

export default function QuickProcess() {
  const [activeTab, setActiveTab] = useState('encrypt'); // 'encrypt' | 'decrypt'
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // State Machine: 'idle' | 'uploading' | 'validating' | 'encrypting' | 'decrypting' | 'success' | 'error'
  const [currentState, setCurrentState] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [resultData, setResultData] = useState(null); // { blob, filename }
  const [errorMessage, setErrorMessage] = useState(null);
  const [headerInfo, setHeaderInfo] = useState(null);

  const handleFileChange = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setErrorMessage(null);
    setHeaderInfo(null);
    setResultData(null);
    setCurrentState('idle');

    if (activeTab === 'decrypt' && selectedFile.name.endsWith('.svault')) {
      try {
        const header = await quickInspectApi(selectedFile);
        setHeaderInfo(header);
      } catch {
        // Ignore header inspect errors on file selection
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
    setUploadProgress(0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage('Please select a target file.');
      setCurrentState('error');
      return;
    }
    if (!password || password.trim().length === 0) {
      setErrorMessage('File encryption password is required.');
      setCurrentState('error');
      return;
    }

    setErrorMessage(null);
    setResultData(null);

    // Simulate animated upload -> validation -> processing steps
    setCurrentState('uploading');
    setUploadProgress(25);

    setTimeout(() => {
      setUploadProgress(70);
      setTimeout(() => {
        setUploadProgress(100);
        setCurrentState('validating');

        setTimeout(async () => {
          if (activeTab === 'encrypt') {
            setCurrentState('encrypting');
            try {
              const res = await quickEncryptApi(file, password);
              setResultData(res);
              setCurrentState('success');
            } catch (err) {
              setErrorMessage(err.message || 'Quick encryption failed.');
              setCurrentState('error');
            }
          } else {
            setCurrentState('decrypting');
            try {
              const res = await quickDecryptApi(file, password);
              setResultData(res);
              setCurrentState('success');
            } catch (err) {
              setErrorMessage(err.message || 'Quick decryption failed: Incorrect password or tampered file.');
              setCurrentState('error');
            }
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
    a.download = resultData.filename || (activeTab === 'encrypt' ? `${file.name}.svault` : 'decrypted_file');
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8">
      {/* Privacy Notice Banner */}
      <div className="p-6 rounded-2xl bg-midnight-blue/80 backdrop-blur-xl border border-electric-cyan/30 shadow-[0_0_30px_rgba(0,217,219,0.15)] relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan shrink-0 mt-0.5">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-soft-white text-sm">
                  UNAUTHENTICATED QUICK PROCESS MODE
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold">
                  AUTO-DELETE ENABLED
                </span>
              </div>
              <p className="text-xs text-muted-gray leading-relaxed mt-1">
                <strong className="text-electric-cyan">Privacy Guarantee:</strong> No account or login required. Temporary files are processed in isolated server memory and <strong className="text-soft-white font-mono">verifiably auto-deleted immediately upon completion or after 15 minutes</strong> via a background worker task.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex justify-center">
        <div className="flex space-x-2 p-1.5 bg-midnight-blue/60 rounded-2xl border border-white/10">
          <button
            onClick={() => {
              setActiveTab('encrypt');
              handleReset();
            }}
            className={`px-6 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeTab === 'encrypt'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_15px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Quick Encrypt</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('decrypt');
              handleReset();
            }}
            className={`px-6 py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
              activeTab === 'decrypt'
                ? 'bg-violet-accent text-soft-white shadow-[0_0_15px_rgba(139,61,255,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            <Unlock className="w-3.5 h-3.5" />
            <span>Quick Decrypt</span>
          </button>
        </div>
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

      {/* Idle Form */}
      {currentState === 'idle' && (
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 border border-electric-cyan/20 space-y-6">
          {/* File Dropzone */}
          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              Select File for Quick {activeTab === 'encrypt' ? 'Encryption' : 'Decryption'}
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
                accept={activeTab === 'decrypt' ? '.svault' : '*'}
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {file ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-soft-white text-sm sm:text-base">{file.name}</span>
                  <span className="text-xs font-mono text-muted-gray">
                    {(file.size / 1024).toFixed(1)} KB • Max 50 MB
                  </span>
                  <span className="text-xs text-electric-cyan font-mono hover:underline mt-1">
                    Click or drag to swap file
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
                  <span className="text-xs text-muted-gray">
                    {activeTab === 'encrypt' ? 'Any file format up to 50 MB' : 'Valid .svault container files'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
              File Encryption Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full px-4 py-3 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-electric-cyan transition-all"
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

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={!file || !password}
            className={`w-full py-4 rounded-xl font-mono font-bold text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
              activeTab === 'encrypt'
                ? 'bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy shadow-[0_0_20px_rgba(0,217,219,0.4)]'
                : 'bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white shadow-[0_0_20px_rgba(139,61,255,0.4)]'
            }`}
          >
            {activeTab === 'encrypt' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            <span>Start Quick {activeTab === 'encrypt' ? 'Encryption' : 'Decryption'}</span>
          </button>
        </form>
      )}
    </div>
  );
}
