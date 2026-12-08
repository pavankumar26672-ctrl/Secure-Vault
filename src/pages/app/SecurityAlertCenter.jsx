import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  CheckSquare,
  Shield,
  RefreshCw,
  FileText,
  Lock,
} from 'lucide-react';
import { getUserAlertsApi, updateAlertStatusApi } from '../../lib/api';

export default function SecurityAlertCenter() {
  const [alerts, setAlerts] = useState([]);
  const [counts, setCounts] = useState({ unread: 0, acknowledged: 0, resolved: 0, total: 0 });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAlerts = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await getUserAlertsApi(statusFilter, severityFilter);
      setAlerts(res.alerts || []);
      setCounts({
        unread: res.unread_count || 0,
        acknowledged: res.acknowledged_count || 0,
        resolved: res.resolved_count || 0,
        total: res.total_count || 0,
      });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load security alerts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, [statusFilter, severityFilter]);

  const handleUpdateStatus = async (alertId, newStatus) => {
    setUpdatingId(alertId);
    try {
      await updateAlertStatusApi(alertId, newStatus);
      await fetchAlerts();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update alert status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getSeverityBadge = (severity) => {
    switch (severity?.toUpperCase()) {
      case 'CRITICAL':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-500/20 text-orange-400 border border-orange-500/40">HIGH SEVERITY</span>;
      case 'MEDIUM':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">MEDIUM</span>;
      case 'WARNING':
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-yellow-500/20 text-yellow-300 border border-yellow-500/40">WARNING</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">INFO</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toUpperCase()) {
      case 'RESOLVED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">RESOLVED</span>;
      case 'ACKNOWLEDGED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30">ACKNOWLEDGED</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/30">UNREAD</span>;
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-midnight-blue/60 backdrop-blur-xl border border-electric-cyan/20 shadow-[0_0_30px_rgba(7,26,43,0.8)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>REAL-TIME THRESHOLD DETECTION</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-soft-white tracking-tight">
              Security Alert Center
            </h1>
            <p className="text-xs sm:text-sm text-muted-gray">
              Automated suspicious activity detection, threshold monitoring, and document security incident management.
            </p>
          </div>

          <button
            onClick={fetchAlerts}
            className="px-4 py-2 rounded-xl bg-midnight-blue border border-white/10 hover:border-electric-cyan/40 text-soft-white text-xs font-mono flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Alerts</span>
          </button>
        </div>

        {/* Non-destructive Notice */}
        <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-200 text-xs font-mono space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-blue-300">
            <Shield className="w-4 h-4 shrink-0 text-electric-cyan" />
            <span>Non-Destructive Audit Compliance Notice:</span>
          </div>
          <p className="text-[11px] leading-relaxed text-blue-200/90">
            Resolving or acknowledging a security alert updates its management status string. Underlying security audit logs remain permanently preserved for regulatory compliance and forensic review.
          </p>
        </div>
      </div>

      {/* Counter Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-2xl bg-midnight-blue/50 border border-red-500/30 flex flex-col justify-between space-y-2">
          <span className="text-xs text-muted-gray">UNREAD ALERTS</span>
          <span className="text-2xl font-extrabold text-red-400">{counts.unread}</span>
        </div>
        <div className="p-4 rounded-2xl bg-midnight-blue/50 border border-cyan-500/30 flex flex-col justify-between space-y-2">
          <span className="text-xs text-muted-gray">ACKNOWLEDGED</span>
          <span className="text-2xl font-extrabold text-cyan-300">{counts.acknowledged}</span>
        </div>
        <div className="p-4 rounded-2xl bg-midnight-blue/50 border border-emerald-500/30 flex flex-col justify-between space-y-2">
          <span className="text-xs text-muted-gray">RESOLVED</span>
          <span className="text-2xl font-extrabold text-emerald-400">{counts.resolved}</span>
        </div>
        <div className="p-4 rounded-2xl bg-midnight-blue/50 border border-white/10 flex flex-col justify-between space-y-2">
          <span className="text-xs text-muted-gray">TOTAL INCIDENTS</span>
          <span className="text-2xl font-extrabold text-soft-white">{counts.total}</span>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-midnight-blue/40 border border-white/10 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-muted-gray flex items-center gap-1 font-bold">
            <Filter className="w-3.5 h-3.5 text-electric-cyan" />
            Status:
          </span>
          {['ALL', 'UNREAD', 'ACKNOWLEDGED', 'RESOLVED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg border transition-all ${
                statusFilter === st
                  ? 'bg-electric-cyan/20 border-electric-cyan text-electric-cyan font-bold'
                  : 'bg-white/5 border-white/10 text-muted-gray hover:text-soft-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-muted-gray font-bold">Severity:</span>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'WARNING', 'INFO'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] transition-all ${
                severityFilter === sev
                  ? 'bg-violet-accent/20 border-violet-accent text-violet-accent font-bold'
                  : 'bg-white/5 border-white/10 text-muted-gray hover:text-soft-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-3 font-mono">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Alerts Feed List */}
      {isLoading ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3 font-mono">
          <div className="w-8 h-8 border-2 border-red-500/40 border-t-red-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs text-muted-gray">Retrieving security incident logs...</p>
        </div>
      ) : alerts.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-midnight-blue/30 border border-white/10 space-y-3 font-mono">
          <Shield className="w-10 h-10 text-emerald-400 mx-auto opacity-70" />
          <h3 className="text-base font-bold text-soft-white">No security alerts found</h3>
          <p className="text-xs text-muted-gray max-w-sm mx-auto">
            No incidents match your current filter settings. System security threshold parameters are operating normally.
          </p>
        </div>
      ) : (
        <div className="space-y-4 font-mono">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-5 rounded-2xl bg-midnight-blue/50 border transition-all flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                alert.severity === 'CRITICAL'
                  ? 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
                  : alert.status === 'UNREAD'
                  ? 'border-amber-500/30'
                  : 'border-white/10 opacity-90'
              }`}
            >
              <div className="space-y-2.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {getSeverityBadge(alert.severity)}
                  {getStatusBadge(alert.status)}
                  <span className="text-[11px] text-muted-gray">#{alert.id} &bull; {alert.alert_type}</span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-bold text-soft-white text-base leading-snug">{alert.title}</h3>
                  <p className="text-xs text-muted-gray leading-relaxed">{alert.message}</p>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-muted-gray pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-electric-cyan" />
                    {new Date(alert.created_at).toLocaleString()}
                  </span>
                  {alert.file_id && (
                    <span className="flex items-center gap-1 text-violet-accent font-bold">
                      <FileText className="w-3 h-3" />
                      Document #{alert.file_id}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-5">
                {alert.action_url && (
                  <Link
                    to={alert.action_url}
                    className="px-3.5 py-2 rounded-xl bg-electric-cyan/10 hover:bg-electric-cyan/20 border border-electric-cyan/30 text-electric-cyan text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Action</span>
                  </Link>
                )}

                {alert.status === 'UNREAD' && (
                  <button
                    disabled={updatingId === alert.id}
                    onClick={() => handleUpdateStatus(alert.id, 'ACKNOWLEDGED')}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>Acknowledge</span>
                  </button>
                )}

                {alert.status !== 'RESOLVED' && (
                  <button
                    disabled={updatingId === alert.id}
                    onClick={() => handleUpdateStatus(alert.id, 'RESOLVED')}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Resolved</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
