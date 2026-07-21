import { AiProvider } from '../ai/AiProvider';
import { KarateKnowledge } from '../knowledge/KarateKnowledge';

export class FeatureAnalyzer {
  constructor(private ai: AiProvider, private knowledge: KarateKnowledge) {}

  async analyze(featureContent: string): Promise<string> {
    const relevantDocs = this.knowledge.search('match validation schema error scenario outline', 6);
    const context = relevantDocs.map(d => d.content).join('\n---\n');

    const system =
      `Eres un QA lead experto en Karate Framework (2026). Analizas archivos .feature ` +
      `existentes y proporcionas un informe detallado.\n\n` +
      `Tu análisis debe incluir:\n` +
      `1. **Cobertura actual**: qué scenarios existen, qué métodos HTTP se prueban, qué validaciones se hacen.\n` +
      `2. **Escenarios faltantes**: propón scenarios concretos que faltan (edge cases, errores, seguridad).\n` +
      `3. **Riesgos**: identifica qué podría fallar en producción que no está cubierto.\n` +
      `4. **Mejoras de código**: sugiere mejoras al .feature (variables reutilizables, Background, Outline).\n` +
      `5. **Score de cobertura**: da un porcentaje estimado y justificado.\n\n` +
      `Responde en español, con formato Markdown, organizado por secciones.\n` +
      `Si propones nuevos scenarios, escríbelos como código Karate válido.\n\n` +
      `REFERENCIA:\n${context}`;

    const user = `Analiza este archivo .feature:\n\n\`\`\`gherkin\n${featureContent}\n\`\`\``;

    return await this.ai.chat(system, user);
  }
}
