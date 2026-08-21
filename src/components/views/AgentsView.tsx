import React from 'react';
import {
  Bot,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Layers,
  Wrench,
  Sparkles,
  Terminal,
  Brain,
  Eye,
  Code2,
  FileCheck
} from 'lucide-react';
import { SPECIALIZED_AGENTS } from '../../services/agents/agentCatalog';
import { AgentDefinition } from '../../types';

export const AgentsView: React.FC = () => {
  const agents = SPECIALIZED_AGENTS;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Bot className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">Specialized Agent Catalog</h1>
          </div>
          <p className="text-xs text-slate-400">
            Multi-agent architecture with bounded tool permissions, sandboxed execution roles, and deterministic DAG coordination.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Role Boundaries Active</span>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-sm hover:border-slate-700 transition-all"
          >
            <div className="space-y-3">
              {/* Agent Title & Status */}
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: agent.color }}></span>
                    <h3 className="text-sm font-bold text-white tracking-tight">{agent.name}</h3>
                  </div>
                  <p className="text-[11px] font-mono text-slate-400">{agent.role}</p>
                </div>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-semibold shrink-0">
                  {(agent?.status || 'idle').toUpperCase()}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed min-h-[44px]">
                {agent.specialization}
              </p>

              {/* Capabilities */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-500 font-semibold">Capabilities</span>
                <div className="flex flex-wrap gap-1">
                  {agent.capabilities.map((cap, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800 text-[10px] font-mono"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              {/* Authorized Sandboxed Tools */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono uppercase text-amber-400 font-semibold flex items-center space-x-1">
                  <Wrench className="w-3 h-3" />
                  <span>Authorized Sandboxed Tools</span>
                </span>
                <div className="flex flex-wrap gap-1">
                  {agent.allowedTools.map((t, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-950 text-amber-300 border border-slate-800 text-[10px] font-mono"
                    >
                      {t}()
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Recommended Model Type */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Target Model:</span>
              <span className="text-slate-200 font-bold uppercase">{agent.recommendedModelType} LLM</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
