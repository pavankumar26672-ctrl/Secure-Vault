import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sparkles,
  ExternalLink,
  KeyRound,
  Share2,
  Activity,
  Search,
} from 'lucide-react';

export default function SecurityScorecard({
  scoreData,
  onLaunchScanner = null,
  onOpenVerifyModal = null,
}) {
  const navigate = useNavigate();

  if (!scoreData) return null;

  const {
    score = 50,
    band = 'GOOD',
    color = 'cyan',
    positive_factors = [],
    negative_factors = [],
    structured_recommendations = [],
  } = scoreData;

  const getBandBadge = () => {
    switch (band) {
      case 'EXCELLENT':
        return {
          label: 'EXCELLENT',
          badgeClass: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
        };
      case 'GOOD':
        return {
          label: 'GOOD',
          badgeClass: 'bg-electric-cyan/20 border-electric-cyan/40 text-electric-cyan',
          icon: <ShieldCheck className="w-5 h-5 text-electric-cyan" />,
        };
      case 'NEEDS_IMPROVEMENT':
        return {
          label: 'NEEDS IMPROVEMENT',
          badgeClass: 'bg-amber-500/20 border-amber-500/40 text-amber-400',
          icon: <ShieldAlert className="w-5 h-5 text-amber-400" />,
        };
      default:
        return {
          label: 'HIGH RISK',
          badgeClass: 'bg-red-500/20 border-red-500/40 text-red-400',
          icon: <ShieldX className="w-5 h-5 text-red-400" />,
        };
    }
  };

  const bandInfo = getBandBadge();

  const handleActionClick = (rec) => {
    if (!rec) return;
    if (rec.action_type === 'NAVIGATE' && rec.action_target) {
      navigate(rec.action_target);
    } else if (rec.action_target === 'LAUNCH_SCANNER' && onLaunchScanner) {
      onLaunchScanner();
    } else if (rec.action_target === 'VERIFY_FINGERPRINT_MODAL' && onOpenVerifyModal) {
      onOpenVerifyModal();
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-deep-navy/80 border border-electric-cyan/20 space-y-6 shadow-[0_0_30px_rgba(7,26,43,0.6)] font-mono">
      {/* Score Overview Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-4">
          {/* Score Gauge Circle */}
          <div className="relative w-16 h-16 rounded-full bg-midnight-blue border-2 border-white/10 flex items-center justify-center shrink-0">
            <span className={`text-xl font-extrabold ${
              color === 'emerald' ? 'text-emerald-400' :
              color === 'cyan' ? 'text-electric-cyan' :
              color === 'amber' ? 'text-amber-400' : 'text-red-400'
            }`}>
              {score}
            </span>
            <span className="text-[9px] text-muted-gray absolute bottom-1">/100</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-gray uppercase tracking-wider">Security Risk Score</span>
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${bandInfo.badgeClass}`}>
                {bandInfo.label}
              </span>
            </div>
            <p className="text-[11px] text-muted-gray leading-snug mt-1">
              Evaluated in real-time from 7 core document cryptographic &amp; operational checks.
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full sm:w-36 space-y-1">
          <div className="flex justify-between text-[10px] text-muted-gray">
            <span>Score Health</span>
            <span>{score}%</span>
          </div>
          <div className="h-2 w-full bg-midnight-blue rounded-full overflow-hidden border border-white/10">
            <div
              className={`h-full transition-all duration-500 ${
                color === 'emerald' ? 'bg-emerald-400' :
                color === 'cyan' ? 'bg-electric-cyan' :
                color === 'amber' ? 'bg-amber-400' : 'bg-red-500'
              }`}
              style={{ width: `${score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Explanations Grid: (+) Positive vs (-) Negative Factors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Positive Factors */}
        <div className="p-4 rounded-xl bg-midnight-blue/70 border border-emerald-500/20 space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-[11px] uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>Positive Factors ({positive_factors.length})</span>
          </div>
          {positive_factors.length > 0 ? (
            <ul className="space-y-1.5 text-[11px] text-soft-white/90">
              {positive_factors.map((factor, idx) => (
                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                  <span className="text-emerald-400 font-bold shrink-0">+</span>
                  <span>{factor.replace(/^\+\s*/, '')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-muted-gray italic">No positive security factors recorded.</p>
          )}
        </div>

        {/* Negative Factors */}
        <div className="p-4 rounded-xl bg-midnight-blue/70 border border-red-500/20 space-y-2.5">
          <div className="flex items-center gap-2 text-red-400 font-bold text-[11px] uppercase tracking-wider">
            <AlertCircle className="w-4 h-4" />
            <span>Negative Risk Factors ({negative_factors.length})</span>
          </div>
          {negative_factors.length > 0 ? (
            <ul className="space-y-1.5 text-[11px] text-soft-white/90">
              {negative_factors.map((factor, idx) => (
                <li key={idx} className="flex items-start gap-1.5 leading-snug">
                  <span className="text-red-400 font-bold shrink-0">-</span>
                  <span>{factor.replace(/^-\s*/, '')}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11px] text-emerald-400/90 font-mono">
              ✓ Zero active risk penalties detected on this file.
            </p>
          )}
        </div>
      </div>

      {/* Actionable Recommendations Engine */}
      {structured_recommendations.length > 0 && (
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2 text-violet-accent font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-violet-accent" />
            <span>Actionable Security Recommendations ({structured_recommendations.length})</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {structured_recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 rounded-xl bg-midnight-blue/90 border border-white/10 hover:border-violet-accent/40 transition-all flex flex-col justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-soft-white text-[11px] line-clamp-1">{rec.title}</span>
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                        rec.severity === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : rec.severity === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-electric-cyan/20 text-electric-cyan border border-electric-cyan/30'
                      }`}
                    >
                      {rec.severity}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-gray leading-snug">{rec.description}</p>
                </div>

                <button
                  onClick={() => handleActionClick(rec)}
                  className="w-full py-2 px-3 rounded-lg bg-violet-accent/15 hover:bg-violet-accent/25 border border-violet-accent/30 text-violet-accent font-mono text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <span>{rec.action_label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
