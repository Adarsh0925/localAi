/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TopBar } from './components/TopBar';
import { Sidebar, NavView } from './components/Sidebar';
import { DashboardView } from './components/views/DashboardView';
import { AIWorkspaceView } from './components/views/AIWorkspaceView';
import { MissionsView } from './components/views/MissionsView';
import { KnowledgeBaseView } from './components/views/KnowledgeBaseView';
import { ModelRegistryView } from './components/views/ModelRegistryView';
import { AgentsView } from './components/views/AgentsView';
import { FileVaultView } from './components/views/FileVaultView';
import { ToolsView } from './components/views/ToolsView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { SovereigntyCenterView } from './components/views/SovereigntyCenterView';
import { OfflineDeployView } from './components/views/OfflineDeployView';

import { UserRole, Mission, LocalModel, SovereigntyMetrics } from './types';
import { LOCAL_MODELS_CATALOG } from './services/ai/modelRegistry';
import { defaultKnowledgeBase } from './services/rag/knowledgeBaseService';
import { defaultAuditLogger } from './services/sovereignty/auditLogger';
import { defaultSovereigntyMonitor } from './services/sovereignty/sovereigntyMonitor';
import { defaultAgentOrchestrator } from './services/agents/agentOrchestrator';

export default function App() {
  const [isSimpleMode, setIsSimpleMode] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<NavView>('workspace');
  const [currentRole, setCurrentRole] = useState<UserRole>('Engineer');
  const [activeModel, setActiveModel] = useState<LocalModel>(LOCAL_MODELS_CATALOG[0]);
  const [missions, setMissions] = useState<Mission[]>(defaultAgentOrchestrator.getAllMissions());
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [metrics, setMetrics] = useState<SovereigntyMetrics>(defaultSovereigntyMonitor.getMetrics());

  const handleMissionCompleted = (newMission: Mission) => {
    setMissions([newMission, ...missions.filter((m) => m.id !== newMission.id)]);
    setMetrics(defaultSovereigntyMonitor.getMetrics());
  };

  const handleStartDemoMission = async (demoType: 'inspection' | 'coding' | 'multimodal') => {
    setCurrentView('workspace');
    let prompt = '';
    let files: string[] = [];
    let modelId = 'auto';

    if (demoType === 'inspection') {
      prompt = 'Read this scanned UTG inspection report for Column C-102, identify minimum wall thickness findings, compare with SOP-REF-204 in our knowledge base, verify the safety deficit in the sandbox, and prepare an official Word (.docx) approval note.';
      files = ['Scanned_UTG_Inspection_Report_C102.pdf'];
    } else if (demoType === 'coding') {
      prompt = 'Write Python 3.12 code to analyze refinery_boiler_telemetry_2026.csv, calculate average, peak vibration and steam temperature, verify against ISO 10816-3 limits in the sandbox, and export an Excel (.xlsx) sheet.';
      files = ['refinery_boiler_telemetry_2026.csv'];
      modelId = 'qwen2.5-coder-14b';
    } else {
      prompt = 'Analyze this P&ID drawing schematic, extract all safety relief valves and emergency isolation valves (ESDV-101, PRV-301), and cross-check design setpoints against refinery safety standards.';
      files = ['PID_Refinery_Flash_Depressurization_Rev04.pdf'];
      modelId = 'llama-3.2-11b-vision';
    }

    const completed = await defaultAgentOrchestrator.executeMission(
      prompt.substring(0, 50) + '...',
      prompt,
      files,
      modelId,
      (_step, currentMission) => {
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
    if (completed) {
      const fullCompleted: Mission = {
        ...completed,
        steps: completed.steps || [],
        citations: completed.citations || [],
        deliverables: completed.deliverables || [],
      };
      setActiveMission(fullCompleted);
      handleMissionCompleted(fullCompleted);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans select-none antialiased">
      {/* Clean Top Bar */}
      <TopBar
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        activeModelName={activeModel.name}
        isSimpleMode={isSimpleMode}
        onToggleSimpleMode={() => setIsSimpleMode(!isSimpleMode)}
      />

      {/* Main Content Area: Sidebar + Scrollable View */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          currentView={currentView}
          onSelectView={setCurrentView}
          missionsCount={missions.length}
          documentsCount={defaultKnowledgeBase.getDocuments().length}
          modelsCount={LOCAL_MODELS_CATALOG.length}
          auditCount={defaultAuditLogger.getLogs().length}
          isSimpleMode={isSimpleMode}
          onToggleSimpleMode={() => setIsSimpleMode(!isSimpleMode)}
        />

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-950 relative">
          {currentView === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              recentMissions={missions}
              onStartDemoMission={handleStartDemoMission}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'workspace' && (
            <AIWorkspaceView
              onMissionCompleted={handleMissionCompleted}
              activeMission={activeMission}
              setActiveMission={setActiveMission}
            />
          )}

          {currentView === 'missions' && (
            <MissionsView
              missions={missions}
              onSelectMission={(m) => {
                setActiveMission(m);
                setCurrentView('workspace');
              }}
              onNavigateToWorkspace={() => setCurrentView('workspace')}
            />
          )}

          {currentView === 'knowledge' && <KnowledgeBaseView />}

          {currentView === 'models' && (
            <ModelRegistryView
              activeModelId={activeModel.id}
              onSelectActiveModel={setActiveModel}
            />
          )}

          {currentView === 'agents' && <AgentsView />}

          {currentView === 'files' && <FileVaultView />}

          {currentView === 'tools' && <ToolsView />}

          {currentView === 'audit' && <AuditLogsView />}

          {currentView === 'sovereignty' && (
            <SovereigntyCenterView
              metrics={metrics}
              onToggleAirGap={(enabled) => {
                defaultSovereigntyMonitor.setStrictAirGap(enabled);
                setMetrics(defaultSovereigntyMonitor.getMetrics());
              }}
            />
          )}

          {currentView === 'deployment' && <OfflineDeployView />}
        </main>
      </div>
    </div>
  );
}
