package com.hakalab.karate.ai

import com.google.gson.Gson

class GeminiProvider(private val apiKey: String, private val model: String, baseUrl: String = "") : AiProvider {
    private val base = (baseUrl.ifBlank { "https://generativelanguage.googleapis.com/v1beta" }).trimEnd('/')

    override fun chat(system: String, user: String): String {
        val url = "$base/models/$model:generateContent?key=$apiKey"
        val body = mapOf(
            "system_instruction" to mapOf("parts" to listOf(mapOf("text" to system))),
            "contents" to listOf(mapOf("role" to "user", "parts" to listOf(mapOf("text" to user)))),
            "generationConfig" to mapOf("temperature" to 0.2, "maxOutputTokens" to 4000)
        )
        val data = HttpUtil.postJson(url, body)
        return data.asJsonObject["candidates"]?.asJsonArray?.get(0)
            ?.asJsonObject?.get("content")?.asJsonObject?.get("parts")
            ?.asJsonArray?.get(0)?.asJsonObject?.get("text")?.asString?.trim() ?: ""
    }

    override fun listModels(): List<String> {
        val url = "$base/models?pageSize=100&key=$apiKey"
        val data = HttpUtil.getJson(url)
        return data.asJsonObject["models"]?.asJsonArray
            ?.filter { it.asJsonObject["supportedGenerationMethods"]?.toString()?.contains("generateContent") == true }
            ?.map { it.asJsonObject["name"].asString.removePrefix("models/") }
            ?.sortedDescending() ?: emptyList()
    }
}
