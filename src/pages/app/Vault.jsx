import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Vault as VaultIcon,
  Search,
  FileCheck,
  Download,
  Unlock,
  Trash2,
  Plus,
  ShieldAlert,
  X,
  AlertCircle,
  HardDrive,
  Clock,
  ArrowUpDown,
  Info,
  Filter,
  RotateCcw,
} from 'lucide-react';
import {
  listVaultFilesApi,
  downloadEncryptedVaultFileApi,
  decryptVaultFileApi,
  deleteVaultFileApi,
} from '../../lib/api';

export default function Vault() {
  const [files, setFiles] = useState([]);
  const [totalFiles, setTotalFiles] = useState(0);
  const [totalSizeBytes, setTotalSizeBytes] = useState(0);

  // Search & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'name' | 'size' | 'score'
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' | 'asc'

  // Structured Filters state
  const [policyFilter, setPolicyFilter] = useState('ALL');
  const [signedFilter, setSignedFilter] = useState('ALL');
  const [sensitiveFilter, setSensitiveFilter] = useState('ALL');
  const [sharedFilter, setSharedFilter] = useState('ALL');
  const [scoreBandFilter, setScoreBandFilter] = useState('ALL');
  const [decoyFilter, setDecoyFilter] = useState('ALL');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Decryption Modal state
  const [decryptModalFile, setDecryptModalFile] = useState(null);
  const [decryptPassword, setDecryptPassword] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState(null);

  // Delete modal state
  const [deleteModalFile, setDeleteModalFile] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVault = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const filters = {
        policy: policyFilter,
        signed: signedFilter,
        sensitive: sensitiveFilter,
        shared: sharedFilter,
        scoreBand: scoreBandFilter,
        decoy: decoyFilter,
      };
      const data = await listVaultFilesApi(searchQuery, sortBy, sortOrder, filters);
      setFiles(data.files);
      setTotalFiles(data.total_files);
      setTotalSizeBytes(data.total_size_bytes);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load vault files.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVault();
  }, [searchQuery, sortBy, sortOrder, policyFilter, signedFilter, sensitiveFilter, sharedFilter, scoreBandFilter, decoyFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setPolicyFilter('ALL');
    setSignedFilter('ALL');
    setSensitiveFilter('ALL');
    setSharedFilter('ALL');
    setScoreBandFilter('ALL');
    setDecoyFilter('ALL');
    setSortBy('date');
    setSortOrder('desc');
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));
  };

  const handleDownloadEncrypted = async (file) => {
    try {
      const { blob, filename } = await downloadEncryptedVaultFileApi(file.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `${file.original_name}.svault`;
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
    if (!decryptModalFile || !decryptPassword) return;

    setIsDecrypting(true);
    setDecryptError(null);

    try {
      const { blob, filename } = await decryptVaultFileApi(decryptModalFile.id, decryptPassword);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || decryptModalFile.original_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setDecryptModalFile(null);
      setDecryptPassword('');
    } catch (err) {
      setDecryptError(err.message || 'Incorrect password or tampered file.');
    } finally {
      setIsDecrypting(false);
    }
  };

  const handleDeleteFile = async () => {
    if (!deleteModalFile) return;
    setIsDeleting(true);
    try {
      await deleteVaultFileApi(deleteModalFile.id);
      setDeleteModalFile(null);
      fetchVault(searchQuery, sortBy, sortOrder);
    } catch (err) {
      alert(`Failed to delete file: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono mb-3">
            <VaultIcon className="w-3.5 h-3.5" />
            <span>ENCRYPTED CLOUD VAULT</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
            My Secure Vault
          </h1>
          <p className="text-xs sm:text-sm text-muted-gray mt-1">
            Zero-knowledge encrypted storage. Server disk stores obfuscated <code className="text-electric-cyan font-mono">UUID.svault</code> containers.
          </p>
        </div>

        <Link
          to="/app/encrypt"
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,217,219,0.4)] hover:shadow-[0_0_25px_rgba(0,217,219,0.7)] transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Encrypt New File</span>
        </Link>
      </div>

      {/* Controls Bar: Search & Sort */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-muted-gray absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vault files by name..."
            className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-midnight-blue/40 border border-white/10 text-soft-white text-xs placeholder-muted-gray/50 font-mono focus:outline-none focus:border-electric-cyan transition-all"
          />
        </div>

        {/* Sort controls */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-midnight-blue/40 border border-white/10 text-xs font-mono text-muted-gray">
            <span>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-electric-cyan font-bold focus:outline-none cursor-pointer"
            >
              <option value="date" className="bg-midnight-blue text-soft-white">Date Uploaded</option>
              <option value="name" className="bg-midnight-blue text-soft-white">File Name</option>
              <option value="size" className="bg-midnight-blue text-soft-white">File Size</option>
              <option value="score" className="bg-midnight-blue text-soft-white">Security Score</option>
            </select>
          </div>

          <button
            onClick={toggleSortOrder}
            title={`Toggle sort order (Current: ${sortOrder.toUpperCase()})`}
            className="p-2 rounded-xl bg-midnight-blue/40 border border-white/10 hover:border-electric-cyan/40 text-electric-cyan text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <ArrowUpDown className="w-4 h-4" />
            <span className="uppercase font-bold">{sortOrder}</span>
          </button>

          <div className="px-3 py-2 rounded-xl bg-midnight-blue/40 border border-white/10 flex items-center gap-2 font-mono text-xs text-muted-gray">
            <HardDrive className="w-4 h-4 text-electric-cyan" />
            <span>
              <strong className="text-soft-white">{totalFiles}</strong> files ({formatFileSize(totalSizeBytes)})
            </span>
          </div>
        </div>
      </div>

      {/* Structured Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-midnight-blue/40 border border-white/10 font-mono text-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-electric-cyan font-bold">
            <Filter className="w-4 h-4" />
            <span>Structured Multi-Criteria Filters</span>
          </div>

          <button
            onClick={resetFilters}
            className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-muted-gray hover:text-soft-white text-[11px] flex items-center gap-1.5 transition-all"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* 1. Policy Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">POLICY</label>
            <select
              value={policyFilter}
              onChange={(e) => setPolicyFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Policies</option>
              <option value="PERSONAL">Personal</option>
              <option value="CONFIDENTIAL">Confidential</option>
              <option value="HIGHLY_CONFIDENTIAL">Highly Confidential</option>
            </select>
          </div>

          {/* 2. Signature Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">RSA SIGNATURE</label>
            <select
              value={signedFilter}
              onChange={(e) => setSignedFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Signature States</option>
              <option value="SIGNED">Digitally Signed</option>
              <option value="UNSIGNED">Unsigned</option>
            </select>
          </div>

          {/* 3. Sensitive Data Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">SENSITIVE PII</label>
            <select
              value={sensitiveFilter}
              onChange={(e) => setSensitiveFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Scan States</option>
              <option value="DETECTED">PII Detected</option>
              <option value="CLEAN">Clean / No PII</option>
            </select>
          </div>

          {/* 4. Share Status Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">SHARING STATUS</label>
            <select
              value={sharedFilter}
              onChange={(e) => setSharedFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Share States</option>
              <option value="SHARED">Active Shared</option>
              <option value="NOT_SHARED">Not Shared</option>
            </select>
          </div>

          {/* 5. Score Band Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">SECURITY SCORE</label>
            <select
              value={scoreBandFilter}
              onChange={(e) => setScoreBandFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Score Bands</option>
              <option value="EXCELLENT">Excellent (90-100)</option>
              <option value="GOOD">Good (75-89)</option>
              <option value="NEEDS_IMPROVEMENT">Improvement (50-74)</option>
              <option value="HIGH_RISK">High Risk (&lt; 50)</option>
            </select>
          </div>

          {/* 6. Decoy Filter */}
          <div className="space-y-1">
            <label className="text-[10px] text-muted-gray block font-bold">STORAGE TYPE</label>
            <select
              value={decoyFilter}
              onChange={(e) => setDecoyFilter(e.target.value)}
              className="w-full p-2 rounded-xl bg-deep-navy border border-white/10 text-soft-white text-[11px] font-bold focus:border-electric-cyan"
            >
              <option value="ALL">All Containers</option>
              <option value="REAL">Real Vault Files</option>
              <option value="DECOY">Decoy Containers</option>
            </select>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Files Grid */}
      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3">
          <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono text-muted-gray">Loading encrypted vault items...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-4">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-gray mx-auto">
            <VaultIcon className="w-6 h-6 text-electric-cyan" />
          </div>
          <h3 className="text-base font-bold text-soft-white">No files match your filter</h3>
          <p className="text-xs text-muted-gray max-w-sm mx-auto">
            Try adjusting your search query or encrypt a new file.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="p-5 rounded-2xl bg-midnight-blue/50 border border-white/10 hover:border-electric-cyan/40 transition-all duration-200 flex flex-col justify-between space-y-4 group shadow-[0_4px_20px_rgba(7,26,43,0.4)]"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan shrink-0">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-soft-white text-sm truncate group-hover:text-electric-cyan transition-colors">
                        {file.original_name}
                      </h4>
                      {file.is_decoy && (
                        <span className="mt-0.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] font-extrabold uppercase tracking-wider">
                          🚨 DECOY / HONEYPOT
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-muted-gray truncate block mt-0.5">
                        {file.mime_type || 'application/octet-stream'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {file.security_score !== undefined && file.security_score !== null && (
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        file.security_score >= 90
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                          : file.security_score >= 75
                          ? 'bg-electric-cyan/20 border-electric-cyan/40 text-electric-cyan'
                          : file.security_score >= 50
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                          : 'bg-red-500/20 border-red-500/40 text-red-400'
                      }`}>
                        Score: {file.security_score}
                      </span>
                    )}

                    <Link
                      to={`/app/vault/files/${file.id}`}
                      title="View Safe File Details"
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-electric-cyan/20 text-muted-gray hover:text-electric-cyan transition-colors"
                    >
                      <Info className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-muted-gray pt-3 border-t border-white/5">
                  <span className="flex items-center gap-1">
                    <HardDrive className="w-3 h-3 text-electric-cyan" />
                    {formatFileSize(file.file_size_bytes)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-violet-accent" />
                    {new Date(file.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5">
                <button
                  onClick={() => handleDownloadEncrypted(file)}
                  title="Download .svault container file"
                  className="p-2 rounded-lg bg-white/5 hover:bg-electric-cyan/10 border border-white/10 hover:border-electric-cyan/30 text-muted-gray hover:text-electric-cyan text-xs font-mono flex items-center justify-center gap-1 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Container</span>
                </button>

                <button
                  onClick={() => {
                    setDecryptModalFile(file);
                    setDecryptPassword('');
                    setDecryptError(null);
                  }}
                  title="Decrypt and download original file"
                  className="p-2 rounded-lg bg-violet-accent/10 hover:bg-violet-accent/20 border border-violet-accent/30 text-violet-accent text-xs font-mono flex items-center justify-center gap-1 transition-all"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Decrypt</span>
                </button>

                <button
                  onClick={() => setDeleteModalFile(file)}
                  title="Delete file from vault"
                  className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-mono flex items-center justify-center gap-1 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Decrypt Modal */}
      {decryptModalFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md">
          <div className="w-full max-w-md p-6 rounded-2xl bg-midnight-blue border border-electric-cyan/30 shadow-[0_0_40px_rgba(0,217,219,0.2)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-soft-white flex items-center gap-2">
                <Unlock className="w-4 h-4 text-electric-cyan" />
                Decrypt Vault File
              </h3>
              <button onClick={() => setDecryptModalFile(null)} className="text-muted-gray hover:text-soft-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-deep-navy/60 border border-white/5 text-xs font-mono space-y-1">
              <span className="text-muted-gray block">Target File:</span>
              <div className="text-electric-cyan font-bold truncate">{decryptModalFile.original_name}</div>
            </div>

            <form onSubmit={handleDecryptAndDownload} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-muted-gray uppercase tracking-wider mb-2">
                  File Encryption Password
                </label>
                <input
                  type="password"
                  value={decryptPassword}
                  onChange={(e) => setDecryptPassword(e.target.value)}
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
                  onClick={() => setDecryptModalFile(null)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-muted-gray hover:text-soft-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDecrypting || !decryptPassword}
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

      {/* Delete Confirmation Modal */}
      {deleteModalFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md">
          <div className="w-full max-w-md p-6 rounded-2xl bg-midnight-blue border border-red-500/30 shadow-[0_0_40px_rgba(239,68,68,0.2)] space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold">Confirm Delete File</h3>
            </div>

            <p className="text-xs text-muted-gray leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-soft-white font-mono">{deleteModalFile.original_name}</strong>? This action removes the encrypted file from disk and cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalFile(null)}
                className="px-4 py-2 rounded-xl text-xs font-mono text-muted-gray hover:text-soft-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteFile}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:bg-red-600 disabled:opacity-50"
              >
                {isDeleting ? (
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
