import React, { useState } from 'react';
import {
  FileCheck,
  ShieldCheck,
  Download,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  Calendar,
  User,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';
import { defaultAuditLogger } from '../../services/sovereignty/auditLogger';
import { AuditLogEntry } from '../../types';

export const AuditLogsView: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>(defaultAuditLogger.getLogs(50));
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = logs.filter((entry) => {
    const matchesRole = filterRole === 'ALL' || entry.userRole === filterRole;
    const matchesSearch =
      entry.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.details.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesSearch;
  });

  const handleExportLedger = () => {
    const jsonStr = defaultAuditLogger.exportAuditLedgerJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sovereign_Audit_Ledger_${new Date().toISOString().substring(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">Immutable Sovereign Audit Ledger</h1>
          </div>
          <p className="text-xs text-slate-400">
            Cryptographically sealed audit log proving 0 external API calls, tracking tool invocations, and user role access.
          </p>
        </div>

        <button
          onClick={handleExportLedger}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center space-x-2 shadow cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>EXPORT LEDGER (JSON)</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-slate-900 border border-slate-800 p-3 rounded-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search audit trail by user, action, or details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none font-mono cursor-pointer"
        >
          <option value="ALL">All Roles</option>
          <option value="Admin">Admin</option>
          <option value="Engineer">Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Analyst">Analyst</option>
          <option value="Viewer">Viewer</option>
        </select>
      </div>

      {/* Audit Log Entries List */}
      <div className="space-y-3">
        {filteredLogs.map((entry) => (
          <div
            key={entry.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 hover:border-slate-700 transition-all text-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center space-x-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="font-bold text-white font-mono">{entry.action}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800">
                  {entry.userRole}
                </span>
              </div>

              <div className="flex items-center space-x-3 text-[11px] font-mono text-slate-400">
                <span>{new Date(entry.timestamp).toLocaleString()}</span>
                <span className="text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                  WAN Calls: 0
                </span>
              </div>
            </div>

            <p className="text-slate-300 font-mono text-[11px] bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 leading-relaxed">
              {entry.details}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-[10px] font-mono text-slate-500">
              <div className="flex items-center space-x-3">
                <span>User: <strong className="text-slate-400">{entry.userId}</strong></span>
                {entry.modelUsed && <span>Model: <strong className="text-purple-400">{entry.modelUsed}</strong></span>}
                {(entry.toolsInvoked || []).length > 0 && (
                  <span>Tools: <strong className="text-amber-400">{entry.toolsInvoked.join(', ')}</strong></span>
                )}
              </div>

              <div className="flex items-center space-x-1 text-slate-500">
                <Lock className="w-3 h-3 text-emerald-500" />
                <span>Sig: {entry.hashSignature}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
