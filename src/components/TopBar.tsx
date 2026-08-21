import React from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  User, 
  Sliders, 
  Sparkles,
  Lock
} from 'lucide-react';
import { UserRole } from '../types';

interface TopBarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  activeModelName: string;
  isSimpleMode: boolean;
  onToggleSimpleMode: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ 
  currentRole, 
  onRoleChange, 
  activeModelName,
  isSimpleMode,
  onToggleSimpleMode
}) => {
  return (
    <header className="h-14 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-slate-100 flex items-center justify-between px-5 select-none shrink-0 z-30">
      {/* Left: Clean Brand */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
          <ShieldCheck className="w-4 h-4" />
        </div>
        <div className="flex items-center space-x-2">
          <span className="font-bold tracking-tight text-white text-sm">Sovereign AI</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-800/60 text-[11px] font-mono text-emerald-300 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Private & Air-Gapped</span>
          </span>
        </div>
      </div>

      {/* Right: Mode Switcher, Role, Profile */}
      <div className="flex items-center space-x-3">
        {/* Simple vs Advanced Mode Toggle */}
        <button
          onClick={onToggleSimpleMode}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
            isSimpleMode
              ? 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-750'
              : 'bg-indigo-950 text-indigo-200 border-indigo-800 hover:bg-indigo-900'
          }`}
          title={isSimpleMode ? 'Switch to Advanced Power User view' : 'Switch to Minimalist view'}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{isSimpleMode ? 'Simple Mode' : 'Advanced Mode'}</span>
        </button>

        {/* Model Tag (Only show if not simple or compact) */}
        {!isSimpleMode && (
          <div className="hidden md:flex items-center space-x-1.5 bg-slate-950 border border-slate-800 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-300">
            <Cpu className="w-3 h-3 text-blue-400" />
            <span className="text-slate-400">Model:</span>
            <span className="text-emerald-400 truncate max-w-[130px]">{(activeModelName || 'DeepSeek-R1').split(' ')[0]}</span>
          </div>
        )}

        {/* Role Switcher */}
        <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1">
          <Lock className="w-3 h-3 text-slate-400" />
          <select
            value={currentRole}
            onChange={(e) => onRoleChange(e.target.value as UserRole)}
            className="bg-transparent text-xs text-slate-300 font-medium outline-none cursor-pointer pr-1"
          >
            <option value="Engineer" className="bg-slate-900 text-slate-200">Engineer</option>
            <option value="Analyst" className="bg-slate-900 text-slate-200">Analyst</option>
            <option value="Manager" className="bg-slate-900 text-slate-200">Manager</option>
            <option value="Admin" className="bg-slate-900 text-slate-200">Admin</option>
            <option value="Viewer" className="bg-slate-900 text-slate-200">Viewer</option>
          </select>
        </div>

        {/* User Avatar */}
        <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 text-xs font-semibold">
          <User className="w-3.5 h-3.5" />
        </div>
      </div>
    </header>
  );
};
