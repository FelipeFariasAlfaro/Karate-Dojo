package com.hakalab.karate.ai

class OpenAiProvider(private val apiKey: String, private val model: String, baseUrl: String = "") : AiProvider {
    private val base = (baseUrl.ifBlank { "https://api.openai.com" }).trimEnd('/')

    override fun chat(system: String, user: String): String {
        val url = "$base/v1/chat/completions"
        val body = mapOf(
            "model" to model,
            "messages" to listOf(
                mapOf("role" to "system", "content" to system),
                mapOf("role" to "user", "content" to user)
            ),
            "temperature" to 0.2,
            "max_tokens" to 4000
        )
        val data = HttpUtil.postJson(url, body, mapOf("Authorization" to "Bearer $apiKey"))
        return data.asJsonObject["choices"]?.asJsonArray?.get(0)
            ?.asJsonObject?.get("message")?.asJsonObject?.get("content")?.asString?.trim() ?: ""
    }

    override fun listModels(): List<String> {
        val data = HttpUtil.getJson("$base/v1/models", mapOf("Authorization" to "Bearer $apiKey"))
        return data.asJsonObject["data"]?.asJsonArray?.map { it.asJsonObject["id"].asString }?.sorted() ?: emptyList()
    }
}
