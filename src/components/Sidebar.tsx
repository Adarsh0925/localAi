import React from 'react';
import {
  Sparkles,
  Compass,
  Database,
  Cpu,
  Bot,
  FolderLock,
  Wrench,
  FileCheck,
  ShieldAlert,
  ServerCog,
  LayoutDashboard,
  Sliders,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  FileText
} from 'lucide-react';

export type NavView =
  | 'dashboard'
  | 'workspace'
  | 'missions'
  | 'knowledge'
  | 'models'
  | 'agents'
  | 'files'
  | 'tools'
  | 'audit'
  | 'sovereignty'
  | 'deployment';

interface SidebarProps {
  currentView: NavView;
  onSelectView: (view: NavView) => void;
  missionsCount: number;
  documentsCount: number;
  modelsCount: number;
  auditCount: number;
  isSimpleMode: boolean;
  onToggleSimpleMode: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  missionsCount,
  documentsCount,
  modelsCount,
  auditCount,
  isSimpleMode,
  onToggleSimpleMode
}) => {
  // Simple navigation items for normal users
  const simpleNavItems = [
    {
      id: 'workspace' as NavView,
      label: 'AI Assistant',
      description: 'Ask questions & draft documents',
      icon: Sparkles,
      badge: 'Chat',
    },
    {
      id: 'missions' as NavView,
      label: 'Tasks & Deliverables',
      description: 'Generated Word & Excel files',
      icon: FileCheck,
      badge: missionsCount > 0 ? `${missionsCount}` : undefined,
    },
    {
      id: 'knowledge' as NavView,
      label: 'Knowledge & Files',
      description: 'SOPs, manuals & documents',
      icon: Database,
      badge: `${documentsCount}`,
    },
    {
      id: 'sovereignty' as NavView,
      label: 'Security & Air-Gap',
      description: 'Zero external network calls',
      icon: ShieldCheck,
      badge: '100% Private',
    },
  ];

  // Advanced categorized items for technical power users
  const advancedNavCategories = [
    {
      category: 'Workspace & Tasks',
      items: [
        { id: 'dashboard' as NavView, label: 'Overview Dashboard', icon: LayoutDashboard },
        { id: 'workspace' as NavView, label: 'AI Workspace & Pipeline', icon: Sparkles },
        { id: 'missions' as NavView, label: 'Task Execution History', icon: Compass, badge: missionsCount > 0 ? `${missionsCount}` : undefined },
      ],
    },
    {
      category: 'Intelligence & Models',
      items: [
        { id: 'knowledge' as NavView, label: 'Knowledge Base (RAG)', icon: Database, badge: `${documentsCount} docs` },
        { id: 'models' as NavView, label: 'Local Model Registry', icon: Cpu, badge: `${modelsCount}` },
        { id: 'agents' as NavView, label: 'Agent Pipeline Manager', icon: Bot },
      ],
    },
    {
      category: 'Sandbox & Files',
      items: [
        { id: 'files' as NavView, label: 'Confidential File Vault', icon: FolderLock },
        { id: 'tools' as NavView, label: 'Python Sandbox Tools', icon: Wrench },
      ],
    },
    {
      category: 'Governance & Air-Gap',
      items: [
        { id: 'audit' as NavView, label: 'Immutable Audit Logs', icon: FileCheck, badge: `${auditCount}` },
        { id: 'sovereignty' as NavView, label: 'Sovereignty Firewall', icon: ShieldAlert },
        { id: 'deployment' as NavView, label: 'Air-Gap Packaging', icon: ServerCog },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0 select-none overflow-y-auto">
      {/* Navigation section */}
      <div className="p-3 space-y-4">
        {isSimpleMode ? (
          /* Simple Minimalist Mode Navigation */
          <div className="space-y-1">
            <p className="px-3 pt-1 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 font-mono">
              Main Menu
            </p>
            <div className="space-y-1">
              {simpleNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onSelectView(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left cursor-pointer ${
                      isActive
                        ? 'bg-emerald-950/70 text-emerald-300 font-semibold border border-emerald-800/80 shadow-sm'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white border border-transparent'
                    }`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className={`p-1.5 rounded-lg ${isActive ? 'bg-emerald-900/80 text-emerald-400' : 'bg-slate-900 text-slate-400'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="font-semibold leading-tight">{item.label}</p>
                        <p className="text-[10px] text-slate-400 font-normal truncate mt-0.5">{item.description}</p>
                      </div>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                        isActive
                          ? 'bg-emerald-900/90 text-emerald-200 border-emerald-700'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Advanced Mode Navigation with full categories */
          <div className="space-y-4">
            {advancedNavCategories.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 font-mono">
                  {cat.category}
                </p>
                <div className="space-y-0.5">
                  {cat.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onSelectView(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                          isActive
                            ? 'bg-slate-800 text-white font-semibold shadow-sm border border-slate-700'
                            : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 bg-slate-900 text-slate-400 border-slate-800">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Mode switcher and clean privacy badge */}
      <div className="p-3 border-t border-slate-850 space-y-2">
        <button
          onClick={onToggleSimpleMode}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-300 transition-colors cursor-pointer"
        >
          <div className="flex items-center space-x-2">
            <Sliders className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs">{isSimpleMode ? 'Show Advanced Tools' : 'Switch to Simple UI'}</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
            {isSimpleMode ? 'Off' : 'On'}
          </span>
        </button>

        <div className="px-3 py-2 bg-slate-900/70 border border-slate-800/80 rounded-lg flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-medium text-slate-300">Local Air-Gap</span>
          </div>
          <span className="font-mono text-emerald-400">0 Outbound</span>
        </div>
      </div>
    </aside>
  );
};
