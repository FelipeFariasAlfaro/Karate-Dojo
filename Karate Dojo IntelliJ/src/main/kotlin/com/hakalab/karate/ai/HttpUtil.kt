package com.hakalab.karate.ai

import com.google.gson.Gson
import com.google.gson.JsonElement
import java.net.HttpURLConnection
import java.net.URI

object HttpUtil {
    private val gson = Gson()

    fun postJson(url: String, body: Any, headers: Map<String, String> = emptyMap()): JsonElement {
        val conn = URI(url).toURL().openConnection() as HttpURLConnection
        conn.requestMethod = "POST"
        conn.doOutput = true
        conn.connectTimeout = 60000
        conn.readTimeout = 60000
        conn.setRequestProperty("Content-Type", "application/json")
        headers.forEach { (k, v) -> conn.setRequestProperty(k, v) }
        conn.outputStream.use { it.write(gson.toJson(body).toByteArray()) }
        val response = conn.inputStream.bufferedReader().readText()
        return gson.fromJson(response, JsonElement::class.java)
    }

    fun getJson(url: String, headers: Map<String, String> = emptyMap()): JsonElement {
        val conn = URI(url).toURL().openConnection() as HttpURLConnection
        conn.requestMethod = "GET"
        conn.connectTimeout = 30000
        conn.readTimeout = 30000
        headers.forEach { (k, v) -> conn.setRequestProperty(k, v) }
        val response = conn.inputStream.bufferedReader().readText()
        return gson.fromJson(response, JsonElement::class.java)
    }
}
