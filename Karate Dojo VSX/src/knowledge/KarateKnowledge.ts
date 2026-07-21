/**
 * Local TF-IDF vector store over Karate Framework 2026 knowledge chunks.
 * No external dependencies. Provides RAG context for the agent and generators.
 */

import { KARATE_DOCS } from './karateDocsData';

interface DocChunk {
  id: number;
  title: string;
  content: string;
  tokens: string[];
  tfidf: Map<string, number>;
}

export interface SearchResult {
  title: string;
  content: string;
  score: number;
}

const STOPWORDS = new Set([
  'el', 'la', 'los', 'las', 'de', 'del', 'en', 'un', 'una', 'y', 'o', 'a',
  'que', 'es', 'por', 'con', 'para', 'se', 'no', 'al', 'lo', 'como', 'su',
  'the', 'is', 'a', 'an', 'to', 'in', 'of', 'and', 'or', 'for', 'on', 'it',
  'be', 'as', 'at', 'by', 'this', 'that', 'with', 'are', 'from', 'can', 'will',
]);

export class KarateKnowledge {
  private chunks: DocChunk[] = [];
  private idf: Map<string, number> = new Map();
  private built = false;

  search(query: string, topK: number = 6): SearchResult[] {
    this.ensureBuilt();
    const queryTokens = this.tokenize(query);
    const queryVec = this.vectorize(queryTokens);
    if (queryVec.size === 0) { return []; }

    const scored: { score: number; chunk: DocChunk }[] = [];
    for (const chunk of this.chunks) {
      const score = this.cosine(queryVec, chunk.tfidf);
      if (score > 0) {
        scored.push({ score, chunk });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK).map(s => ({
      title: s.chunk.title,
      content: s.chunk.content,
      score: s.score,
    }));
  }

  private ensureBuilt() {
    if (this.built) { return; }
    // Parse chunks from embedded data.
    for (let i = 0; i < KARATE_DOCS.length; i++) {
      const doc = KARATE_DOCS[i];
      const tokens = this.tokenize(`${doc.title} ${doc.content}`);
      this.chunks.push({ id: i, title: doc.title, content: doc.content, tokens, tfidf: new Map() });
    }
    // Compute IDF.
    const n = this.chunks.length;
    const df: Map<string, number> = new Map();
    for (const chunk of this.chunks) {
      const unique = new Set(chunk.tokens);
      for (const token of unique) {
        df.set(token, (df.get(token) || 0) + 1);
      }
    }
    for (const [token, count] of df) {
      this.idf.set(token, Math.log((n + 1) / (count + 1)) + 1);
    }
    // Compute TF-IDF vectors.
    for (const chunk of this.chunks) {
      chunk.tfidf = this.vectorize(chunk.tokens);
    }
    this.built = true;
  }

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\sáéíóúñü]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1 && !STOPWORDS.has(t));
  }

  private vectorize(tokens: string[]): Map<string, number> {
    const tf: Map<string, number> = new Map();
    for (const t of tokens) {
      tf.set(t, (tf.get(t) || 0) + 1);
    }
    const vec: Map<string, number> = new Map();
    const len = tokens.length || 1;
    for (const [token, count] of tf) {
      const idfVal = this.idf.get(token);
      if (idfVal !== undefined) {
        vec.set(token, (count / len) * idfVal);
      }
    }
    return vec;
  }

  private cosine(a: Map<string, number>, b: Map<string, number>): number {
    let dot = 0;
    for (const [k, v] of a) {
      const bv = b.get(k);
      if (bv !== undefined) { dot += v * bv; }
    }
    if (dot === 0) { return 0; }
    let normA = 0, normB = 0;
    for (const v of a.values()) { normA += v * v; }
    for (const v of b.values()) { normB += v * v; }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
