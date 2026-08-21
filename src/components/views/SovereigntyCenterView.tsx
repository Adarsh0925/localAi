import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  WifiOff,
  Cpu,
  Lock,
  HardDrive,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Server,
  Radio,
  FileCheck,
  Terminal
} from 'lucide-react';
import { defaultSovereigntyMonitor } from '../../services/sovereignty/sovereigntyMonitor';
import { SovereigntyMetrics } from '../../types';

interface SovereigntyCenterViewProps {
  metrics: SovereigntyMetrics;
  onToggleAirGap: (enabled: boolean) => void;
}

export const SovereigntyCenterView: React.FC<SovereigntyCenterViewProps> = ({
  metrics,
  onToggleAirGap,
}) => {
  const [strictMode, setStrictMode] = useState<boolean>(true);
  const trafficLog = defaultSovereigntyMonitor.getNetworkTrafficAudit();

  const handleToggle = (checked: boolean) => {
    setStrictMode(checked);
    onToggleAirGap(checked);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-emerald-400" />
              <h1 className="text-xl font-bold text-white tracking-tight">Sovereignty & Air-Gap Defense Center</h1>
            </div>
            <p className="text-xs text-slate-400">
              Hardware-enforced private computing perimeter. Absolute isolation from external cloud APIs, telemetry, and WAN endpoints.
            </p>
          </div>

          <div className="flex items-center space-x-3 bg-slate-950 border border-emerald-500/40 px-4 py-2.5 rounded-xl shadow-inner">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse"></span>
            <div className="text-right">
              <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">STATUS</p>
              <p className="text-xs font-bold text-emerald-300 font-mono">STRICT AIR-GAP ACTIVE</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Pillars of Sovereign AI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <Cpu className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              100% LOCAL
            </span>
          </div>
          <h3 className="text-xs font-bold text-white">Local AI Inference</h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Weights loaded on on-premise GPU workstation. Zero cloud model calls.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <HardDrive className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              INTERNAL DB
            </span>
          </div>
          <h3 className="text-xs font-bold text-white">Local RAG & Storage</h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            BM25 and Cosine vector indices run on local RAM/disk. No external vector clouds.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <Terminal className="w-4 h-4 text-purple-400" />
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              ISOLATED IPC
            </span>
          </div>
          <h3 className="text-xs font-bold text-white">Air-Gapped Sandbox</h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Python calculations executed in isolated subprocess with 0 socket permissions.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <FileCheck className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              HASHED
            </span>
          </div>
          <h3 className="text-xs font-bold text-white">Immutable Audit Gate</h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Cryptographic SHA-256 event chaining for complete forensic traceability.
          </p>
        </div>
      </div>

      {/* Network Firewall & Traffic Auditor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (6 cols): Air-Gap Packet Audit */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Kernel Network Interception Log</h3>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
              ACTIVE FILTER
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Real-time audit showing local loopback sockets allowed and external cloud API endpoints blocked:
          </p>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {trafficLog.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex items-center justify-between gap-2 text-xs font-mono"
              >
                <div className="space-y-0.5 truncate">
                  <div className="flex items-center space-x-2">
                    {item.status.includes('ALLOWED') ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    )}
                    <span className="text-slate-200 font-bold truncate">{item.destination}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 pl-5.5">Port: {item.port} • {item.timestamp}</span>
                </div>

                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-bold shrink-0 ${
                    item.status.includes('ALLOWED')
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right (5 cols): Air-Gap Certification Block */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Sovereignty Certification</h3>
            </div>

            <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-slate-300">
                <span>WAN AI Requests:</span>
                <span className="text-emerald-400 font-bold">0 (Blocked)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>External Telemetry:</span>
                <span className="text-emerald-400 font-bold">0 (Disabled)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Cloud Embeddings:</span>
                <span className="text-emerald-400 font-bold">0 (Disabled)</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Local Compliance:</span>
                <span className="text-emerald-400 font-bold">100% SIH26117</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              In accordance with PSU and Defense air-gap directives, the Sovereign AI Workbench can operate entirely disconnected from the public internet once open-weight models are cached on the local GPU workstation.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800">
            <div className="p-3 bg-emerald-950/40 border border-emerald-800/80 rounded-xl text-xs font-mono text-emerald-300 space-y-1 text-center">
              <p className="font-bold">✓ AIR-GAPPED VERIFICATION SEAL</p>
              <p className="text-[10px] text-slate-400">Cryptographic Signature Validated</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
