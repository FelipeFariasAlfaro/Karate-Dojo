import { AiProvider } from './AiProvider';
import { httpPost, httpGet } from '../util/http';

export class AnthropicProvider implements AiProvider {
  constructor(
    private apiKey: string,
    private model: string,
    private baseUrl: string = 'https://api.anthropic.com'
  ) {}

  async chat(system: string, user: string): Promise<string> {
    const url = `${this.baseUrl}/v1/messages`;
    const body = {
      model: this.model,
      system,
      max_tokens: 4000,
      temperature: 0.2,
      messages: [{ role: 'user', content: user }]
    };
    const headers = {
      'x-api-key': this.apiKey,
      'anthropic-version': '2023-06-01'
    };
    const data = await httpPost(url, body, headers);
    const blocks = data?.content || [];
    return blocks.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('').trim();
  }

  async listModels(): Promise<string[]> {
    const url = `${this.baseUrl}/v1/models`;
    const headers = { 'x-api-key': this.apiKey, 'anthropic-version': '2023-06-01' };
    const data = await httpGet(url, headers);
    return (data?.data || []).map((m: any) => m.id).sort().reverse();
  }
}
