package com.karatedojo.ai

interface AiProvider {
    fun chat(system: String, user: String): String
    fun listModels(): List<String>
}
