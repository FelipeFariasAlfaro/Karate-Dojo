export interface AiProvider {
  chat(system: string, user: string): Promise<string>;
  listModels(): Promise<string[]>;
}
