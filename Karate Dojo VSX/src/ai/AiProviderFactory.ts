import * as vscode from 'vscode';
import { AiProvider } from './AiProvider';
import { GeminiProvider } from './GeminiProvider';
import { OpenAiProvider } from './OpenAiProvider';
import { AnthropicProvider } from './AnthropicProvider';
import { OllamaProvider } from './OllamaProvider';

interface ProviderConfig {
  provider: string;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export class AiProviderFactory {
  static create(cfg: ProviderConfig): AiProvider {
    switch (cfg.provider) {
      case 'gemini':
        return new GeminiProvider(cfg.apiKey, cfg.model, cfg.baseUrl || undefined);
      case 'openai':
        return new OpenAiProvider(cfg.apiKey, cfg.model, cfg.baseUrl || undefined);
      case 'anthropic':
        return new AnthropicProvider(cfg.apiKey, cfg.model, cfg.baseUrl || undefined);
      case 'ollama':
        return new OllamaProvider(cfg.model, cfg.baseUrl || undefined);
      default:
        throw new Error(`Proveedor no soportado: ${cfg.provider}`);
    }
  }

  static fromConfig(config: vscode.WorkspaceConfiguration): AiProvider {
    return AiProviderFactory.create({
      provider: config.get<string>('provider', 'gemini'),
      apiKey: config.get<string>('apiKey', ''),
      model: config.get<string>('model', 'gemini-2.0-flash'),
      baseUrl: config.get<string>('baseUrl', ''),
    });
  }
}
