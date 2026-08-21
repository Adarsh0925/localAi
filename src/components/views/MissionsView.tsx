import React, { useState } from 'react';
import {
  FileCheck,
  CheckCircle2,
  Download,
  Search,
  FileText,
  ShieldCheck,
  Sparkles,
  FileSpreadsheet,
  FileType,
  Code2,
  Clock
} from 'lucide-react';
import { Mission } from '../../types';

interface MissionsViewProps {
  missions: Mission[];
  onSelectMission: (mission: Mission) => void;
  onNavigateToWorkspace: () => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  missions,
  onSelectMission,
  onNavigateToWorkspace,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMission, setSelectedMission] = useState<Mission | null>(missions[0] || null);

  const filteredMissions = (missions || []).filter(
    (m) =>
      (m?.title || '').toLowerCase().includes((searchQuery || '').toLowerCase()) ||
      (m?.summary || '').toLowerCase().includes((searchQuery || '').toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl">
        <div>
          <div className="flex items-center space-x-2">
            <FileCheck className="w-5 h-5 text-emerald-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">Tasks & Deliverables</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Review past analysis results and download generated Word (.docx) and Excel (.xlsx) files.
          </p>
        </div>

        <button
          onClick={onNavigateToWorkspace}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center space-x-2 shadow cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (5 cols): Tasks List */}
        <div className="lg:col-span-5 space-y-3">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search past tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredMissions.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-slate-900 border border-slate-800 rounded-xl">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-50 text-slate-400" />
                <p className="text-xs">No matching tasks found.</p>
              </div>
            ) : (
              filteredMissions.map((m) => {
                const isSelected = selectedMission?.id === m.id;
                const statusStr = (m?.status || 'completed').toUpperCase();
                return (
                  <div
                    key={m.id}
                    onClick={() => setSelectedMission(m)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-slate-850 border-emerald-500/80 shadow-sm'
                        : 'bg-slate-900 border-slate-800 hover:bg-slate-850/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white truncate max-w-[240px]">
                        {m.title || 'Untitled Task'}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {statusStr}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                      {m.summary}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/80 text-[10px] text-slate-500">
                      <span>{m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : 'Recent'}</span>
                      <span className="text-emerald-400 font-medium">
                        {(m.deliverables || []).length} file(s) generated
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column (7 cols): Selected Mission Detailed Inspection */}
        <div className="lg:col-span-7 space-y-4">
          {selectedMission ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-5 shadow-sm">
              {/* Task Header */}
              <div className="space-y-2 pb-4 border-b border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700">
                    Task Details
                  </span>
                  <div className="flex items-center space-x-1.5 text-xs text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Air-Gapped (0 External Calls)</span>
                  </div>
                </div>

                <h2 className="text-base font-bold text-white">{selectedMission.title}</h2>
                <div className="flex items-center space-x-3 text-xs text-slate-400">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Duration: {selectedMission.executionTimeMs || 0}ms</span>
                  </span>
                </div>
              </div>

              {/* Generated Deliverables Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                  Downloadable Deliverables ({(selectedMission.deliverables || []).length})
                </h3>

                {(selectedMission.deliverables || []).length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No files were generated in this run.</p>
                ) : (
                  <div className="space-y-2.5">
                    {(selectedMission.deliverables || []).map((deliv) => {
                      const dType = (deliv.type || deliv.fileType || deliv.name?.split('.').pop() || 'file').toLowerCase();
                      const dDisplayType = dType.toUpperCase();
                      const dSize = deliv.fileSize || (deliv.sizeBytes ? `${Math.round(deliv.sizeBytes / 1024)} KB` : '45 KB');

                      return (
                        <div
                          key={deliv.id}
                          className="bg-slate-950 border border-emerald-600/30 rounded-xl p-4 flex items-center justify-between gap-3 shadow-sm hover:border-emerald-500/60 transition-colors"
                        >
                          <div className="flex items-center space-x-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-300 shrink-0">
                              {dType === 'docx' ? (
                                <FileType className="w-5 h-5 text-blue-400" />
                              ) : dType === 'xlsx' ? (
                                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                              ) : (
                                <Code2 className="w-5 h-5 text-amber-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-white truncate">{deliv.name || 'Deliverable'}</p>
                              <p className="text-[11px] text-slate-400 font-mono">
                                {dSize} • {dDisplayType}
                              </p>
                            </div>
                          </div>

                          <a
                            href={deliv.downloadUrl || '#'}
                            download={deliv.name || 'deliverable'}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow transition-colors shrink-0 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Summary / Result Text */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                  Executive Summary
                </h3>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                  {selectedMission.summary}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
              <FileText className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-400" />
              <p className="text-sm">Select a task from the list to view deliverables.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
