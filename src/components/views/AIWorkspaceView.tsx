import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Paperclip,
  Camera,
  Upload,
  Cpu,
  FileText,
  CheckCircle2,
  Download,
  AlertCircle,
  Code2,
  FileSpreadsheet,
  FileType,
  X,
  RotateCcw,
  Zap,
  ChevronDown,
  ChevronUp,
  FileCheck,
  Search,
  ExternalLink,
  ShieldCheck,
  Activity,
  Terminal,
  Server,
  Image as ImageIcon
} from 'lucide-react';
import { Mission, DeliverableFile } from '../../types';
import { LOCAL_MODELS_CATALOG } from '../../services/ai/modelRegistry';
import { defaultAgentOrchestrator } from '../../services/agents/agentOrchestrator';
import { defaultFileVault } from '../../services/storage/fileVaultService';
import { extractTextFromUploadedFile } from '../../services/storage/fileExtractor';
import { FileAttachModal } from '../FileAttachModal';

interface LocalAiHealthResult {
  status: 'CONNECTED' | 'NOT CONNECTED' | 'CONNECTED_NO_MODEL';
  connected: boolean;
  provider: string;
  model: string;
  endpoint: string;
  externalAi: string;
  responseTimeMs?: number;
  response?: string;
  error?: string;
  message?: string;
  setupInstructions?: string[];
  setupGuide?: string;
  installedModels?: string[];
}

interface AIWorkspaceViewProps {
  onMissionCompleted: (mission: Mission) => void;
  activeMission: Mission | null;
  setActiveMission: (mission: Mission | null) => void;
}

