package com.hakalab.karate.knowledge

import kotlin.math.ln
import kotlin.math.sqrt

data class SearchResult(val title: String, val content: String, val score: Double)

class KarateKnowledge {
    private val chunks = mutableListOf<DocChunk>()
    private val idf = mutableMapOf<String, Double>()
    private var built = false

    fun search(query: String, topK: Int = 6): List<SearchResult> {
        ensureBuilt()
        val queryVec = vectorize(tokenize(query))
        if (queryVec.isEmpty()) return emptyList()
        return chunks.mapNotNull { chunk ->
            val score = cosine(queryVec, chunk.tfidf)
            if (score > 0) SearchResult(chunk.title, chunk.content, score) else null
        }.sortedByDescending { it.score }.take(topK)
    }

    private fun ensureBuilt() {
        if (built) return
        KarateDocsData.DOCS.forEachIndexed { i, doc ->
            val tokens = tokenize("${doc.title} ${doc.content}")
            chunks.add(DocChunk(i, doc.title, doc.content, tokens, mutableMapOf()))
        }
        val n = chunks.size
        val df = mutableMapOf<String, Int>()
        chunks.forEach { chunk -> chunk.tokens.toSet().forEach { df[it] = (df[it] ?: 0) + 1 } }
        df.forEach { (token, count) -> idf[token] = ln((n + 1.0) / (count + 1.0)) + 1.0 }
        chunks.forEach { it.tfidf = vectorize(it.tokens) }
        built = true
    }

    private fun tokenize(text: String): List<String> {
        val stopwords = setOf("el","la","los","las","de","del","en","un","una","y","o","a","que","es","por","con","para","se","no","al","lo","the","is","to","in","of","and","or","for","on","it","be","as","at","by","this","that","with","are","from","can","will")
        return text.lowercase().replace(Regex("[^\\w\\sáéíóúñü]"), " ").split(Regex("\\s+")).filter { it.length > 1 && it !in stopwords }
    }

    private fun vectorize(tokens: List<String>): Map<String, Double> {
        val tf = mutableMapOf<String, Double>()
        tokens.forEach { tf[it] = (tf[it] ?: 0.0) + 1.0 }
        val len = tokens.size.coerceAtLeast(1).toDouble()
        return tf.entries.filter { idf.containsKey(it.key) }.associate { (k, v) -> k to (v / len) * (idf[k] ?: 1.0) }
    }

    private fun cosine(a: Map<String, Double>, b: Map<String, Double>): Double {
        var dot = 0.0
        a.forEach { (k, v) -> b[k]?.let { dot += v * it } }
        if (dot == 0.0) return 0.0
        val normA = sqrt(a.values.sumOf { it * it })
        val normB = sqrt(b.values.sumOf { it * it })
        return if (normA == 0.0 || normB == 0.0) 0.0 else dot / (normA * normB)
    }

    private data class DocChunk(val id: Int, val title: String, val content: String, val tokens: List<String>, var tfidf: Map<String, Double>)
}
