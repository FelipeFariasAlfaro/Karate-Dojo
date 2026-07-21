import { AiProvider } from '../ai/AiProvider';
import { KarateKnowledge } from '../knowledge/KarateKnowledge';

export class FeatureGenerator {
  constructor(private ai: AiProvider, private knowledge: KarateKnowledge) {}

  async generate(input: string, inputType: string, additionalContext?: string): Promise<string> {
    const relevantDocs = this.knowledge.search(this.getSearchQuery(inputType), 6);
    const context = relevantDocs.map(d => d.content).join('\n---\n');

    const system =
      `Eres un experto en Karate Framework (2026). Generas archivos .feature completos ` +
      `y profesionales a partir de la entrada del usuario.\n\n` +
      `REGLAS:\n` +
      `1. Genera un .feature válido con Feature, Background (url base), y múltiples Scenarios.\n` +
      `2. Incluye: happy path, error cases (400, 401, 404, 500) y edge cases.\n` +
      `3. Agrega tags (@smoke, @regression, @negative).\n` +
      `4. Si el input es un curl, extrae: método, URL, headers, body, query params.\n` +
      `5. Si es un contrato/swagger, genera scenarios para cada endpoint y método.\n` +
      `6. Si es una colección JSON/Postman, genera un feature por cada request.\n` +
      `7. Para las validaciones del response:\n` +
      `   - Si el usuario proporciona un body response de ejemplo, usa match con los campos reales.\n` +
      `   - Si NO hay información sobre la respuesta, valida SOLO el status code.\n` +
      `   - NUNCA asumas el tipo de response (array, object, etc.) si no lo indica el input.\n` +
      `   - Solo agrega 'match response' cuando tienes certeza del formato basado en la entrada.\n` +
      `8. Usa match con marcadores (#string, #number, #notnull) solo cuando conoces la estructura.\n` +
      `9. Si el usuario da instrucciones adicionales en el contexto, síguelas al pie de la letra.\n` +
      `10. Responde SOLO con el contenido del .feature, sin explicaciones ni code fences.\n\n` +
      `REFERENCIA DE KARATE:\n${context}`;

    let user = `Tipo de entrada: ${inputType}\n\nEntrada:\n${input}`;
    if (additionalContext) {
      user += `\n\nContexto adicional del usuario:\n${additionalContext}`;
    }

    return await this.ai.chat(system, user);
  }

  private getSearchQuery(inputType: string): string {
    switch (inputType) {
      case 'curl': return 'request method headers body status match';
      case 'swagger': return 'path method post get status schema validation';
      case 'postman': return 'collection request headers body match response';
      default: return 'feature scenario request method match status';
    }
  }
}
