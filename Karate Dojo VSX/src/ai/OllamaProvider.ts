import { AiProvider } from './AiProvider';
import { httpPost, httpGet } from '../util/http';

export class OllamaProvider implements AiProvider {
  constructor(
    private model: string,
    private baseUrl: string = 'http://localhost:11434'
  ) {}

  async chat(system: string, user: string): Promise<string> {
    const url = `${this.baseUrl}/api/chat`;
    const body = {
      model: this.model,
      stream: false,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ]
    };
    const data = await httpPost(url, body);
    return data?.message?.content?.trim() || '';
  }

  async listModels(): Promise<string[]> {
    const url = `${this.baseUrl}/api/tags`;
    const data = await httpGet(url);
    return (data?.models || []).map((m: any) => m.name).sort();
  }
}
