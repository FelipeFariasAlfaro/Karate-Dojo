import { AiProvider } from './AiProvider';
import { httpPost, httpGet } from '../util/http';

export class GeminiProvider implements AiProvider {
  constructor(
    private apiKey: string,
    private model: string,
    private baseUrl: string = 'https://generativelanguage.googleapis.com/v1beta'
  ) {}

  async chat(system: string, user: string): Promise<string> {
    const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;
    const body = {
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 4000 }
    };
    const data = await httpPost(url, body);
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
  }

  async listModels(): Promise<string[]> {
    const url = `${this.baseUrl}/models?pageSize=100&key=${this.apiKey}`;
    const data = await httpGet(url);
    return (data?.models || [])
      .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent'))
      .map((m: any) => (m.name || '').replace('models/', ''))
      .sort()
      .reverse();
  }
}
