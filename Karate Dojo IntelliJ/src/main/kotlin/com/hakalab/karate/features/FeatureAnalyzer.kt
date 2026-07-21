package com.hakalab.karate.features

import com.hakalab.karate.ai.AiProvider
import com.hakalab.karate.knowledge.KarateKnowledge

class FeatureAnalyzer(private val ai: AiProvider, private val knowledge: KarateKnowledge) {
    fun analyze(featureContent: String): String {
        val docs = knowledge.search("match validation schema error scenario outline", 6)
        val context = docs.joinToString("\n---\n") { it.content }

        val system = """Eres un QA lead experto en Karate Framework (2026). Analizas archivos .feature.

Tu análisis debe incluir:
1. **Cobertura actual**: qué scenarios existen, qué métodos HTTP se prueban.
2. **Escenarios faltantes**: propón scenarios concretos que faltan.
3. **Riesgos**: identifica qué podría fallar en producción que no está cubierto.
4. **Mejoras de código**: sugiere mejoras al .feature.
5. **Score de cobertura**: da un porcentaje estimado.

Responde en español, con formato Markdown. Si propones nuevos scenarios, escríbelos como código Karate válido.

REFERENCIA:
$context"""

        return ai.chat(system, "Analiza este .feature:\n\n```gherkin\n$featureContent\n```")
    }
}
