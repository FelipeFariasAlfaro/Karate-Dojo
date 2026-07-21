import { AiProvider } from './AiProvider';
import { httpPost, httpGet } from '../util/http';

export class OpenAiProvider implements AiProvider {
  constructor(
    private apiKey: string,
    private model: string,
    private baseUrl: string = 'https://api.openai.com'
  ) {}

  async chat(system: string, user: string): Promise<string> {
    const url = `${this.baseUrl}/v1/chat/completions`;
    const body = {
      model: this.model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ],
      temperature: 0.2,
      max_tokens: 4000
    };
    const data = await httpPost(url, body, { Authorization: `Bearer ${this.apiKey}` });
    return data?.choices?.[0]?.message?.content?.trim() || '';
  }

  async listModels(): Promise<string[]> {
    const url = `${this.baseUrl}/v1/models`;
    const data = await httpGet(url, { Authorization: `Bearer ${this.apiKey}` });
    return (data?.data || []).map((m: any) => m.id).sort();
  }
}
