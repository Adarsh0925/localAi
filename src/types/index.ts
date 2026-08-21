export type UserRole = 'Admin' | 'Manager' | 'Engineer' | 'Analyst' | 'Viewer';

export type ModelType = 'general' | 'coding' | 'vision' | 'fast' | 'reasoning';
export type ProviderType = 'ollama' | 'vllm' | 'llamacpp' | 'local-embedded';

export interface LocalModel {
  id: string;
  name: string;
  provider: ProviderType;
  type: ModelType;
  parameters: string;
  quantization: string;
  contextWindow: number;
  visionSupport: boolean;
  codingSupport: boolean;
  reasoningSupport: boolean;
  tokensPerSec: number;
  memoryRequiredGB: number;
  status: 'active' | 'standby' | 'downloading' | 'disabled';
  endpoint: string;
  description: string;
}

export interface AgentStep {
  id: string;
  name: string;
  agentName: string;
  toolUsed?: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  summary: string;
  details?: string;
  timestamp: string;
  durationMs?: number;
  outputData?: any;
}

export interface Citation {
  documentId: string;
  documentTitle: string;
  pageNumber?: number;
  section?: string;
  snippet: string;
  similarityScore: number;
}

export interface DeliverableFile {
  id: string;
  name: string;
  type: 'docx' | 'xlsx' | 'pptx' | 'pdf' | 'py' | 'csv' | 'txt' | 'json' | string;
  fileType?: string;
  fileSize?: string;
  sizeBytes: number;
  generatedByAgent: string;
  timestamp: string;
  downloadUrl?: string;
  blob?: Blob;
  summary: string;
  dataContent?: any;
}

export interface Mission {
  id: string;
  title: string;
  goal: string;
  summary?: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'failed';
  priority: 'High' | 'Critical' | 'Medium' | 'Normal';
  modelUsed: string;
  assignedAgents: string[];
  steps: AgentStep[];
  attachedFiles: string[];
  citations: Citation[];
  deliverables: DeliverableFile[];
  createdAt: string;
  updatedAt: string;
  executionTimeMs: number;
  externalCallsCount: 0;
  auditId: string;
}

export interface KnowledgeDocument {
  id: string;
  collectionId: string;
  title: string;
  category: string;
  fileType: string;
  sizeBytes: number;
  chunkCount: number;
  status: 'indexed' | 'indexing' | 'failed';
  createdAt: string;
  author: string;
  classification: 'Confidential' | 'Secret' | 'Internal Restricted';
  contentSummary: string;
  rawText: string;
  chunks?: DocumentChunk[];
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  pageNumber?: number;
  sectionHeader?: string;
  text: string;
  keywords: string[];
}

export interface KnowledgeCollection {
  id: string;
  name: string;
  description: string;
  documentCount: number;
  totalSizeBytes: number;
  domain: string;
  color: string;
  updatedAt: string;
}

export interface AgentDefinition {
  id: string;
  name: string;
  role: string;
  specialization: string;
  capabilities: string[];
  allowedTools: string[];
  recommendedModelType: ModelType;
  systemPrompt: string;
  status: 'ready' | 'busy' | 'disabled';
  color: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: 'file' | 'ocr' | 'rag' | 'sandbox' | 'deliverable' | 'verification';
  parametersSchema: Record<string, any>;
  isSandboxed: boolean;
  requiredRole: UserRole;
  executionCount: number;
}

export interface SandboxExecutionResult {
  executionId: string;
  code: string;
  language: 'python' | 'javascript';
  status: 'success' | 'runtime_error' | 'timeout' | 'security_violation';
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  memoryUsageMb: number;
  networkAttemptsBlocked: number;
  verificationPassed: boolean;
  computedValues?: Record<string, any>;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userRole: UserRole;
  action: string;
  missionId?: string;
  modelUsed?: string;
  toolsInvoked: string[];
  filesAccessed: string[];
  externalCallsMade: 0;
  status: 'SUCCESS' | 'WARNING' | 'DENIED';
  hashSignature: string;
  details: string;
}

export interface SovereigntyMetrics {
  airGappedStatus: 'STRICT_AIR_GAP_ACTIVE' | 'ISOLATED_LAN';
  externalApiCalls: 0;
  externalNetworkAttemptsBlocked: number;
  localInferenceUptime: string;
  activeModelName: string;
  activeProvider: string;
  gpuDevice: string;
  gpuVramUsedGB: number;
  gpuVramTotalGB: number;
  gpuTemperatureC: number;
  totalMissionsProcessed: number;
  documentsIndexedCount: number;
  securityComplianceScore: number;
}
