package com.hakalab.karate.ai

import com.hakalab.karate.settings.KarateSettings

object AiProviderFactory {
    fun create(settings: KarateSettings.State): AiProvider {
        return when (settings.provider) {
            "gemini" -> GeminiProvider(settings.apiKey, settings.model, settings.baseUrl)
            "openai" -> OpenAiProvider(settings.apiKey, settings.model, settings.baseUrl)
            "anthropic" -> AnthropicProvider(settings.apiKey, settings.model, settings.baseUrl)
            "ollama" -> OllamaProvider(settings.model, settings.baseUrl)
            else -> throw IllegalArgumentException("Proveedor no soportado: ${settings.provider}")
        }
    }

    fun fromSettings(): AiProvider = create(KarateSettings.getInstance().state)
}
