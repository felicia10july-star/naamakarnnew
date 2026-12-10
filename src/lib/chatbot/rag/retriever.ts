import ragIndexJson from '@/data/rag-index.json';
import {
  CorpusLanguage,
  CorpusTopic,
  EditorialChunk,
  buildEditorialCorpus,
} from './corpus';

export const RAG_EMBEDDING_MODEL = 'text-embedding-3-small';

export interface IndexedEditorialChunk extends EditorialChunk {
  embedding: number[] | null;
}

export interface RagIndexFile {
  schemaVersion: number;
  embeddingModel: string;
  dimensions: number;
  hasEmbeddings: boolean;
  generatedAt: string;
  stats: {
    totalChunks: number;
    byLanguage: Record<string, number>;
    byTopic: Record<string, number>;
  };
  chunks: IndexedEditorialChunk[];
}

export interface RetrieveEditorialOptions {
  query: string;
  language?: CorpusLanguage;
  topic?: CorpusTopic;
  topK?: number;
  queryEmbedding?: number[] | null;
  indexOverride?: RagIndexFile;
  includeFallbackEn?: boolean;
}

export interface RetrievedEditorialHit {
  chunk: EditorialChunk;
  score: number;
  matchMode: 'cosine_dense' | 'hybrid_lexical' | 'hybrid_combined';
  languageMatched: boolean;
}

let cachedDefaultChunks: IndexedEditorialChunk[] | null = null;

function getDefaultChunks(): IndexedEditorialChunk[] {
  if (cachedDefaultChunks) {
    return cachedDefaultChunks;
  }
  const parsed = ragIndexJson as unknown as Partial<RagIndexFile> | null;
  if (parsed && Array.isArray(parsed.chunks) && parsed.chunks.length > 0) {
    cachedDefaultChunks = parsed.chunks;
    return cachedDefaultChunks;
  }
  cachedDefaultChunks = buildEditorialCorpus().map((chunk) => ({
    ...chunk,
    embedding: null,
  }));
  return cachedDefaultChunks;
}

/**
 * Splits ASCII and Indic-script strings into normalized lexical search tokens
 * (preserving Devanagari, Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati,
 * and Gurmukhi combining marks alongside Latin roots and 2-letter syllables).
 */
export function tokenizeMultilingual(text: string): string[] {
  if (!text) return [];
  const matches = text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || [];
  const stopAscii = new Set([
    'a', 'an', 'the', 'is', 'are', 'was', 'were', 'of', 'in', 'on', 'at', 'to',
    'for', 'and', 'or', 'by', 'with', 'how', 'what', 'which', 'why', 'when',
    'can', 'my', 'our', 'baby', 'name', 'names', 'guide',
  ]);
  const out: string[] = [];
  for (const token of matches) {
    if (/^[a-z0-9]+$/.test(token)) {
      if (token.length < 2 || stopAscii.has(token)) continue;
      out.push(token);
    } else if (token.length >= 2) {
      out.push(token);
    }
  }
  return out;
}

