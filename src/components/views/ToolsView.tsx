import React, { useState } from 'react';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  Terminal,
  Play,
  RotateCcw,
  Code2,
  Lock,
  Zap
} from 'lucide-react';
import { SANDBOXED_TOOLS } from '../../services/agents/agentCatalog';
import { ToolDefinition } from '../../types';
import { defaultSandbox } from '../../services/sandbox/codeSandbox';

export const ToolsView: React.FC = () => {
  const tools = SANDBOXED_TOOLS;
  const [selectedTool, setSelectedTool] = useState<ToolDefinition>(tools[2]); // Python sandbox by default
  const [testCode, setTestCode] = useState(`import numpy as np
P = 4.8    # MPa
D = 2400.0 # mm
S = 138.0  # MPa
E = 0.85
CA = 3.0   # mm
t_calc = (P * D) / (2 * S * E - 1.2 * P)
print(f"Calculated Minimum Thickness: {t_calc:.2f} mm")`);
  const [testOutput, setTestOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);

  const handleRunToolTest = async () => {
    setIsRunning(true);
    setTestOutput('');
    try {
      const res = await defaultSandbox.execute(testCode, 'python');
      setTestOutput(res.stdout || res.stderr);
    } catch (err: any) {
      setTestOutput(`Error: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">Sandboxed Local Tools</h1>
          </div>
          <p className="text-xs text-slate-400">
            Air-gapped execution primitives for OCR, local vector retrieval, Python calculations, and Word/Excel deliverable compilation.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-mono text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Zero Network Subprocess Policy</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (5 cols): Tools list */}
        <div className="lg:col-span-5 space-y-2.5">
          <h2 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
            Available Primitives ({tools.length})
          </h2>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {tools.map((t) => {
              const isSelected = selectedTool.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTool(t)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-500/80 shadow'
                      : 'bg-slate-900 border-slate-800 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono">{t.name}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-emerald-300 border border-slate-800">
                      {t.executionCount} RUNS
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 leading-relaxed">{t.description}</p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-800">
                    <span>Category: <strong className="text-slate-400">{t.category}</strong></span>
                    <span>Role Req: <strong className="text-amber-300">{t.requiredRole}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right (7 cols): Tool Inspector & Live Sandbox Runner */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white font-mono">{selectedTool.name}</h3>
                </div>
                <p className="text-xs text-slate-400">{selectedTool.description}</p>
              </div>

              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                SANDBOXED
              </span>
            </div>

            {/* Parameter Schema Box */}
            <div className="space-y-1.5">
              <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">
                Parameter JSON Schema:
              </h4>
              <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto">
                {JSON.stringify(selectedTool.parametersSchema, null, 2)}
              </pre>
            </div>

            {/* Live Sandbox Execution Tester for Python Tool */}
            {selectedTool.id === 'execute_sandbox_python' && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-slate-300 flex items-center space-x-1.5">
                    <Code2 className="w-3.5 h-3.5 text-blue-400" />
                    <span>Live Python 3.12 Sandbox Tester</span>
                  </h4>
                  <span className="text-[10px] font-mono text-emerald-400">Strict 0 Network Subprocess</span>
                </div>

                <textarea
                  value={testCode}
                  onChange={(e) => setTestCode(e.target.value)}
                  rows={6}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 outline-none focus:border-emerald-500 leading-relaxed resize-none"
                />

                <button
                  onClick={handleRunToolTest}
                  disabled={isRunning}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-xs font-bold font-mono flex items-center justify-center space-x-2 transition-all cursor-pointer shadow"
                >
                  {isRunning ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 animate-spin text-emerald-200" />
                      <span>Executing in Sandbox...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Run in Isolated Sandbox</span>
                    </>
                  )}
                </button>

                {testOutput && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Process Output (Stdout):</span>
                    <pre className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap max-h-48">
                      {testOutput}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
