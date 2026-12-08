import React, { useState } from 'react';
import {
  Share2,
  X,
  Lock,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Shield,
  Download,
  Info,
  Calendar,
  UserCheck,
} from 'lucide-react';
import { shareFileApi } from '../lib/api';

export default function ShareFileModal({ file, onClose, onSuccess }) {
  const [recipient, setRecipient] = useState('');
  const [canView, setCanView] = useState(true);
  const [canDownload, setCanDownload] = useState(true);
  const [canReshare, setCanReshare] = useState(false);
  const [expiresOption, setExpiresOption] = useState('never'); // 'never', '1_day', '7_days', '30_days', 'custom'
  const [customExpiryDate, setCustomExpiryDate] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [createdShare, setCreatedShare] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const payload = {
        file_id: file.id,
        recipient_username_or_email: recipient.trim() || null,
        can_view: canView,
        can_download: canDownload,
        can_reshare: canReshare,
        expires_option: expiresOption,
        custom_expiry_date: expiresOption === 'custom' && customExpiryDate ? new Date(customExpiryDate).toISOString() : null,
      };

      const shareResult = await shareFileApi(payload);
      setCreatedShare(shareResult);
      if (onSuccess) onSuccess(shareResult);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to create file share.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getShareUrl = () => {
    if (!createdShare?.access_token) return '';
    return `${window.location.origin}/app/shared?token=${createdShare.access_token}`;
  };

  const handleCopyLink = () => {
    const url = getShareUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-navy/80 backdrop-blur-md font-mono">
      <div className="w-full max-w-lg p-6 sm:p-8 rounded-2xl bg-midnight-blue border border-electric-cyan/30 shadow-[0_0_50px_rgba(0,217,219,0.2)] space-y-6 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 text-muted-gray hover:text-soft-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-electric-cyan/10 border border-electric-cyan/30 flex items-center justify-center text-electric-cyan shrink-0">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-soft-white">Secure Share &amp; Access Controls</h3>
            <span className="text-xs text-muted-gray block truncate max-w-xs">{file?.original_name}</span>
          </div>
        </div>

        {/* Success View: Display Link */}
        {createdShare ? (
          <div className="space-y-5 text-xs">
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div>
                <strong className="block font-bold">Secure Share Link Active!</strong>
                <span>Granular permissions and server-side access timer configured.</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-muted-gray block">Share Access URL / Token:</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={getShareUrl()}
                  className="flex-1 px-3 py-2 rounded-xl bg-deep-navy border border-white/10 text-electric-cyan font-bold text-xs truncate focus:outline-none"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-2 rounded-xl bg-electric-cyan/10 hover:bg-electric-cyan/20 border border-electric-cyan/40 text-electric-cyan font-bold flex items-center gap-1.5 shrink-0 transition-all"
                >
                  {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            {/* Configured Permissions Summary */}
            <div className="p-3.5 rounded-xl bg-deep-navy border border-white/10 space-y-1.5 text-muted-gray">
              <div className="text-soft-white font-bold mb-1">Configured Protection Specs:</div>
              <div>Recipient: <strong className="text-soft-white">{createdShare.recipient_email || 'Public Link Token'}</strong></div>
              <div>Permissions: <strong className="text-electric-cyan">View={createdShare.can_view ? 'YES' : 'NO'}, Download={createdShare.can_download ? 'YES' : 'NO'}, Reshare={createdShare.can_reshare ? 'YES' : 'NO'}</strong></div>
              <div>Expires At: <strong className="text-amber-400">{createdShare.expiration_date ? new Date(createdShare.expiration_date).toLocaleString() : 'Never (No Expiration)'}</strong></div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-soft-white font-bold uppercase transition-all"
            >
              Done / Close
            </button>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-center">
                {errorMsg}
              </div>
            )}

            {/* Recipient Email / Username */}
            <div className="space-y-1.5">
              <label className="text-soft-white font-bold flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-electric-cyan" />
                <span>Recipient Email or Username (Optional):</span>
              </label>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Leave blank for public access token link..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-deep-navy border border-white/10 text-soft-white placeholder-muted-gray/50 focus:outline-none focus:border-electric-cyan transition-all"
              />
            </div>

            {/* Granular Permissions Section */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <span className="text-soft-white font-bold flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-electric-cyan" />
                <span>Granular Access Permissions:</span>
              </span>

              <div className="space-y-2 p-3 rounded-xl bg-deep-navy border border-white/10">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={canView}
                    onChange={(e) => setCanView(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-midnight-blue text-electric-cyan focus:ring-electric-cyan accent-electric-cyan"
                  />
                  <div>
                    <span className="font-bold text-soft-white block">Allow In-Platform Viewing &amp; Decryption</span>
                    <span className="text-[11px] text-muted-gray block">Recipient can view file metadata &amp; decrypt in browser.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-white/5">
                  <input
                    type="checkbox"
                    checked={canDownload}
                    onChange={(e) => setCanDownload(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-midnight-blue text-electric-cyan focus:ring-electric-cyan accent-electric-cyan"
                  />
                  <div>
                    <span className="font-bold text-soft-white block">Allow Plaintext File Download</span>
                    <span className="text-[11px] text-muted-gray block">Server permits raw file download after decryption.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-white/5">
                  <input
                    type="checkbox"
                    checked={canReshare}
                    onChange={(e) => setCanReshare(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-midnight-blue text-electric-cyan focus:ring-electric-cyan accent-electric-cyan"
                  />
                  <div>
                    <span className="font-bold text-soft-white block">Allow Recipient Re-Sharing</span>
                    <span className="text-[11px] text-muted-gray block">Permit recipient to generate secondary share links.</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Access Expiry Selector */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="text-soft-white font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Server-Side Access Expiration Timer:</span>
              </label>

              <select
                value={expiresOption}
                onChange={(e) => setExpiresOption(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-deep-navy border border-white/10 text-soft-white focus:outline-none focus:border-electric-cyan"
              >
                <option value="never">Never (No Expiration Timer)</option>
                <option value="1_day">1 Day (24 Hours)</option>
                <option value="7_days">7 Days</option>
                <option value="30_days">30 Days</option>
                <option value="custom">Custom Date &amp; Time</option>
              </select>

              {expiresOption === 'custom' && (
                <div className="pt-2">
                  <input
                    type="datetime-local"
                    value={customExpiryDate}
                    onChange={(e) => setCustomExpiryDate(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-deep-navy border border-electric-cyan/40 text-soft-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Accurate Enforcement Disclaimer Copy */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] space-y-1">
              <div className="font-bold flex items-center gap-1">
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>Notice on Enforcement Scope:</span>
              </div>
              <p className="leading-relaxed">
                SecureVault controls in-platform access, server-side download endpoints, and token expiry. However, after a recipient has legitimately decrypted a file using their password, no platform can prevent local file copying or external redistribution.
              </p>
            </div>

            {/* Submit Action */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-muted-gray hover:text-soft-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-electric-cyan to-neon-blue text-deep-navy font-bold uppercase tracking-wider disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(0,217,219,0.3)]"
              >
                {isSubmitting ? 'Creating Share...' : 'Generate Secure Share Link'}
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
