package com.hakalab.karate.ai

class AnthropicProvider(private val apiKey: String, private val model: String, baseUrl: String = "") : AiProvider {
    private val base = (baseUrl.ifBlank { "https://api.anthropic.com" }).trimEnd('/')

    override fun chat(system: String, user: String): String {
        val url = "$base/v1/messages"
        val body = mapOf(
            "model" to model, "system" to system, "max_tokens" to 4000, "temperature" to 0.2,
            "messages" to listOf(mapOf("role" to "user", "content" to user))
        )
        val headers = mapOf("x-api-key" to apiKey, "anthropic-version" to "2023-06-01")
        val data = HttpUtil.postJson(url, body, headers)
        return data.asJsonObject["content"]?.asJsonArray
            ?.filter { it.asJsonObject["type"].asString == "text" }
            ?.joinToString("") { it.asJsonObject["text"].asString }?.trim() ?: ""
    }

    override fun listModels(): List<String> {
        val headers = mapOf("x-api-key" to apiKey, "anthropic-version" to "2023-06-01")
        val data = HttpUtil.getJson("$base/v1/models", headers)
        return data.asJsonObject["data"]?.asJsonArray?.map { it.asJsonObject["id"].asString }?.sortedDescending() ?: emptyList()
    }
}
