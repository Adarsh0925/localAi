import React from 'react';
import {
  ShieldCheck,
  Cpu,
  FileText,
  Play,
  Download,
  FileType,
  FileSpreadsheet,
  Code2,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { SovereigntyMetrics, Mission } from '../../types';

interface DashboardViewProps {
  metrics: SovereigntyMetrics;
  recentMissions: Mission[];
  onStartDemoMission: (demoType: 'inspection' | 'coding' | 'multimodal') => void;
  onNavigate: (view: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  recentMissions,
  onStartDemoMission,
  onNavigate,
}) => {
  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      {/* 1. Welcoming Hero Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-4 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-800/60 text-xs font-mono text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>100% On-Device & Air-Gapped</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Sovereign Industrial AI
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Confidential assistant for industrial engineering, document OCR inspection, telemetry analysis, and automatic Word & Excel report drafting.
            </p>
          </div>

          <button
            onClick={() => onNavigate('workspace')}
            className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold tracking-wide flex items-center space-x-2 shadow-lg transition-all cursor-pointer self-start md:self-auto shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Open AI Assistant</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        {/* 3 Privacy Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center space-x-2.5 text-xs text-slate-300">
            <div className="w-6 h-6 rounded-lg bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-semibold text-white">0 External Calls</p>
              <p className="text-[11px] text-slate-400">Air-gapped safe</p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 text-xs text-slate-300">
            <div className="w-6 h-6 rounded-lg bg-blue-950/80 border border-blue-800/80 flex items-center justify-center text-blue-400">
              <Cpu className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-semibold text-white">Local GPU Processing</p>
              <p className="text-[11px] text-slate-400">{(metrics?.gpuDevice || 'NVIDIA RTX 4090').split('(')[0]}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2.5 text-xs text-slate-300">
            <div className="w-6 h-6 rounded-lg bg-purple-950/80 border border-purple-800/80 flex items-center justify-center text-purple-400">
              <Database className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-semibold text-white">Private Knowledge Base</p>
              <p className="text-[11px] text-slate-400">Indexed locally</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Quick 1-Click Engineering Tasks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white tracking-tight">
            Common Engineering Tasks
          </h2>
          <span className="text-xs text-slate-400">Click any card to run</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-5 flex flex-col justify-between space-y-4 transition-all group shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 text-[10px] font-mono font-semibold">
                  Word (.docx)
                </span>
                <span className="text-xs text-slate-500 font-mono">UTG Inspection</span>
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                UTG Inspection & Approval Note
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Reads scanned NDT report for Column C-102, checks SOP thickness limits, and outputs an official signed Word approval document.
              </p>
            </div>
            <button
              onClick={() => onStartDemoMission('inspection')}
              className="w-full flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Task</span>
            </button>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-5 flex flex-col justify-between space-y-4 transition-all group shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-mono font-semibold">
                  Excel (.xlsx)
                </span>
                <span className="text-xs text-slate-500 font-mono">Telemetry Data</span>
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                Boiler Telemetry & Anomaly Analysis
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Processes sensor CSV in isolated Python sandbox, verifies ISO vibration limits, and generates an audit-ready Excel sheet.
              </p>
            </div>
            <button
              onClick={() => onStartDemoMission('coding')}
              className="w-full flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Task</span>
            </button>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 rounded-xl p-5 flex flex-col justify-between space-y-4 transition-all group shadow-sm">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono font-semibold">
                  Vision Audit
                </span>
                <span className="text-xs text-slate-500 font-mono">P&ID Diagram</span>
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                P&ID Valve Safety Audit
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Performs multimodal analysis on engineering schematics to identify relief valves, verify isolation tags, and cross-reference standards.
              </p>
            </div>
            <button
              onClick={() => onStartDemoMission('multimodal')}
              className="w-full flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Task</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Generated Files & Deliverables History */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white">Recent Generated Files & Tasks</h2>
          </div>
          <button
            onClick={() => onNavigate('missions')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
          >
            View All ({recentMissions.length})
          </button>
        </div>

        {recentMissions.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No tasks executed yet. Start one above!</p>
        ) : (
          <div className="divide-y divide-slate-800/70">
            {recentMissions.slice(0, 4).map((m) => (
              <div key={m.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-850/50 px-2 rounded-lg transition-colors">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate max-w-md">{m.title}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{m.summary}</p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {(m.deliverables || []).map((d) => {
                    const dType = (d.type || d.fileType || d.name?.split('.').pop() || 'file').toLowerCase();
                    const dDisplay = (d.name?.split('.').pop() || dType).toUpperCase();

                    return (
                      <a
                        key={d.id}
                        href={d.downloadUrl || '#'}
                        download={d.name || 'deliverable'}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white text-xs font-medium flex items-center space-x-1.5 border border-slate-700 transition-colors cursor-pointer"
                        title={d.name}
                      >
                        {dType === 'docx' ? (
                          <FileType className="w-3.5 h-3.5 text-blue-400" />
                        ) : dType === 'xlsx' ? (
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Code2 className="w-3.5 h-3.5 text-amber-400" />
                        )}
                        <span className="text-[11px]">{dDisplay}</span>
                        <Download className="w-3 h-3 text-slate-400" />
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
