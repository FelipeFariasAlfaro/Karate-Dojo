package com.hakalab.karate.mock

import com.sun.net.httpserver.HttpExchange
import com.sun.net.httpserver.HttpServer
import java.net.InetSocketAddress
import java.util.UUID
import java.util.concurrent.Executors

data class MockRoute(val id: String, val method: String, val path: String, val status: Int, val body: String, val headers: Map<String, String> = mapOf("Content-Type" to "application/json"))
data class RequestLogEntry(val id: String, val method: String, val path: String, val query: String, val body: String, val matchedRoute: Boolean, val responseStatus: Int, val timestamp: Long)

class MockServer {
    private var server: HttpServer? = null
    private val routes = mutableListOf<MockRoute>()
    private val log = mutableListOf<RequestLogEntry>()
    private var recording = false
    private val session = mutableListOf<RequestLogEntry>()
    var onRequest: ((RequestLogEntry) -> Unit)? = null

    val isRunning get() = server != null
    val isRecording get() = recording
    var port = 9876; private set

    fun getRoutes(): List<MockRoute> = routes.toList()
    fun getLog(): List<RequestLogEntry> = log.toList()
    fun getSession(): List<RequestLogEntry> = session.toList()

    fun addRoute(method: String, path: String, status: Int, body: String) {
        routes.add(MockRoute(UUID.randomUUID().toString(), method.uppercase(), if (path.startsWith("/")) path else "/$path", status, body))
    }

    fun removeRoute(id: String) { routes.removeIf { it.id == id } }
    fun startRecording() { recording = true; session.clear() }
    fun stopRecording(): List<RequestLogEntry> { recording = false; return session.toList() }
    fun clearLog() { log.clear() }

    fun start(port: Int = 9876) {
        stop()
        this.port = port
        server = HttpServer.create(InetSocketAddress(port), 0).apply {
            executor = Executors.newFixedThreadPool(4)
            createContext("/") { exchange -> handleRequest(exchange) }
            start()
        }
    }

    fun stop() { server?.stop(0); server = null; recording = false }

    private fun handleRequest(exchange: HttpExchange) {
        val method = exchange.requestMethod.uppercase()
        val path = exchange.requestURI.path
        val query = exchange.requestURI.query ?: ""
        val body = exchange.requestBody.bufferedReader().readText()

        if (method == "OPTIONS") {
            exchange.responseHeaders.add("Access-Control-Allow-Origin", "*")
            exchange.responseHeaders.add("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS")
            exchange.responseHeaders.add("Access-Control-Allow-Headers", "*")
            exchange.sendResponseHeaders(204, -1)
            exchange.close()
            return
        }

        val route = routes.find { it.method == method && pathMatches(path, it.path) }
        val responseStatus: Int
        if (route != null) {
            responseStatus = route.status
            exchange.responseHeaders.add("Access-Control-Allow-Origin", "*")
            route.headers.forEach { (k, v) -> exchange.responseHeaders.add(k, v) }
            val bytes = route.body.toByteArray()
            exchange.sendResponseHeaders(route.status, bytes.size.toLong())
            exchange.responseBody.write(bytes)
        } else {
            responseStatus = 404
            exchange.responseHeaders.add("Content-Type", "application/json")
            exchange.responseHeaders.add("Access-Control-Allow-Origin", "*")
            val msg = """{"error":"No mock route","method":"$method","path":"$path"}"""
            exchange.sendResponseHeaders(404, msg.length.toLong())
            exchange.responseBody.write(msg.toByteArray())
        }
        exchange.close()

        val entry = RequestLogEntry(UUID.randomUUID().toString(), method, path, query, body, route != null, responseStatus, System.currentTimeMillis())
        log.add(entry)
        if (log.size > 500) log.subList(0, log.size - 250).clear()
        if (recording) session.add(entry)
        onRequest?.invoke(entry)
    }

    private fun pathMatches(requestPath: String, routePath: String): Boolean {
        if (requestPath == routePath) return true
        val rp = routePath.split("/"); val rq = requestPath.split("/")
        if (rp.size != rq.size) return false
        return rp.zip(rq).all { (r, q) -> r.startsWith("{") || r == q }
    }

    fun generateFeature(): String {
        val entries = if (session.isNotEmpty()) session else log
        if (entries.isEmpty()) return "# No hay requests"
        val sb = StringBuilder()
        sb.appendLine("Feature: Requests grabadas desde Mock Server")
        sb.appendLine("  Background:")
        sb.appendLine("    * url 'http://localhost:$port'")
        sb.appendLine()
        entries.forEachIndexed { i, e ->
            sb.appendLine("  Scenario: Request ${i+1} - ${e.method} ${e.path}")
            sb.appendLine("    Given path '${e.path}'")
            if (e.body.isNotBlank()) sb.appendLine("    And request ${e.body}")
            sb.appendLine("    When method ${e.method.lowercase()}")
            sb.appendLine("    Then status ${e.responseStatus}")
            sb.appendLine()
        }
        return sb.toString()
    }
}
