import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  FileKey,
  Share2,
  ScanLine,
  Activity,
  LogOut,
  User,
  Clock,
  CheckCircle2,
  ChevronRight,
  Vault,
  Zap,
  PenTool,
  AlertTriangle,
  Bell,
  Award,
  ArrowUpRight,
  ShieldCheck,
  ShieldAlert,
  FileCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getDashboardHealthApi } from '../../lib/api';

const FEATURES = [
  { icon: FileKey,  label: 'Encrypt Files',      desc: 'AES-256-GCM + Argon2id encryption',    route: '/app/encrypt',    color: 'from-electric-cyan/20 to-electric-cyan/5', border: 'border-electric-cyan/30', icon_color: 'text-electric-cyan' },
  { icon: Lock,     label: 'Decrypt Files',       desc: 'Recover your secured .svault files',   route: '/app/decrypt',    color: 'from-neon-blue/20 to-neon-blue/5',         border: 'border-neon-blue/30',     icon_color: 'text-neon-blue'     },
  { icon: Zap,      label: 'Quick Process',       desc: 'Encrypt/decrypt without logging in',   route: '/app/quick-process', color: 'from-yellow-400/20 to-yellow-400/5',     border: 'border-yellow-400/30',    icon_color: 'text-yellow-400'    },
  { icon: Vault,    label: 'Vault Storage',       desc: 'Browse encrypted file storage',        route: '/app/vault',      color: 'from-violet-accent/20 to-violet-accent/5', border: 'border-violet-accent/30', icon_color: 'text-violet-accent' },
  { icon: Share2,   label: 'Secure Sharing',      desc: 'Share encrypted files via token',      route: '/app/shared',     color: 'from-green-400/20 to-green-400/5',         border: 'border-green-400/30',     icon_color: 'text-green-400'     },
  { icon: ScanLine, label: 'PII Scanner',         desc: 'Scan files for sensitive data / PII',  route: '/app/scanner',    color: 'from-orange-400/20 to-orange-400/5',       border: 'border-orange-400/30',    icon_color: 'text-orange-400'    },
  { icon: PenTool,  label: 'Digital Signatures',  desc: 'RSA-2048 sign & verify documents',     route: '/app/signatures', color: 'from-pink-400/20 to-pink-400/5',           border: 'border-pink-400/30',      icon_color: 'text-pink-400'      },
  { icon: Bell,     label: 'Security Alerts',     desc: 'Automated threshold alert management', route: '/app/alerts',     color: 'from-red-400/20 to-red-400/5',             border: 'border-red-400/30',       icon_color: 'text-red-400'       },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [healthData, setHealthData] = useState(null);
  const [isLoadingHealth, setIsLoadingHealth] = useState(true);

  useEffect(() => {
    async function fetchHealth() {
      try {
        const data = await getDashboardHealthApi();
        setHealthData(data);
      } catch (err) {
        console.error('Failed to load dashboard health:', err);
      } finally {
        setIsLoadingHealth(false);
      }
    }
    fetchHealth();
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/app/login', { replace: true });
    } catch {
      navigate('/app/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 75) return 'text-cyan-300 border-cyan-500/40 bg-cyan-500/10';
    if (score >= 50) return 'text-amber-300 border-amber-500/40 bg-amber-500/10';
    return 'text-red-400 border-red-500/40 bg-red-500/10';
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Top Welcome Header & Health Gauge */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-electric-cyan/10 border border-electric-cyan/30 text-electric-cyan text-xs font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ACCOUNT SECURITY HEALTH</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
            Security Health Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-muted-gray">
            Real-time aggregate status for <strong className="text-electric-cyan">@{user?.username}</strong> &mdash; active session secured with JWT + Argon2id.
          </p>
        </div>

        {/* Overall Health Score Card */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-deep-navy/80 border border-white/10 shrink-0 w-full sm:w-auto font-mono">
          <div className={`w-16 h-16 rounded-2xl border-2 flex items-center justify-center text-2xl font-extrabold shadow-[0_0_15px_rgba(0,0,0,0.5)] ${
            getScoreColor(healthData?.overall_security_score || 100)
          }`}>
            {healthData ? healthData.overall_security_score : '--'}
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-muted-gray uppercase tracking-widest block">OVERALL SCORE</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold border block text-center ${
              getScoreColor(healthData?.overall_security_score || 100)
            }`}>
              {healthData ? healthData.score_band : 'LOADING'}
            </span>
          </div>
        </div>
      </div>

      {/* Account Security Metric Grid (All cards link to relevant pages) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 font-mono text-xs">
        <Link
          to="/app/vault"
          className="p-4 rounded-2xl bg-midnight-blue/50 border border-electric-cyan/30 hover:border-electric-cyan hover:scale-[1.02] transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between text-muted-gray">
            <span>FILES PROTECTED</span>
            <Vault className="w-4 h-4 text-electric-cyan group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-soft-white">
            {isLoadingHealth ? '...' : healthData?.files_protected || 0}
          </p>
          <span className="text-[10px] text-electric-cyan flex items-center gap-1">
            <span>Browse Vault</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/app/signatures"
          className="p-4 rounded-2xl bg-midnight-blue/50 border border-violet-accent/30 hover:border-violet-accent hover:scale-[1.02] transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between text-muted-gray">
            <span>DIGITALLY SIGNED</span>
            <FileCheck className="w-4 h-4 text-violet-accent group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-soft-white">
            {isLoadingHealth ? '...' : healthData?.files_signed || 0}
          </p>
          <span className="text-[10px] text-violet-accent flex items-center gap-1">
            <span>Sign Studio</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/app/scanner"
          className="p-4 rounded-2xl bg-midnight-blue/50 border border-orange-500/30 hover:border-orange-500 hover:scale-[1.02] transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between text-muted-gray">
            <span>PII FINDINGS</span>
            <ScanLine className="w-4 h-4 text-orange-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-orange-400">
            {isLoadingHealth ? '...' : healthData?.files_sensitive || 0}
          </p>
          <span className="text-[10px] text-orange-400 flex items-center gap-1">
            <span>PII Scanner</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/app/shared"
          className="p-4 rounded-2xl bg-midnight-blue/50 border border-green-500/30 hover:border-green-500 hover:scale-[1.02] transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between text-muted-gray">
            <span>ACTIVE SHARES</span>
            <Share2 className="w-4 h-4 text-green-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-soft-white">
            {isLoadingHealth ? '...' : healthData?.active_shares || 0}
          </p>
          <span className="text-[10px] text-green-400 flex items-center gap-1">
            <span>{healthData?.expiring_shares ? `${healthData.expiring_shares} Expiring Soon` : 'Sharing Center'}</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/app/alerts"
          className="p-4 rounded-2xl bg-midnight-blue/50 border border-red-500/30 hover:border-red-500 hover:scale-[1.02] transition-all space-y-2 group"
        >
          <div className="flex items-center justify-between text-muted-gray">
            <span>ACTIVE ALERTS</span>
            <Bell className="w-4 h-4 text-red-400 group-hover:translate-x-0.5 transition-transform" />
          </div>
          <p className="text-2xl font-extrabold text-red-400">
            {isLoadingHealth ? '...' : healthData?.active_alerts || 0}
          </p>
          <span className="text-[10px] text-red-400 flex items-center gap-1">
            <span>Alert Center</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Two-Column Action Layout: Documents Needing Attention & High-Risk Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
        {/* Left Column: Documents Needing Attention */}
        <div className="p-6 rounded-2xl bg-midnight-blue/50 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-soft-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Documents Needing Attention</span>
            </h2>
            <Link to="/app/vault" className="text-[11px] text-electric-cyan hover:underline">
              View All Vault
            </Link>
          </div>

          {isLoadingHealth ? (
            <p className="text-muted-gray py-4 text-center">Evaluating document scores...</p>
          ) : !healthData?.documents_needing_attention?.length ? (
            <div className="p-6 text-center rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 space-y-1">
              <CheckCircle2 className="w-6 h-6 mx-auto opacity-80" />
              <p className="font-bold">All documents meet security standards</p>
              <p className="text-[11px] text-emerald-300/80">No immediate remediation required.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {healthData.documents_needing_attention.map((doc) => (
                <div
                  key={doc.id}
                  className="p-3 rounded-xl bg-deep-navy/60 border border-white/5 flex items-center justify-between gap-3 hover:border-amber-400/40 transition-all"
                >
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-bold text-soft-white truncate block">{doc.original_name}</span>
                    <span className="text-[11px] text-amber-300/90 block">&bull; {doc.reason}</span>
                  </div>

                  <Link
                    to={`/app/vault/files/${doc.id}`}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-bold shrink-0 transition-colors"
                  >
                    Fix Document
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: High Risk Documents Panel & Recent Activity */}
        <div className="space-y-6">
          {/* High-Risk Panel */}
          {healthData?.high_risk_documents?.length > 0 && (
            <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-3">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>High-Risk Documents Detected ({healthData.high_risk_documents.length})</span>
              </div>
              <div className="space-y-2">
                {healthData.high_risk_documents.map((hrDoc) => (
                  <div key={hrDoc.id} className="p-3 rounded-xl bg-deep-navy/80 border border-red-500/20 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-bold text-soft-white truncate block">{hrDoc.original_name}</span>
                      <span className="text-[10px] text-red-400 font-bold">Score: {hrDoc.security_score}/100</span>
                    </div>
                    <Link
                      to={`/app/vault/files/${hrDoc.id}/passport`}
                      className="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold text-[11px] shrink-0"
                    >
                      Passport Audit
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Activity Timeline Widget */}
          <div className="p-6 rounded-2xl bg-midnight-blue/50 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-soft-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-electric-cyan" />
                <span>Recent Security Activity</span>
              </h2>
              <Link to="/app/activity" className="text-[11px] text-electric-cyan hover:underline">
                View Log
              </Link>
            </div>

            {isLoadingHealth ? (
              <p className="text-muted-gray py-4 text-center">Fetching log activity...</p>
            ) : !healthData?.recent_events?.length ? (
              <p className="text-muted-gray py-4 text-center">No recent security events recorded.</p>
            ) : (
              <div className="space-y-2 text-[11px]">
                {healthData.recent_events.map((evt) => (
                  <div key={evt.id} className="p-2.5 rounded-xl bg-deep-navy/40 border border-white/5 flex items-center justify-between gap-3">
                    <span className="text-electric-cyan font-bold truncate">{evt.action.replace(/_/g, ' ')}</span>
                    <span className="text-muted-gray shrink-0">{new Date(evt.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Platform Features Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-semibold text-muted-gray uppercase tracking-widest font-mono">
          Platform Security Features &amp; Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
          {FEATURES.map(({ icon: Icon, label, desc, route, color, border, icon_color }) => (
            <Link
              key={label}
              to={route}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} border ${border} p-5 group transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] cursor-pointer block`}
            >
              <div className="flex items-start justify-between mb-3">
                <Icon className={`w-6 h-6 ${icon_color}`} />
                <ChevronRight className="w-4 h-4 text-muted-gray group-hover:text-soft-white group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-bold text-soft-white text-sm mb-1">{label}</h3>
              <p className="text-[11px] text-muted-gray leading-snug">{desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
