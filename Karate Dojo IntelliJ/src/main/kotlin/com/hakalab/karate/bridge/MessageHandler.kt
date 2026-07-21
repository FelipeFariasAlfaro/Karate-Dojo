package com.hakalab.karate.bridge

import com.google.gson.Gson
import com.google.gson.JsonObject
import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.fileEditor.FileEditorManager
import com.intellij.openapi.project.Project
import com.hakalab.karate.ai.AiProviderFactory
import com.hakalab.karate.features.FeatureAnalyzer
import com.hakalab.karate.features.FeatureGenerator
import com.hakalab.karate.knowledge.KarateKnowledge
import com.hakalab.karate.mock.MockServer
import com.hakalab.karate.settings.KarateSettings

class MessageHandler(private val project: Project, private val browser: Any) {
    private val gson = Gson()
    private val knowledge = KarateKnowledge()
    private val mockServer = MockServer()

    fun handleMessage(jsonMessage: String) {
        ApplicationManager.getApplication().executeOnPooledThread {
            try {
                val msg = gson.fromJson(jsonMessage, JsonObject::class.java)
                val type = msg.get("type")?.asString ?: return@executeOnPooledThread
                val payload = msg.getAsJsonObject("payload") ?: JsonObject()
                processMessage(type, payload)
            } catch (e: Exception) {
                sendToWebview("error", mapOf("message" to e.message))
            }
        }
    }

    private fun processMessage(type: String, payload: JsonObject) {
        when (type) {
            "getConfig" -> {
                val state = KarateSettings.getInstance().state
                sendToWebview("config", mapOf(
                    "provider" to state.provider, "model" to state.model,
                    "apiKey" to state.apiKey, "baseUrl" to state.baseUrl,
                    "mockServerPort" to state.mockServerPort
                ))
            }
            "saveConfig" -> {
                val state = KarateSettings.getInstance().state
                state.provider = payload.get("provider")?.asString ?: state.provider
                state.model = payload.get("model")?.asString ?: state.model
                state.apiKey = payload.get("apiKey")?.asString ?: state.apiKey
                state.baseUrl = payload.get("baseUrl")?.asString ?: state.baseUrl
                payload.get("mockServerPort")?.asInt?.let { state.mockServerPort = it }
                sendToWebview("configSaved", emptyMap<String, String>())
            }
            "validateKey" -> {
                try {
                    val cfg = KarateSettings.State(
                        provider = payload.get("provider")?.asString ?: "gemini",
                        apiKey = payload.get("apiKey")?.asString ?: "",
                        model = payload.get("model")?.asString ?: "",
                        baseUrl = payload.get("baseUrl")?.asString ?: ""
                    )
                    val ai = AiProviderFactory.create(cfg)
                    val models = ai.listModels()
                    sendToWebview("validateResult", mapOf("success" to true, "models" to models))
                } catch (e: Exception) {
                    sendToWebview("validateResult", mapOf("success" to false, "error" to (e.message ?: "Error")))
                }
            }
            "agentChat" -> {
                try {
                    val ai = AiProviderFactory.fromSettings()
                    val userMsg = payload.get("message")?.asString ?: ""
                    val docs = knowledge.search(userMsg, 8)
                    val context = docs.joinToString("\n---\n") { it.content }
                    val system = "Eres un experto en Karate Framework (2026). Responde en español con ejemplos de código.\n\nCONTEXTO:\n$context"
                    val answer = ai.chat(system, userMsg)
                    sendToWebview("agentResponse", mapOf("answer" to answer))
                } catch (e: Exception) {
                    sendToWebview("agentResponse", mapOf("answer" to "Error: ${e.message}"))
                }
            }
            "generateFeature" -> {
                try {
                    val ai = AiProviderFactory.fromSettings()
                    val generator = FeatureGenerator(ai, knowledge)
                    val feature = generator.generate(
                        payload.get("input")?.asString ?: "",
                        payload.get("inputType")?.asString ?: "text",
                        payload.get("context")?.asString ?: ""
                    )
                    sendToWebview("featureGenerated", mapOf("feature" to feature))
                } catch (e: Exception) {
                    sendToWebview("featureGenerated", mapOf("feature" to "# Error: ${e.message}"))
                }
            }
            "analyzeFeature" -> {
                try {
                    val ai = AiProviderFactory.fromSettings()
                    val analyzer = FeatureAnalyzer(ai, knowledge)
                    val content = ApplicationManager.getApplication().runReadAction<String> {
                        val editor = FileEditorManager.getInstance(project).selectedTextEditor
                        editor?.document?.text ?: ""
                    }
                    if (content.isBlank()) {
                        sendToWebview("analysisResult", mapOf("analysis" to "No hay contenido para analizar. Abre un archivo .feature."))
                        return
                    }
                    val analysis = analyzer.analyze(content)
                    sendToWebview("analysisResult", mapOf("analysis" to analysis))
                } catch (e: Exception) {
                    sendToWebview("analysisResult", mapOf("analysis" to "Error: ${e.message}"))
                }
            }
            "mockServerStart" -> {
                val port = KarateSettings.getInstance().state.mockServerPort
                mockServer.onRequest = { entry ->
                    sendToWebview("mockServerNewRequest", mapOf("entry" to entry))
                }
                mockServer.start(port)
                sendToWebview("mockServerStatus", mapOf("running" to true, "port" to port))
            }
            "mockServerStop" -> {
                mockServer.stop()
                sendToWebview("mockServerStatus", mapOf("running" to false))
            }
            "mockServerAddRoute" -> {
                mockServer.addRoute(
                    payload.get("method")?.asString ?: "GET",
                    payload.get("path")?.asString ?: "/",
                    payload.get("status")?.asInt ?: 200,
                    payload.get("body")?.asString ?: ""
                )
                sendToWebview("mockServerRoutes", mapOf("routes" to mockServer.getRoutes()))
            }
            "mockServerRemoveRoute" -> {
                mockServer.removeRoute(payload.get("id")?.asString ?: "")
                sendToWebview("mockServerRoutes", mapOf("routes" to mockServer.getRoutes()))
            }
            "mockServerGetRoutes" -> sendToWebview("mockServerRoutes", mapOf("routes" to mockServer.getRoutes()))
            "mockServerGetLog" -> sendToWebview("mockServerLog", mapOf("log" to mockServer.getLog()))
            "mockServerClearLog" -> { mockServer.clearLog(); sendToWebview("mockServerLog", mapOf("log" to emptyList<Any>())) }
            "mockServerStartRecording" -> { mockServer.startRecording(); sendToWebview("mockServerRecordingStatus", mapOf("recording" to true)) }
            "mockServerStopRecording" -> {
                val session = mockServer.stopRecording()
                sendToWebview("mockServerRecordingStatus", mapOf("recording" to false, "session" to session))
            }
            "mockServerGenerateFeature" -> {
                val feature = mockServer.generateFeature()
                sendToWebview("mockServerFeatureGenerated", mapOf("feature" to feature))
            }
        }
    }

    private fun sendToWebview(type: String, payload: Any) {
        val msg = gson.toJson(mapOf("type" to type, "payload" to payload))
        val escaped = msg.replace("\\", "\\\\").replace("'", "\\'")
        ApplicationManager.getApplication().invokeLater {
            try {
                val jbCefBrowser = browser as? com.intellij.ui.jcef.JBCefBrowser ?: return@invokeLater
                jbCefBrowser.cefBrowser.executeJavaScript(
                    "window.dispatchEvent(new MessageEvent('message', { data: JSON.parse('$escaped') }));",
                    "bridge://send", 0
                )
            } catch (_: Exception) {}
        }
    }
}
