package com.hakalab.karate.ai

class OllamaProvider(private val model: String, baseUrl: String = "") : AiProvider {
    private val base = (baseUrl.ifBlank { "http://localhost:11434" }).trimEnd('/')

    override fun chat(system: String, user: String): String {
        val url = "$base/api/chat"
        val body = mapOf(
            "model" to model, "stream" to false,
            "messages" to listOf(
                mapOf("role" to "system", "content" to system),
                mapOf("role" to "user", "content" to user)
            )
        )
        val data = HttpUtil.postJson(url, body)
        return data.asJsonObject["message"]?.asJsonObject?.get("content")?.asString?.trim() ?: ""
    }

    override fun listModels(): List<String> {
        val data = HttpUtil.getJson("$base/api/tags")
        return data.asJsonObject["models"]?.asJsonArray?.map { it.asJsonObject["name"].asString }?.sorted() ?: emptyList()
    }
}
