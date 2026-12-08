import React, { useState, useEffect } from 'react';
import {
  Upload,
  Fingerprint,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  FileSearch,
  KeyRound,
  Share2,
  Unlock,
  Trash2,
  AlertCircle,
  Clock,
  Globe,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { getDocumentTimelineApi } from '../lib/api';

export default function DocumentTimeline({ fileId }) {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [expandedEventId, setExpandedEventId] = useState(null);

  useEffect(() => {
    async function fetchTimeline() {
      if (!fileId) return;
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const data = await getDocumentTimelineApi(fileId);
        setEvents(data || []);
      } catch (err) {
        setErrorMsg(err.message || 'Failed to load document timeline.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchTimeline();
  }, [fileId]);

  const getEventMeta = (action) => {
    switch (action) {
      case 'VAULT_FILE_UPLOADED':
        return {
          title: 'Document Saved to Vault',
          badge: 'UPLOADED',
          badgeClass: 'bg-electric-cyan/20 border-electric-cyan/40 text-electric-cyan',
          icon: <Upload className="w-4 h-4 text-electric-cyan" />,
        };
      case 'FINGERPRINT_VERIFICATION_SUCCESS':
      case 'FINGERPRINT_VERIFIED':
        return {
          title: 'SHA-256 Fingerprint Verified',
          badge: 'INTEGRITY VALID',
          badgeClass: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
        };
      case 'FINGERPRINT_VERIFICATION_MISMATCH':
      case 'FINGERPRINT_TAMPERED':
        return {
          title: 'Integrity Verification Mismatch / Tampered',
          badge: 'TAMPERED',
          badgeClass: 'bg-red-500/20 border-red-500/40 text-red-400',
          icon: <ShieldAlert className="w-4 h-4 text-red-400" />,
        };
      case 'SENSITIVE_DATA_SCANNED':
        return {
          title: 'Sensitive Data Scan Performed',
          badge: 'SCANNED',
          badgeClass: 'bg-blue-500/20 border-blue-500/40 text-blue-300',
          icon: <FileSearch className="w-4 h-4 text-blue-400" />,
        };
      case 'FILE_REDACTED':
        return {
          title: 'Sensitive PII Content Redacted',
          badge: 'REDACTED',
          badgeClass: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
          icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
        };
      case 'DIGITAL_SIGNATURE_CREATED':
        return {
          title: 'RSA Digital Signature Added',
          badge: 'SIGNED',
          badgeClass: 'bg-violet-accent/20 border-violet-accent/40 text-violet-accent',
          icon: <KeyRound className="w-4 h-4 text-violet-accent" />,
        };
      case 'FILE_SHARED':
        return {
          title: 'File Share Link Created',
          badge: 'SHARED',
          badgeClass: 'bg-electric-cyan/20 border-electric-cyan/40 text-electric-cyan',
          icon: <Share2 className="w-4 h-4 text-electric-cyan" />,
        };
      case 'SHARE_ACCESSED':
        return {
          title: 'Public Share Link Accessed',
          badge: 'ACCESSED',
          badgeClass: 'bg-blue-500/20 border-blue-500/40 text-blue-300',
          icon: <Globe className="w-4 h-4 text-blue-400" />,
        };
      case 'SHARE_REVOKED':
        return {
          title: 'File Share Access Revoked',
          badge: 'REVOKED',
          badgeClass: 'bg-amber-500/20 border-amber-500/40 text-amber-400',
          icon: <ShieldAlert className="w-4 h-4 text-amber-400" />,
        };
      case 'VAULT_FILE_DECRYPTED':
        return {
          title: 'Document Decrypted & Downloaded',
          badge: 'DECRYPTED',
          badgeClass: 'bg-violet-accent/20 border-violet-accent/40 text-violet-accent',
          icon: <Unlock className="w-4 h-4 text-violet-accent" />,
        };
      case 'VAULT_FILE_DELETED':
        return {
          title: 'Document Permanently Deleted',
          badge: 'DELETED',
          badgeClass: 'bg-red-500/20 border-red-500/40 text-red-400',
          icon: <Trash2 className="w-4 h-4 text-red-400" />,
        };
      default:
        return {
          title: action.replace(/_/g, ' '),
          badge: 'EVENT',
          badgeClass: 'bg-white/10 border-white/20 text-muted-gray',
          icon: <Clock className="w-4 h-4 text-muted-gray" />,
        };
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center space-y-3 font-mono">
        <div className="w-6 h-6 border-2 border-electric-cyan/40 border-t-electric-cyan rounded-full animate-spin mx-auto" />
        <p className="text-xs text-muted-gray">Loading document timeline history...</p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-6 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-mono text-xs text-center">
        {errorMsg}
      </div>
    );
  }

  if (!events || events.length === 0) {
    return (
      <div className="p-8 rounded-2xl bg-midnight-blue/50 border border-white/10 text-center space-y-3 font-mono">
        <Clock className="w-8 h-8 text-muted-gray mx-auto" />
        <h4 className="text-sm font-bold text-soft-white">No Timeline Events Recorded</h4>
        <p className="text-xs text-muted-gray max-w-md mx-auto">
          Audit events associated with this document will be recorded in chronological order as actions (scanning, signing, sharing, verifying) occur.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-mono">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-electric-cyan" />
          <h3 className="font-bold text-soft-white text-sm">Document Security Timeline</h3>
        </div>
        <span className="text-xs text-muted-gray">{events.length} Event Log Node(s)</span>
      </div>

      {/* Vertical Timeline Nodes */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
        {events.map((evt) => {
          const meta = getEventMeta(evt.action);
          const isExpanded = expandedEventId === evt.id;

          return (
            <div key={evt.id} className="relative group">
              {/* Node Bullet Icon */}
              <div className="absolute -left-6 sm:-left-8 top-1 w-6 h-6 rounded-full bg-deep-navy border border-white/20 flex items-center justify-center shrink-0 z-10 group-hover:border-electric-cyan transition-colors">
                {meta.icon}
              </div>

              {/* Event Card */}
              <div className="p-4 rounded-xl bg-midnight-blue/80 border border-white/10 hover:border-electric-cyan/30 transition-all space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-soft-white text-xs">{meta.title}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] border font-bold uppercase ${meta.badgeClass}`}>
                      {meta.badge}
                    </span>
                  </div>

                  <span className="text-[11px] text-muted-gray">
                    {new Date(evt.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted-gray pt-1">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Globe className="w-3 h-3 text-electric-cyan" />
                      IP: {evt.ip_address || '127.0.0.1'}
                    </span>
                    {evt.details && (
                      <span className="truncate max-w-xs text-soft-white/80">{evt.details}</span>
                    )}
                  </div>

                  <button
                    onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                    className="text-muted-gray hover:text-electric-cyan p-1 transition-colors flex items-center gap-1 text-[10px]"
                  >
                    <span>{isExpanded ? 'Hide' : 'Details'}</span>
                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>
                </div>

                {/* Expandable Details Panel */}
                {isExpanded && (
                  <div className="mt-3 p-3 rounded-lg bg-deep-navy border border-white/10 text-[11px] space-y-1 text-muted-gray pt-2 border-t border-white/5">
                    <div><span className="text-soft-white font-bold">Action Code: </span>{evt.action}</div>
                    <div><span className="text-soft-white font-bold">Event ID: </span>#{evt.id}</div>
                    <div><span className="text-soft-white font-bold">Client User Agent: </span>{evt.user_agent || 'Unknown Browser'}</div>
                    {evt.details && <div><span className="text-soft-white font-bold">Audit Log Payload: </span>{evt.details}</div>}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
