package com.hakalab.karate.features

import com.hakalab.karate.ai.AiProvider
import com.hakalab.karate.knowledge.KarateKnowledge

class FeatureGenerator(private val ai: AiProvider, private val knowledge: KarateKnowledge) {
    fun generate(input: String, inputType: String, additionalContext: String = ""): String {
        val docs = knowledge.search(when (inputType) {
            "curl" -> "request method headers body status match"
            "swagger" -> "path method post get status schema validation"
            else -> "feature scenario request method match status"
        }, 6)
        val context = docs.joinToString("\n---\n") { it.content }

        val system = """Eres un experto en Karate Framework (2026). Generas archivos .feature completos.

REGLAS:
1. Genera un .feature válido con Feature, Background (url base), y múltiples Scenarios.
2. Incluye: happy path, error cases (400, 401, 404, 500) y edge cases.
3. Agrega tags (@smoke, @regression, @negative).
4. Si el input es un curl, extrae: método, URL, headers, body, query params.
5. Si es un contrato/swagger, genera scenarios para cada endpoint y método.
6. Para validaciones del response: si NO hay info sobre la respuesta, valida SOLO status code.
7. NUNCA asumas el tipo de response si no lo indica el input.
8. Si el usuario da instrucciones adicionales, síguelas al pie de la letra.
9. Responde SOLO con el contenido del .feature, sin explicaciones ni code fences.

REFERENCIA DE KARATE:
$context"""

        var user = "Tipo de entrada: $inputType\n\nEntrada:\n$input"
        if (additionalContext.isNotBlank()) user += "\n\nContexto adicional del usuario:\n$additionalContext"

        return ai.chat(system, user)
    }
}
