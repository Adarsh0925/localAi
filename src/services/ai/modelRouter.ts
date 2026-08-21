import { LocalModel, ModelType } from '../../types';
import { LOCAL_MODELS_CATALOG } from './modelRegistry';
import { IModelProvider, OllamaProvider, VLLMProvider, LlamaCppProvider } from './modelProvider';

export interface RouteDecision {
  selectedModel: LocalModel;
  provider: IModelProvider;
  reason: string;
  confidence: number;
  detectedIntent: 'CODING_SANDBOX' | 'MULTIMODAL_VISION' | 'DEEP_REASONING' | 'FAST_TRIAGE' | 'GENERAL_DOCUMENT';
}

export class ModelRouter {
  private models: LocalModel[];
  private providers: Map<string, IModelProvider>;

  constructor(customModels?: LocalModel[]) {
    this.models = customModels || LOCAL_MODELS_CATALOG;
    this.providers = new Map();
    this.providers.set('ollama', new OllamaProvider());
    this.providers.set('vllm', new VLLMProvider());
    this.providers.set('llamacpp', new LlamaCppProvider());
  }

  public getModels(): LocalModel[] {
    return this.models;
  }

  public getModelById(id: string): LocalModel | undefined {
    return this.models.find((m) => m.id.toLowerCase() === id.toLowerCase() || m.name.toLowerCase() === id.toLowerCase());
  }

  public getProvider(providerType: string): IModelProvider {
    return this.providers.get(providerType) || this.providers.get('ollama')!;
  }

  public routeTask(taskDescription: string, hasImages = false, requestedModelId?: string): RouteDecision {
    if (requestedModelId && requestedModelId !== 'auto') {
      const explicit = this.getModelById(requestedModelId) || {
        id: requestedModelId,
        name: requestedModelId,
        provider: 'ollama' as const,
        type: 'general' as const,
        parameters: 'Local',
        quantization: 'GGUF',
        contextWindow: 32768,
        visionSupport: requestedModelId.includes('vision') || requestedModelId.includes('vl'),
        codingSupport: requestedModelId.includes('coder') || requestedModelId.includes('code'),
        reasoningSupport: requestedModelId.includes('r1') || requestedModelId.includes('reasoning'),
        tokensPerSec: 35,
        memoryRequiredGB: 8,
        status: 'active' as const,
        endpoint: 'http://localhost:11434',
        description: `Local Ollama model ${requestedModelId}`,
      };
      return {
        selectedModel: explicit,
        provider: this.getProvider(explicit.provider),
        reason: `Designated local model: ${explicit.name}`,
        confidence: 1.0,
        detectedIntent: this.mapModelTypeToIntent(explicit.type),
      };
    }

    const text = taskDescription.toLowerCase();

    // 1. Multimodal / Vision check only if actual image files are provided
    if (hasImages || text.includes('.png') || text.includes('.jpg') || text.includes('camera photo')) {
      const visionModel = this.models.find((m) => m.visionSupport && m.status === 'active') || this.models[2];
      return {
        selectedModel: visionModel,
        provider: this.getProvider(visionModel.provider),
        reason: 'Visual input detected. Routed to local vision model.',
        confidence: 0.95,
        detectedIntent: 'MULTIMODAL_VISION',
      };
    }

    // 2. Coding check
    if (text.includes('python code') || text.includes('run script') || text.includes('sandbox execution') || text.includes('dataframe')) {
      const coderModel = this.models.find((m) => m.type === 'coding' && m.status === 'active') || this.models[1];
      return {
        selectedModel: coderModel,
        provider: this.getProvider(coderModel.provider),
        reason: 'Code task. Routed to local coding model.',
        confidence: 0.96,
        detectedIntent: 'CODING_SANDBOX',
      };
    }

    // 3. General query (default)
    const generalModel = this.models.find((m) => m.type === 'general' && m.status === 'active') || this.models[0];
    return {
      selectedModel: generalModel,
      provider: this.getProvider(generalModel.provider),
      reason: 'General prompt. Routed to local LLM.',
      confidence: 0.9,
      detectedIntent: 'GENERAL_DOCUMENT',
    };
  }

  private mapModelTypeToIntent(type: ModelType): RouteDecision['detectedIntent'] {
    switch (type) {
      case 'coding': return 'CODING_SANDBOX';
      case 'vision': return 'MULTIMODAL_VISION';
      case 'reasoning': return 'DEEP_REASONING';
      case 'fast': return 'FAST_TRIAGE';
      default: return 'GENERAL_DOCUMENT';
    }
  }
}

export const defaultModelRouter = new ModelRouter();
