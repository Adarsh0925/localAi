import { LocalModel, ModelType, ProviderType } from '../../types';

export interface ModelInferenceOptions {
  modelId: string;
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  imageData?: string; // base64 or file path
  contextDocuments?: string[];
  streamingCallback?: (chunk: string) => void;
}

export interface ModelInferenceResponse {
  text: string;
  modelUsed: string;
  provider: ProviderType;
  promptTokens: number;
  completionTokens: number;
  latencyMs: number;
  finishReason: 'stop' | 'length' | 'tool_call';
  isRealLocalInference: boolean;
  error?: string;
}

export interface IModelProvider {
  type: ProviderType;
  name: string;
  endpoint: string;
  isAvailable(): Promise<boolean>;
  generate(options: ModelInferenceOptions): Promise<ModelInferenceResponse>;
}

export class OllamaProvider implements IModelProvider {
  type: ProviderType = 'ollama';
  name = 'Ollama Local Daemon';
  endpoint = 'http://localhost:11434';

  constructor(endpoint?: string) {
    if (endpoint) this.endpoint = endpoint;
  }

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch('/api/models/health').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        return Boolean(data.connected);
      }
      return false;
    } catch {
      return false;
    }
  }

  async generate(options: ModelInferenceOptions): Promise<ModelInferenceResponse> {
    const startTime = performance.now();

    // Direct pass-through of user prompt
    let fullPrompt = options.prompt;
    if (options.contextDocuments && options.contextDocuments.length > 0) {
      fullPrompt = `CONTEXT:\n${options.contextDocuments.join('\n\n')}\n\nUSER PROMPT:\n${options.prompt}`;
    }

    try {
      const response = await fetch('/api/models/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: options.modelId,
          prompt: fullPrompt,
          systemPrompt: options.systemPrompt,
          stream: false,
        }),
      });

      const data = await response.json();
      const latencyMs = Math.round(performance.now() - startTime);

      if (response.ok && data.success && typeof data.response === 'string') {
        return {
          text: data.response,
          modelUsed: data.model || options.modelId,
          provider: 'ollama',
          promptTokens: data.promptTokens || Math.round(fullPrompt.length / 4),
          completionTokens: data.evalCount || Math.round(data.response.length / 4),
          latencyMs,
          finishReason: 'stop',
          isRealLocalInference: true,
        };
      }

      const errorMsg = data.message || data.error || 'Local model server is unavailable.';
      return {
        text: `[LOCAL AI NOT CONNECTED]\n\n${errorMsg}\n\nTo enable local inference on your workstation:\n1. Run: ollama serve\n2. Run: ollama pull ${options.modelId || 'qwen2.5-coder:7b'}\n3. Check status in the "Test Local AI" health panel.`,
        modelUsed: options.modelId,
        provider: 'ollama',
        promptTokens: 0,
        completionTokens: 0,
        latencyMs,
        finishReason: 'stop',
        isRealLocalInference: false,
        error: errorMsg,
      };
    } catch (err: any) {
      const latencyMs = Math.round(performance.now() - startTime);
      return {
        text: `[LOCAL AI NOT CONNECTED]\n\nFailed to connect to local model server endpoint: ${err.message || 'Connection refused'}.\n\nEnsure Ollama is running locally on http://localhost:11434.`,
        modelUsed: options.modelId,
        provider: 'ollama',
        promptTokens: 0,
        completionTokens: 0,
        latencyMs,
        finishReason: 'stop',
        isRealLocalInference: false,
        error: err.message,
      };
    }
  }
}

export class VLLMProvider implements IModelProvider {
  type: ProviderType = 'vllm';
  name = 'vLLM Server';
  endpoint = 'http://localhost:8000/v1';

  constructor(endpoint?: string) {
    if (endpoint) this.endpoint = endpoint;
  }

  async isAvailable(): Promise<boolean> {
    try {
      const res = await fetch('/api/models/health').catch(() => null);
      if (res && res.ok) {
        const data = await res.json();
        return Boolean(data.connected && data.provider?.includes('vllm'));
      }
      return false;
    } catch {
      return false;
    }
  }

  async generate(options: ModelInferenceOptions): Promise<ModelInferenceResponse> {
    const startTime = performance.now();
    try {
      const response = await fetch('/api/models/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: options.modelId,
          prompt: options.prompt,
          systemPrompt: options.systemPrompt,
        }),
      });
      const data = await response.json();
      const latencyMs = Math.round(performance.now() - startTime);

      if (response.ok && data.success && typeof data.response === 'string') {
        return {
          text: data.response,
          modelUsed: data.model || options.modelId,
          provider: 'vllm',
          promptTokens: Math.round(options.prompt.length / 4),
          completionTokens: Math.round(data.response.length / 4),
          latencyMs,
          finishReason: 'stop',
          isRealLocalInference: true,
        };
      }

      return {
        text: `[LOCAL vLLM NOT CONNECTED]\n\n${data.message || 'vLLM server not responding.'}`,
        modelUsed: options.modelId,
        provider: 'vllm',
        promptTokens: 0,
        completionTokens: 0,
        latencyMs,
        finishReason: 'stop',
        isRealLocalInference: false,
        error: data.error,
      };
    } catch (err: any) {
      return {
        text: `[LOCAL vLLM NOT CONNECTED]\n\nConnection error: ${err.message}`,
        modelUsed: options.modelId,
        provider: 'vllm',
        promptTokens: 0,
        completionTokens: 0,
        latencyMs: Math.round(performance.now() - startTime),
        finishReason: 'stop',
        isRealLocalInference: false,
        error: err.message,
      };
    }
  }
}

export class LlamaCppProvider implements IModelProvider {
  type: ProviderType = 'llamacpp';
  name = 'llama.cpp Engine';
  endpoint = 'http://localhost:8080/completion';

  async isAvailable(): Promise<boolean> {
    return false;
  }

  async generate(options: ModelInferenceOptions): Promise<ModelInferenceResponse> {
    return new OllamaProvider().generate(options);
  }
}
