import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Server,
  Zap,
  CheckCircle2,
  HardDrive,
  Eye,
  Code2,
  Brain,
  Activity,
  Play,
  RotateCcw,
  Plus,
  Radio,
  AlertCircle,
  Settings,
  ShieldCheck
} from 'lucide-react';
import { LOCAL_MODELS_CATALOG } from '../../services/ai/modelRegistry';
import { LocalModel } from '../../types';

interface ModelRegistryViewProps {
  activeModelId: string;
  onSelectActiveModel: (model: LocalModel) => void;
}

export const ModelRegistryView: React.FC<ModelRegistryViewProps> = ({
  activeModelId,
  onSelectActiveModel,
}) => {
  const [models, setModels] = useState<LocalModel[]>(LOCAL_MODELS_CATALOG);
  const [testingModelId, setTestingModelId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{ id: string; latency: number; text?: string; status: string; isReal?: boolean; error?: string } | null>(null);
  const [healthStatus, setHealthStatus] = useState<{ connected: boolean; endpoint: string; activeModel: string; message: string } | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [customEndpoint, setCustomEndpoint] = useState('http://127.0.0.1:11434');
  const [showConfigModal, setShowConfigModal] = useState(false);

  useEffect(() => {
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    setIsCheckingHealth(true);
    try {
      const res = await fetch('/api/models/health');
      if (res.ok) {
        const data = await res.json();
        setHealthStatus({
          connected: data.connected,
          endpoint: data.endpoint || 'http://127.0.0.1:11434',
          activeModel: data.activeModel || 'deepseek-r1:14b',
          message: data.message || (data.connected ? 'Connected to local model server.' : 'Model server unavailable.'),
        });
        if (data.models && data.models.length > 0) {
          // Merge detected models with catalog
          const merged = [...data.models];
          for (const cat of LOCAL_MODELS_CATALOG) {
            if (!merged.some((m) => m.id === cat.id)) {
              merged.push(cat);
            }
          }
          setModels(merged);
        }
      }
    } catch (err) {
      setHealthStatus({
        connected: false,
        endpoint: customEndpoint,
        activeModel: 'deepseek-r1:14b',
        message: 'Could not connect to backend health check.',
      });
    } finally {
      setIsCheckingHealth(false);
    }
  };

  const handleTestInference = async (m: LocalModel) => {
    setTestingModelId(m.id);
    setTestResult(null);
    const start = performance.now();

    try {
      const res = await fetch('/api/models/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: m.id,
          prompt: 'Check system status and confirm local on-premise execution.',
        }),
      });

      const data = await res.json();
      const latency = Math.round(performance.now() - start);

      if (res.ok && data.success) {
        setTestResult({
          id: m.id,
          latency,
          text: data.response?.substring(0, 150) + '...',
          status: 'REAL_LOCAL_INFERENCE_CONFIRMED',
          isReal: true,
        });
      } else {
        setTestResult({
          id: m.id,
          latency,
          error: data.message || 'Local model not responding at endpoint.',
          status: 'LOCAL_SERVER_NOT_AVAILABLE',
          isReal: false,
        });
      }
    } catch (err: any) {
      setTestResult({
        id: m.id,
        latency: Math.round(performance.now() - start),
        error: err.message,
        status: 'CONNECTION_REFUSED',
        isReal: false,
      });
    } finally {
      setTestingModelId(null);
    }
  };

  const handleSaveEndpoint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/models/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ baseUrl: customEndpoint }),
      });
      setShowConfigModal(false);
      checkServerHealth();
    } catch {}
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-md">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <Cpu className="w-5 h-5 text-purple-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">On-Premise Model Registry & Server</h1>
          </div>
          <p className="text-xs text-slate-400">
            Open-weight multimodal & reasoning models loaded on local hardware. Zero external API dependencies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          {/* Health Status Indicator */}
          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border ${
              healthStatus?.connected
                ? 'bg-emerald-950/80 border-emerald-700/80 text-emerald-300'
                : 'bg-amber-950/80 border-amber-700/80 text-amber-300'
            }`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                healthStatus?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span className="font-bold">
              {healthStatus?.connected ? 'CONNECTED TO LOCAL LLM' : 'MODEL SERVER NOT CONFIGURED'}
            </span>
          </div>

          <button
            onClick={() => setShowConfigModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-purple-400" />
            <span>Endpoint Settings</span>
          </button>
        </div>
      </div>

      {/* Quick Setup / Real Status Notice */}
      {!healthStatus?.connected && (
        <div className="bg-slate-900/90 border border-amber-500/40 p-4 rounded-xl space-y-2 text-xs">
          <div className="flex items-center space-x-2 text-amber-400 font-bold">
            <AlertCircle className="w-4 h-4" />
            <span>Local Model Server Setup Guide</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            To run live local inference on your GPU or CPU workstation, start Ollama or vLLM:
          </p>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-emerald-300 select-all">
            ollama serve<br />
            ollama pull deepseek-r1:14b &nbsp;&nbsp;# or: ollama pull qwen2.5-coder:14b
          </div>
          <p className="text-[11px] text-slate-400">
            Current configured endpoint: <code className="text-slate-200">{healthStatus?.endpoint || customEndpoint}</code>
          </p>
        </div>
      )}

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {models.map((m) => {
          const isActive = activeModelId === m.id;
          const isTesting = testingModelId === m.id;
          const hasTestResult = testResult?.id === m.id;

          return (
            <div
              key={m.id}
              className={`bg-slate-900 border rounded-2xl p-5 space-y-4 flex flex-col justify-between transition-all shadow-sm ${
                isActive
                  ? 'border-purple-500/80 bg-slate-900/90 shadow-purple-950/20'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-3">
                {/* Title & Status Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-white font-mono leading-tight block">
                      {m.name}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Provider: <strong className="text-slate-300 uppercase">{m.provider || 'local'}</strong>
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border shrink-0 font-semibold ${
                      isActive
                        ? 'bg-purple-950 text-purple-300 border-purple-800'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    {isActive ? 'ACTIVE DEFAULT' : (m.status || 'ready').toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed min-h-[48px]">
                  {m.description}
                </p>

                {/* Capability Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {m.reasoningSupport && (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800/80 text-[10px] font-mono">
                      <Brain className="w-3 h-3" />
                      <span>Reasoning</span>
                    </span>
                  )}
                  {m.codingSupport && (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/80 text-[10px] font-mono">
                      <Code2 className="w-3 h-3" />
                      <span>Coding</span>
                    </span>
                  )}
                  {m.visionSupport && (
                    <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/80 text-[10px] font-mono">
                      <Eye className="w-3 h-3" />
                      <span>Vision / OCR</span>
                    </span>
                  )}
                </div>

                {/* Hardware Spec Grid */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800 text-[11px] font-mono">
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-slate-500 text-[10px] block">Parameters</span>
                    <span className="text-slate-200 font-bold">{m.parameters || '14B'}</span>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-slate-500 text-[10px] block">Quantization</span>
                    <span className="text-slate-200 font-bold">{(m.quantization || 'Q4_K_M').split(' ')[0]}</span>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-slate-500 text-[10px] block">Context Window</span>
                    <span className="text-slate-200 font-bold">{m.contextWindow?.toLocaleString() || '32,768'} tokens</span>
                  </div>
                  <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
                    <span className="text-slate-500 text-[10px] block">VRAM Footprint</span>
                    <span className="text-purple-300 font-bold">{m.memoryRequiredGB || 8.9} GB</span>
                  </div>
                </div>

                {/* Benchmark / Test Output Box */}
                {hasTestResult && (
                  <div
                    className={`p-2.5 rounded-lg text-xs font-mono space-y-1 border ${
                      testResult.isReal
                        ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300'
                        : 'bg-amber-950/40 border-amber-800/80 text-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>{testResult.isReal ? '✓ Local Inference Verified' : '⚠ Server Not Reachable'}</span>
                      <span>{testResult.latency} ms</span>
                    </div>
                    <div className="text-[10px] text-slate-300 leading-snug">
                      {testResult.text || testResult.error}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleTestInference(m)}
                  disabled={isTesting}
                  className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 py-2 rounded-xl text-xs font-mono flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                >
                  {isTesting ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 animate-spin text-purple-400" />
                      <span>Testing Endpoint...</span>
                    </>
                  ) : (
                    <>
                      <Activity className="w-3.5 h-3.5 text-purple-400" />
                      <span>Test Endpoint</span>
                    </>
                  )}
                </button>

                {!isActive && (
                  <button
                    onClick={() => onSelectActiveModel(m)}
                    className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-2 rounded-xl text-xs font-mono font-bold transition-all shadow cursor-pointer"
                  >
                    Set Active
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Configuration Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white font-mono">Local Inference Server Config</h3>
              <button onClick={() => setShowConfigModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEndpoint} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1 font-mono">Base URL (Ollama / vLLM / llama.cpp):</label>
                <input
                  type="text"
                  required
                  value={customEndpoint}
                  onChange={(e) => setCustomEndpoint(e.target.value)}
                  placeholder="http://127.0.0.1:11434"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <p><strong>Standard Local Endpoints:</strong></p>
                <p>• Ollama: <code>http://127.0.0.1:11434</code></p>
                <p>• vLLM / LocalAI: <code>http://127.0.0.1:8000/v1</code></p>
                <p>• llama.cpp server: <code>http://127.0.0.1:8080</code></p>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 font-mono cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold font-mono cursor-pointer"
                >
                  Save & Re-Check
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