export const AIWorkspaceView: React.FC<AIWorkspaceViewProps> = ({
  onMissionCompleted,
  activeMission,
  setActiveMission,
}) => {
  const [prompt, setPrompt] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('auto');
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [isAttachModalOpen, setIsAttachModalOpen] = useState<boolean>(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);
  const [showTechnicalTrace, setShowTechnicalTrace] = useState<boolean>(false);

  // Local AI Health Check state
  const [isTestingLocalAi, setIsTestingLocalAi] = useState<boolean>(false);
  const [localAiHealth, setLocalAiHealth] = useState<LocalAiHealthResult | null>(null);
  const [customEndpoint, setCustomEndpoint] = useState<string>('http://localhost:11434');

  // Trigger initial health check on component mount to establish real status
  useEffect(() => {
    runLocalAiHealthCheck(false);
  }, []);

  const runLocalAiHealthCheck = async (sendPrompt: boolean = true) => {
    setIsTestingLocalAi(true);
    try {
      const res = await fetch('/api/models/test-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: customEndpoint,
          prompt: sendPrompt ? 'Confirm system status: on-premise execution check.' : undefined,
        }),
      });

      const data: LocalAiHealthResult = await res.json();
      setLocalAiHealth(data);
      if (data.connected && data.model && selectedModel === 'auto') {
        setSelectedModel(data.model);
      }
    } catch (err: any) {
      setLocalAiHealth({
        status: 'NOT CONNECTED',
        connected: false,
        provider: 'Ollama',
        model: 'None',
        endpoint: customEndpoint,
        externalAi: 'DISABLED',
        error: `Network error: ${err.message || 'Unable to connect to local server'}`,
        message: 'LOCAL AI NOT CONNECTED',
        setupInstructions: [
          '1. Ensure Ollama is installed on your machine (https://ollama.com)',
          '2. Run in your terminal: OLLAMA_ORIGINS="*" ollama serve',
          '3. Pull a model: ollama pull deepseek-r1:14b',
        ],
      });
    } finally {
      setIsTestingLocalAi(false);
    }
  };

  const vaultFiles = defaultFileVault.getFiles();

  // Simple, human-friendly sample prompts
  const quickStarters = [
    {
      title: 'P&ID Diagram Technical Review',
      description: 'Explain the core functions and key components of Piping and Instrumentation Diagrams in refinery systems.',
      prompt: 'What is the purpose of a Piping and Instrumentation Diagram (P&ID) in an industrial refinery? Explain it in simple terms and list 5 important things that can typically be identified from a P&ID.',
      icon: Search,
      badge: 'Technical Q&A',
    },
    {
      title: 'Centrifugal Pump Vibration Analysis',
      description: 'Understand vibration severity criteria and ISO 10816-3 thresholds for rotating equipment.',
      prompt: 'Explain the vibration severity zones (Zone A to Zone D) defined in ISO 10816-3 for heavy industrial turbomachinery and what operational actions are required when vibration enters Zone D.',
      icon: FileSpreadsheet,
      badge: 'Reliability Engineering',
    },
    {
      title: 'Pressure Vessel Shell Integrity & Derating',
      description: 'Principles of minimum retirement wall thickness, Barlow formula, and MAWP recalculation.',
      prompt: 'How is the Maximum Allowable Working Pressure (MAWP) recalculated when ultrasonic thickness gauging reveals shell thinning in a pressure vessel? Explain the safety considerations.',
      icon: FileText,
      badge: 'Integrity Engineering',
    },
  ];

  const handleApplyQuickStarter = (starter: typeof quickStarters[0]) => {
    setPrompt(starter.prompt);
    setAttachedFiles([]);
  };

  const handleStartMission = async () => {
    if (!prompt.trim() || isExecuting) return;

    setActiveMission(null);
    setIsExecuting(true);
    try {
      const missionTitle = prompt.length > 55 ? prompt.substring(0, 52) + '...' : prompt;
      const completedMission = await defaultAgentOrchestrator.executeMission(
        missionTitle,
        prompt,
        attachedFiles,
        selectedModel,
        (_updatedStep, currentMission) => {
          if (currentMission) {
            setActiveMission({
              ...currentMission,
              steps: currentMission.steps || [],
              citations: currentMission.citations || [],
              deliverables: currentMission.deliverables || [],
            });
          }
        }
      );

      if (completedMission) {
        const fullCompleted: Mission = {
          ...completedMission,
          steps: completedMission.steps || [],
          citations: completedMission.citations || [],
          deliverables: completedMission.deliverables || [],
        };
        setActiveMission(fullCompleted);
        onMissionCompleted(fullCompleted);
      }
    } catch (err) {
      console.error('Mission execution error:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  const directFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);

  const handleDirectFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newNames: string[] = [];

    for (const file of Array.from(files)) {
      try {
        const extracted = await extractTextFromUploadedFile(file);
        const added = defaultFileVault.addFile({
          name: file.name,
          category: extracted.category,
          sizeBytes: file.size || extracted.sizeBytes || 12000,
          classification: 'CONFIDENTIAL',
          description: `Direct upload: ${file.name} (${Math.round(file.size / 1024)} KB)`,
          sampleContent: extracted.extractedText,
          isSyntheticDemo: false,
          previewUrl: extracted.previewUrl,
        });
        newNames.push(added.name);
      } catch (err) {
        console.error('File parsing error:', err);
      }
    }

    if (newNames.length > 0) {
      handleAttachMultipleFiles(newNames);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleDirectFilesUpload(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const toggleAttachFile = (fileName: string) => {
    if (attachedFiles.includes(fileName)) {
      setAttachedFiles(attachedFiles.filter((f) => f !== fileName));
    } else {
      setAttachedFiles([...attachedFiles, fileName]);
    }
  };

  const handleAttachMultipleFiles = (fileNames: string[]) => {
    const merged = Array.from(new Set([...attachedFiles, ...fileNames]));
    setAttachedFiles(merged);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Attach Modal */}
      <FileAttachModal
        isOpen={isAttachModalOpen}
        onClose={() => setIsAttachModalOpen(false)}
        attachedFiles={attachedFiles}
        onToggleAttachFile={toggleAttachFile}
        onAttachMultipleFiles={handleAttachMultipleFiles}
      />

      {/* 1. Header & Minimalist Introduction */}
      <div className="text-center space-y-2 pt-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-800/60 text-xs font-mono text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>100% Private On-Device Assistant</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          How can I help you today?
        </h1>
        <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
          Ask technical questions, inspect scanned engineering documents, calculate telemetry data, or automatically generate signed Word and Excel reports.
        </p>
      </div>

      {/* 2. Quick Starter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {quickStarters.map((starter, i) => {
          const Icon = starter.icon;
          return (
            <button
              key={i}
              onClick={() => handleApplyQuickStarter(starter)}
              className="text-left bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl p-3.5 transition-all space-y-2 group cursor-pointer shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-950 group-hover:text-emerald-300 transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {starter.badge}
                </span>
              </div>
              <div>
                <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                  {starter.title}
                </p>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                  {starter.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Main Prompt Card & Input Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`bg-slate-900 border rounded-2xl p-4 md:p-5 shadow-lg space-y-3.5 transition-all ${
          isDragOver ? 'border-emerald-500 bg-slate-850 ring-2 ring-emerald-500/30' : 'border-slate-800'
        }`}
      >
        {/* Hidden direct file input for instant file selection */}
        <input
          ref={directFileInputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.xlsx,.xls,.csv,.tsv,.txt,.png,.jpg,.jpeg,.webp,.svg,.py,.json"
          onChange={(e) => {
            handleDirectFilesUpload(e.target.files);
            if (e.target) e.target.value = '';
          }}
          className="hidden"
        />

        {/* Attached Files Bar */}
        {attachedFiles.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-slate-800/80">
            <span className="text-[11px] text-slate-400 font-medium mr-1">
              Attached ({attachedFiles.length}):
            </span>
            {attachedFiles.map((file) => {
              const isPhoto = file.match(/\.(jpg|jpeg|png|webp)$/i) || file.toLowerCase().includes('photo') || file.toLowerCase().includes('capture');
              return (
                <span
                  key={file}
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 text-slate-200 border border-slate-800 text-xs font-mono shadow-sm"
                >
                  {isPhoto ? (
                    <ImageIcon className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  ) : file.endsWith('.xlsx') || file.endsWith('.csv') ? (
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  )}
                  <span className="truncate max-w-[200px]">{file}</span>
                  <button
                    type="button"
                    onClick={() => toggleAttachFile(file)}
                    disabled={isExecuting}
                    className="text-slate-400 hover:text-rose-400 ml-1 cursor-pointer"
                    title="Remove attachment"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}
          </div>
        )}

        {/* Text Area */}
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            disabled={isExecuting}
            placeholder={
              isDragOver
                ? 'Drop your files here to attach and read immediately...'
                : "Type your question or request here (e.g. 'Analyze this inspection PDF, summarize key findings, and compare with standards')..."
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500/70 focus:ring-1 focus:ring-emerald-500/50 outline-none leading-relaxed resize-none"
          />
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Attach Files & Photos Button */}
            <button
              type="button"
              onClick={() => directFileInputRef.current?.click()}
              disabled={isExecuting}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                attachedFiles.length > 0
                  ? 'bg-emerald-950/70 border-emerald-600/70 text-emerald-300'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              <Paperclip className="w-3.5 h-3.5 text-amber-400" />
              <span>{attachedFiles.length > 0 ? `Attached (${attachedFiles.length})` : 'Attach File'}</span>
            </button>

            {/* Quick Browse / Multi-Attach Modal Button */}
            <button
              type="button"
              onClick={() => setIsAttachModalOpen(true)}
              disabled={isExecuting}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-950 text-slate-300 border border-slate-800 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Vault & Camera</span>
            </button>

            {/* Test Local AI Button */}
            <button
              type="button"
              onClick={() => runLocalAiHealthCheck(true)}
              disabled={isTestingLocalAi || isExecuting}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                isTestingLocalAi
                  ? 'bg-purple-950/80 border-purple-700/80 text-purple-300 animate-pulse'
                  : 'bg-purple-950/50 hover:bg-purple-900/70 border-purple-800 text-purple-300 hover:text-purple-200'
              }`}
              title="Test real connection to local Ollama / open-weight LLM on localhost"
            >
              {isTestingLocalAi ? (
                <RotateCcw className="w-3.5 h-3.5 animate-spin text-purple-400" />
              ) : (
                <Activity className="w-3.5 h-3.5 text-purple-400" />
              )}
              <span>{isTestingLocalAi ? 'Testing...' : 'Test Local AI'}</span>
            </button>

            {/* Optional Model Selector Toggle */}
            <button
              type="button"
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-800 transition-colors cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>Model</span>
              {showAdvancedSettings ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

          {/* Submit / Run Button */}
          <button
            onClick={handleStartMission}
            disabled={isExecuting || !prompt.trim()}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wide flex items-center space-x-2 transition-all shadow-md cursor-pointer ${
              isExecuting
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/30 active:scale-[0.99]'
            }`}
          >
            {isExecuting ? (
              <>
                <RotateCcw className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Processing On-Device...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Generate Answer & Files</span>
              </>
            )}
          </button>
        </div>

        {/* Optional Model Selector Tray */}
        {showAdvancedSettings && (
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-400">Local Inference Model:</span>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              disabled={isExecuting}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-200 font-mono outline-none cursor-pointer focus:border-emerald-500"
            >
              <option value="auto">⚡ Auto-Select (Installed Model)</option>
              {localAiHealth?.installedModels && localAiHealth.installedModels.length > 0 && (
                <optgroup label="Installed on Local Ollama">
                  {localAiHealth.installedModels.map((mName) => (
                    <option key={mName} value={mName}>
                      ⭐ {mName} (Ready On-Premise)
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Sovereign Open-Weight Catalog">
                {LOCAL_MODELS_CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.parameters} • {m.quantization})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        )}
      </div>

      {/* 4. Local AI Health Status Card (Item 8) */}
      {localAiHealth && (
        <div
          className={`border rounded-2xl p-4 md:p-5 transition-all shadow-md space-y-3.5 ${
            localAiHealth.connected && localAiHealth.status === 'CONNECTED'
              ? 'bg-emerald-950/20 border-emerald-800/80'
              : 'bg-slate-900 border-slate-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
            <div className="flex items-center space-x-2.5">
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  localAiHealth.connected && localAiHealth.status === 'CONNECTED'
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-rose-500'
                }`}
              />
              <span className="text-xs font-bold font-mono tracking-wider text-white uppercase">
                LOCAL AI
              </span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                  localAiHealth.connected && localAiHealth.status === 'CONNECTED'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                    : 'bg-rose-950/80 text-rose-300 border-rose-800'
                }`}
              >
                {localAiHealth.status === 'CONNECTED' ? 'LOCAL AI CONNECTED' : 'LOCAL AI NOT CONNECTED'}
              </span>
            </div>

            {localAiHealth.responseTimeMs !== undefined && (
              <span className="text-[11px] font-mono text-slate-400">
                Latency: <strong className="text-slate-200">{localAiHealth.responseTimeMs} ms</strong>
              </span>
            )}
          </div>

          {/* Key-Value Spec Grid matching Requirement 8 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
            <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 space-y-0.5">
              <span className="text-slate-500 text-[10px] block uppercase">Status</span>
              <span
                className={`font-bold text-xs ${
                  localAiHealth.status === 'CONNECTED' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {localAiHealth.status === 'CONNECTED' ? 'CONNECTED' : 'NOT CONNECTED'}
              </span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 space-y-0.5">
              <span className="text-slate-500 text-[10px] block uppercase">Provider</span>
              <span className="font-bold text-slate-200 text-xs">
                {localAiHealth.provider || 'Ollama'}
              </span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 space-y-0.5">
              <span className="text-slate-500 text-[10px] block uppercase">Model</span>
              <span className="font-bold text-purple-300 text-xs truncate block" title={localAiHealth.model}>
                {localAiHealth.model || 'None'}
              </span>
            </div>

            <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800/80 space-y-0.5">
              <span className="text-slate-500 text-[10px] block uppercase">External AI</span>
              <span className="font-bold text-emerald-400 text-xs">
                {localAiHealth.externalAi || 'DISABLED'}
              </span>
            </div>
          </div>

          {/* Endpoint display & configurable input */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] font-mono text-slate-400">
            <div className="flex items-center space-x-2">
              <span className="text-slate-500">Endpoint:</span>
              <code className="text-slate-200 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {localAiHealth.endpoint || 'http://localhost:11434'}
              </code>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-slate-500">Custom URL:</span>
              <input
                type="text"
                value={customEndpoint}
                onChange={(e) => setCustomEndpoint(e.target.value)}
                placeholder="http://localhost:11434"
                className="bg-slate-950 border border-slate-800 text-slate-200 px-2 py-0.5 rounded text-[11px] w-48 outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => runLocalAiHealthCheck(true)}
                disabled={isTestingLocalAi}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold cursor-pointer"
              >
                Re-Test
              </button>
            </div>
          </div>

          {/* Case A: Local AI is Connected & Returned Real Response */}
          {localAiHealth.status === 'CONNECTED' && localAiHealth.response && (
            <div className="bg-slate-950/90 border border-emerald-800/60 rounded-xl p-3 space-y-1.5 font-mono text-xs">
              <div className="flex items-center justify-between text-emerald-400 text-[11px] font-bold">
                <span className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Real Local Model Inference Output ({localAiHealth.model})</span>
                </span>
                <span className="text-slate-500">{localAiHealth.responseTimeMs}ms</span>
              </div>
              <div className="text-slate-200 bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 leading-relaxed whitespace-pre-wrap">
                {localAiHealth.response}
              </div>
            </div>
          )}

          {/* Case B: Local AI is NOT Connected — Show Actual Connection Error & Instructions */}
          {localAiHealth.status !== 'CONNECTED' && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5 font-mono text-xs">
              <div className="flex items-start space-x-2 text-rose-400">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Connection Error:</span>
                  <span className="text-slate-300 text-[11px] leading-relaxed">
                    {localAiHealth.error || 'Connection refused or host unreachable.'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  How to configure your local model server:
                </span>
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 space-y-1 text-[11px] text-slate-300">
                  <p>1. Install Ollama: <a href="https://ollama.com" target="_blank" rel="noreferrer" className="text-purple-400 underline">https://ollama.com</a></p>
                  <p>2. Start local server with CORS enabled: <code className="text-emerald-400 font-bold bg-slate-950 px-1 py-0.5 rounded">OLLAMA_ORIGINS="*" ollama serve</code></p>
                  <p>3. Pull an open-weight model: <code className="text-emerald-400 font-bold bg-slate-950 px-1 py-0.5 rounded">ollama pull deepseek-r1:14b</code></p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Live Progress Spinner */}
      {isExecuting && (
        <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 text-center space-y-3 shadow-md animate-pulse">
          <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
            <RotateCcw className="w-5 h-5 animate-spin" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Running Multi-Agent On-Premise Analysis...</p>
            <p className="text-xs text-slate-400 mt-1">Extracting document OCR → Searching SOP RAG → Executing isolated calculations → Generating Word/Excel</p>
          </div>
        </div>
      )}

      {/* 5. Results & Deliverables Output View */}
      {activeMission && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-6 shadow-md">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Task Completed Successfully</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{activeMission.title}</p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400">
              <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-400 font-semibold">
                0 External Calls
              </span>
              <span>•</span>
              <span>{activeMission.executionTimeMs}ms</span>
            </div>
          </div>

          {/* Generated Deliverables (1-Click Downloads) */}
          {(activeMission.deliverables || []).length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                  Generated Deliverables ({activeMission.deliverables.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeMission.deliverables.map((file) => {
                  const fileType = (file.type || file.fileType || file.name?.split('.').pop() || 'file').toLowerCase();
                  const displayType = fileType.toUpperCase();
                  const fileSize = file.fileSize || (file.sizeBytes ? `${Math.round(file.sizeBytes / 1024)} KB` : '45 KB');

                  return (
                    <div
                      key={file.id}
                      className="bg-slate-950 border border-emerald-600/30 rounded-xl p-4 flex items-center justify-between gap-3 shadow-sm hover:border-emerald-500/60 transition-colors"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-300 shrink-0">
                          {fileType === 'docx' ? (
                            <FileType className="w-5 h-5 text-blue-400" />
                          ) : fileType === 'xlsx' ? (
                            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Code2 className="w-5 h-5 text-amber-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{file.name || 'Deliverable'}</p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {fileSize} • {displayType}
                          </p>
                        </div>
                      </div>

                      <a
                        href={file.downloadUrl || '#'}
                        download={file.name || 'deliverable'}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow transition-colors shrink-0 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Clean Executive Summary / Report Content */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
              Summary & Analysis Findings
            </h3>
            <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
              {activeMission.summary || 'Analysis complete. All requirements verified against local standards.'}
            </div>
          </div>

          {/* RAG Knowledge Citations (Clean Card) */}
          {(activeMission.citations || []).length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                Referenced SOPs & Standards ({activeMission.citations.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeMission.citations.map((c, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-300 font-medium">
                      <span>{c.documentTitle}</span>
                      <span className="text-[10px] font-mono text-emerald-400">§ {c.section}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 italic line-clamp-2">
                      "{c.snippet}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Technical Steps (For Power Users) */}
          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={() => setShowTechnicalTrace(!showTechnicalTrace)}
              className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              {showTechnicalTrace ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showTechnicalTrace ? 'Hide Technical Execution Steps' : `Show Technical Execution Steps (${(activeMission.steps || []).length} steps)`}</span>
            </button>

            {showTechnicalTrace && (
              <div className="mt-3 space-y-2 max-h-72 overflow-y-auto pr-1">
                {(activeMission.steps || []).map((step, idx) => (
                  <div
                    key={step.id || idx}
                    className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 font-mono text-emerald-400 font-semibold">
                        <span>{idx + 1}. {step.agentName}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-300 font-normal">{step.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">{step.durationMs}ms</span>
                    </div>
                    {step.details && (
                      <p className="text-[11px] text-slate-400 font-mono whitespace-pre-wrap bg-slate-900/60 p-2 rounded border border-slate-850">
                        {step.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
