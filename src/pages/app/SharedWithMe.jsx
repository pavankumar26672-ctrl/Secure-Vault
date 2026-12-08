import React, { useState, useEffect } from 'react';
import {
  Share2,
  Unlock,
  User,
  Clock,
  FileCheck,
  ShieldAlert,
  AlertCircle,
  X,
  Trash2,
  Copy,
  Check,
  Link as LinkIcon,
} from 'lucide-react';
import {
  listSharedWithMeApi,
  listMySharesApi,
  revokeShareApi,
  decryptVaultFileApi,
} from '../../lib/api';

export default function SharedWithMe() {
  const [activeTab, setActiveTab] = useState('incoming'); // 'incoming' | 'outgoing'

  const [incomingShares, setIncomingShares] = useState([]);
  const [outgoingShares, setOutgoingShares] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  // Decrypt modal state
  const [decryptModalFile, setDecryptModalFile] = useState(null);
  const [password, setPassword] = useState('');
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptError, setDecryptError] = useState(null);

  const [copiedId, setCopiedId] = useState(null);

  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      if (activeTab === 'incoming') {
        const data = await listSharedWithMeApi();
        setIncomingShares(data);
      } else {
        const data = await listMySharesApi();
        setOutgoingShares(data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load shared files.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleRevokeShare = async (shareId) => {
    if (!window.confirm('Are you sure you want to revoke this file share link? Recipients will no longer be able to access it.')) {
      return;
    }
    try {
      await revokeShareApi(shareId);
      fetchData();
    } catch (err) {
      alert(`Failed to revoke share: ${err.message}`);
    }
  };

  const handleCopyLink = (token) => {
    const fullUrl = `${window.location.origin}/app/share/access/${token}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDecryptAndDownload = async (e) => {
    e.preventDefault();
    if (!decryptModalFile || !password) return;

    setIsDecrypting(true);
    setDecryptError(null);

    try {
      const { blob, filename } = await decryptVaultFileApi(decryptModalFile.file_id, password);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || decryptModalFile.original_name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setDecryptModalFile(null);
      setPassword('');
    } catch (err) {
      setDecryptError(err.message || 'Incorrect password or tampered file.');
    } finally {
      setIsDecrypting(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)] space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-accent/10 border border-violet-accent/30 text-violet-accent text-xs font-mono">
          <Share2 className="w-3.5 h-3.5" />
          <span>HYBRID SECURE FILE SHARING</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
          Secure Sharing Center
        </h1>
        <p className="text-xs sm:text-sm text-muted-gray">
          Access documents shared with your account or manage outgoing secure share links with granular permissions &amp; server-side expiration timers.
        </p>

        {/* Disclaimer Notice */}
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-amber-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Enforcement Scope Disclaimer:</span>
          </div>
          <p className="text-[11px] leading-relaxed text-amber-200/90">
            SecureVault controls in-platform access, server-side download endpoints, and token expiry. However, after a recipient has legitimately decrypted a file using their password, no platform can prevent local file copying or external redistribution.
          </p>
        </div>
      </div>

      {/* Tab Controls */}
      <div className="flex justify-center border-b border-white/10">
        <div className="flex space-x-2 p-1 bg-midnight-blue/60 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`px-5 py-2.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === 'incoming'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_12px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            Files Shared With Me
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`px-5 py-2.5 rounded-lg text-xs font-mono font-bold transition-all ${
              activeTab === 'outgoing'
                ? 'bg-electric-cyan text-deep-navy shadow-[0_0_12px_rgba(0,217,219,0.4)]'
                : 'text-muted-gray hover:text-soft-white'
            }`}
          >
            My Outgoing Shares
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: Incoming Shares */}
      {activeTab === 'incoming' && (
        isLoading ? (
          <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3">
            <div className="w-8 h-8 border-2 border-violet-accent/40 border-t-violet-accent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-mono text-muted-gray">Fetching shared documents...</p>
          </div>
        ) : incomingShares.length === 0 ? (
          <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3 font-mono">
            <Share2 className="w-8 h-8 text-muted-gray mx-auto" />
            <h3 className="text-base font-bold text-soft-white">No files shared with you yet</h3>
            <p className="text-xs text-muted-gray max-w-sm mx-auto">
              When another user shares a document with your email address, it will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono">
            {incomingShares.map((item) => {
              const isExpired = item.expires_at && new Date(item.expires_at) < new Date();
              return (
                <div
                  key={item.share_id}
                  className="p-5 rounded-2xl bg-midnight-blue/50 border border-white/10 hover:border-violet-accent/40 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-violet-accent/20 border border-violet-accent/40 flex items-center justify-center text-violet-accent shrink-0">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-soft-white text-sm truncate">{item.original_name}</h4>
                        <span className="text-[11px] text-muted-gray flex items-center gap-1">
                          <User className="w-3 h-3 text-electric-cyan" />
                          From {item.owner_email || `@${item.owner_username}`}
                        </span>
                      </div>
                    </div>

                    {/* Permissions Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        VIEW: {item.can_view !== false ? 'ALLOW' : 'DENIED'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-electric-cyan/20 text-electric-cyan border border-electric-cyan/30">
                        DOWNLOAD: {item.can_download !== false ? 'ALLOW' : 'DENIED'}
                      </span>
                      {item.can_reshare && (
                        <span className="px-2 py-0.5 rounded bg-violet-accent/20 text-violet-accent border border-violet-accent/30">
                          RE-SHARE ALLOWED
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <span className={`text-[11px] flex items-center gap-1 font-bold ${
                      isExpired ? 'text-red-400' : 'text-muted-gray'
                    }`}>
                      <Clock className="w-3 h-3 text-violet-accent" />
                      {isExpired ? 'ACCESS EXPIRED' : (item.expires_at ? `Expires ${new Date(item.expires_at).toLocaleDateString()}` : 'No Expiry')}
                    </span>

                    <button
                      disabled={isExpired}
                      onClick={() => {
                        setDecryptModalFile(item);
                        setPassword('');
                        setDecryptError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-violet-accent/20 hover:bg-violet-accent/30 border border-violet-accent/40 text-violet-accent text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-40"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>{isExpired ? 'Expired' : 'Decrypt'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* TAB 2: Outgoing Shares */}
      {activeTab === 'outgoing' && (
        isLoading ? (
          <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3 font-mono">
            <div className="w-8 h-8 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
            <p className="text-xs text-muted-gray">Loading your outgoing share records...</p>
          </div>
        ) : outgoingShares.length === 0 ? (
          <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3 font-mono">
            <Share2 className="w-8 h-8 text-muted-gray mx-auto" />
            <h3 className="text-base font-bold text-soft-white">No outgoing shares created</h3>
            <p className="text-xs text-muted-gray max-w-sm mx-auto">
              Share a file from your vault to create a share link or recipient invitation.
            </p>
          </div>
        ) : (
          <div className="space-y-3 font-mono text-xs">
            {outgoingShares.map((share) => {
              const expDate = share.expiration_date || share.expires_at;
              const isExpired = expDate && new Date(expDate) < new Date();

              return (
                <div
                  key={share.id}
                  className="p-4 sm:p-5 rounded-2xl bg-midnight-blue/50 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-electric-cyan/30 transition-all"
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-soft-white text-sm truncate">
                        Share #{share.id} &mdash; {share.recipient_email || 'Public Access Token Link'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-bold border ${
                        share.is_revoked
                          ? 'bg-red-500/10 text-red-400 border-red-500/30'
                          : isExpired
                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      }`}>
                        {share.is_revoked ? 'REVOKED' : (isExpired ? 'EXPIRED' : 'ACTIVE')}
                      </span>
                    </div>

                    {/* Permissions Badges */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-gray">
                      <span className="text-electric-cyan font-bold">
                        Permissions: View={share.can_view ? 'YES' : 'NO'}, Download={share.can_download ? 'YES' : 'NO'}, Reshare={share.can_reshare ? 'YES' : 'NO'}
                      </span>
                      <span>&bull;</span>
                      <span>Access Count: <strong className="text-soft-white">{share.downloads_count || 0}</strong></span>
                      <span>&bull;</span>
                      <span>Created: {new Date(share.created_at).toLocaleDateString()}</span>
                      <span>&bull;</span>
                      <span>Expires: <strong className={isExpired ? 'text-red-400' : 'text-amber-400'}>{expDate ? new Date(expDate).toLocaleString() : 'Never'}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleCopyLink(share.access_token)}
                      title="Copy Share Access Link"
                      className="p-2 rounded-xl bg-white/5 hover:bg-electric-cyan/20 border border-white/10 text-muted-gray hover:text-electric-cyan transition-colors"
                    >
                      {copiedId === share.access_token ? <Check className="w-4 h-4 text-emerald-400" /> : <LinkIcon className="w-4 h-4" />}
                    </button>

                    {!share.is_revoked && (
                      <button
                        onClick={() => handleRevokeShare(share.id)}
                        className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold flex items-center gap-1.5 transition-all text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Revoke Share</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Decrypt Modal */}
      {decryptModalFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md">
          <div className="w-full max-w-md p-6 rounded-2xl bg-midnight-blue border border-violet-accent/40 shadow-[0_0_40px_rgba(139,61,255,0.2)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-soft-white flex items-center gap-2">
                <Unlock className="w-4 h-4 text-violet-accent" />
                Decrypt Shared File
              </h3>
              <button onClick={() => setDecryptModalFile(null)} className="text-muted-gray hover:text-soft-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-deep-navy/60 border border-white/5 text-xs font-mono space-y-1">
              <span className="text-muted-gray block">Shared File:</span>
              <div className="text-violet-accent font-bold truncate">{decryptModalFile.original_name}</div>
              <div className="text-muted-gray text-[11px]">Owner: {decryptModalFile.owner_email || `@${decryptModalFile.owner_username}`}</div>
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
                  placeholder="Enter the file password..."
                  autoFocus
                  className="w-full px-4 py-2.5 rounded-xl bg-deep-navy/80 border border-white/15 text-soft-white font-mono text-sm focus:outline-none focus:border-violet-accent"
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
                  disabled={isDecrypting || !password}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-accent to-neon-blue text-soft-white font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-2 disabled:opacity-50"
                >
                  {isDecrypting ? (
                    <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                  <span>Decrypt &amp; Download</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