/**
 * Computes cosine similarity between two equal-length dense vectors in [-1, 1].
 */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (!a || !b || a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function computeLexicalScore(
  query: string,
  queryTokens: string[],
  chunk: IndexedEditorialChunk
): number {
  if (queryTokens.length === 0) return 0;
  const titleLower = chunk.title.toLowerCase();
  const textLower = chunk.text.toLowerCase();
  const keywordsLower = chunk.keywords.map((k) => k.toLowerCase());
  const normalizedQuery = query.trim().toLowerCase();

  let matchedWeight = 0;
  let maxPossibleWeight = 0;

  for (const token of queryTokens) {
    maxPossibleWeight += 3.0;
    const inKeyword = keywordsLower.some(
      (kw) => kw === token || kw.includes(token)
    );
    const inTitle = titleLower.includes(token);
    const inBody = textLower.includes(token);
    const nonAsciiStem =
      !/^[a-z0-9]+$/.test(token) && token.length >= 5
        ? token.slice(0, token.length - 1)
        : '';
    const inIndicStem =
      nonAsciiStem.length >= 4 &&
      (titleLower.includes(nonAsciiStem) || textLower.includes(nonAsciiStem));

    if (inKeyword) matchedWeight += 3.0;
    else if (inTitle) matchedWeight += 2.5;
    else if (inBody) matchedWeight += 1.2;
    else if (inIndicStem) matchedWeight += 0.85;
  }

  let score = maxPossibleWeight > 0 ? matchedWeight / maxPossibleWeight : 0;

  // Phrase containment boost for multi-word English or Indic queries
  if (normalizedQuery.length >= 4) {
    if (titleLower.includes(normalizedQuery)) score += 0.35;
    else if (textLower.includes(normalizedQuery)) score += 0.2;
  }

  return Math.min(score, 1.5);
}

/**
 * Retrieves the highest-scoring editorial corpus chunks for a query, filtered by
 * language (target language + optional English authoritative fallback) and topic.
 * Uses dense cosine similarity whenever embeddings are available on both the
 * query and candidate chunks, blended cleanly with multilingual lexical overlap.
 */
export function retrieveEditorialContext(
  options: RetrieveEditorialOptions
): RetrievedEditorialHit[] {
  const {
    query,
    language = 'en',
    topic,
    topK = 5,
    queryEmbedding = null,
    indexOverride,
    includeFallbackEn = true,
  } = options;

  const sourceChunks = indexOverride?.chunks?.length
    ? indexOverride.chunks
    : getDefaultChunks();

  const languageEligible = sourceChunks.filter((chunk) => {
    if (topic && chunk.topic !== topic) return false;
    if (chunk.language === language) return true;
    return includeFallbackEn && language !== 'en' && chunk.language === 'en';
  });

  // Fallback without strict topic filter if caller passed an overly narrow pair
  const candidates =
    languageEligible.length > 0
      ? languageEligible
      : sourceChunks.filter(
          (chunk) =>
            chunk.language === language ||
            (includeFallbackEn && chunk.language === 'en')
        );

  const queryTokens = tokenizeMultilingual(query);
  const scored: RetrievedEditorialHit[] = [];

  for (const chunk of candidates) {
    const lexical = computeLexicalScore(query, queryTokens, chunk);
    const canDense =
      Array.isArray(queryEmbedding) &&
      queryEmbedding.length > 0 &&
      Array.isArray(chunk.embedding) &&
      chunk.embedding.length === queryEmbedding.length;
    const dense = canDense ? Math.max(0, cosineSimilarity(queryEmbedding, chunk.embedding!)) : 0;

    let baseScore: number;
    let matchMode: RetrievedEditorialHit['matchMode'];
    if (canDense && queryTokens.length > 0) {
      baseScore = dense * 0.72 + lexical * 0.28;
      matchMode = 'hybrid_combined';
    } else if (canDense) {
      baseScore = dense;
      matchMode = 'cosine_dense';
    } else {
      baseScore = lexical;
      matchMode = 'hybrid_lexical';
    }

    if (baseScore <= 0) continue;

    const languageMatched = chunk.language === language;
    const languageBoost = languageMatched ? 0.18 : 0;
    const { embedding: _discardEmbedding, ...cleanChunk } = chunk;
    void _discardEmbedding;

    scored.push({
      chunk: cleanChunk,
      score: Number((baseScore + languageBoost).toFixed(4)),
      matchMode,
      languageMatched,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.languageMatched !== b.languageMatched) return a.languageMatched ? -1 : 1;
    return a.chunk.id.localeCompare(b.chunk.id);
  });

  return scored.slice(0, Math.max(1, topK));
}

/**
 * Generates a query vector with OpenAI `text-embedding-3-small` when an API key
 * is configured; returns `null` cleanly otherwise so callers fall back to lexical search.
 */
export async function embedQueryText(
  text: string,
  apiKey = process.env.OPENAI_API_KEY || '',
  fetchImpl: typeof fetch = globalThis.fetch
): Promise<number[] | null> {
  const cleaned = text.trim();
  if (!cleaned || !apiKey || typeof fetchImpl !== 'function') {
    return null;
  }
  const response = await fetchImpl('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: RAG_EMBEDDING_MODEL,
      input: cleaned,
      encoding_format: 'float',
    }),
  });
  if (!response.ok) {
    return null;
  }
  const payload = (await response.json()) as {
    data?: Array<{ embedding?: number[] }>;
  };
  const vector = payload?.data?.[0]?.embedding;
  return Array.isArray(vector) && vector.length > 0 ? vector : null;
}

/**
 * Convenience pipeline: automatically embeds the query only if the active RAG
 * index contains dense vectors and `apiKey` is available, then runs retrieval.
 */
export async function retrieveEditorialContextAuto(
  options: Omit<RetrieveEditorialOptions, 'queryEmbedding'> & {
    apiKey?: string;
    fetchImpl?: typeof fetch;
  }
): Promise<RetrievedEditorialHit[]> {
  const activeIndex =
    options.indexOverride || (ragIndexJson as unknown as Partial<RagIndexFile>);
  let queryEmbedding: number[] | null = null;
  if (activeIndex?.hasEmbeddings) {
    queryEmbedding = await embedQueryText(
      options.query,
      options.apiKey,
      options.fetchImpl
    );
  }
  return retrieveEditorialContext({
    ...options,
    queryEmbedding,
  });
}
