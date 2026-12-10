import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadTsModule } from './lib/load-ts.mjs';

export const EMBEDDING_MODEL = 'text-embedding-3-small';
export const EMBEDDING_DIMENSIONS = 1536;
export const OPENAI_EMBEDDINGS_URL = 'https://api.openai.com/v1/embeddings';
export const DEFAULT_RAG_INDEX_PATH = path.join(ROOT, 'src', 'data', 'rag-index.json');

/**
 * Formats an EditorialChunk for dense embedding input so title, metadata, and
 * body text are captured uniformly in `text-embedding-3-small`.
 */
export function formatChunkForEmbedding(chunk) {
  return `[lang=${chunk.language} topic=${chunk.topic}] ${chunk.title}\n${chunk.text}`;
}

/**
 * Builds the exact JSON payload expected by OpenAI's Embeddings endpoint.
 */
export function buildEmbeddingRequestPayload(inputs, model = EMBEDDING_MODEL) {
  return {
    model,
    input: inputs,
    encoding_format: 'float',
  };
}

/**
 * Calls OpenAI Embeddings API (or an injected mock `fetchImpl`) for one batch.
 */
export async function fetchEmbeddingsBatch({
  inputs,
  apiKey,
  model = EMBEDDING_MODEL,
  fetchImpl = globalThis.fetch,
}) {
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is required when running without --dry-run. Run with --dry-run to build the offline chunk index.'
    );
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('Global fetch is unavailable in this runtime.');
  }

  const response = await fetchImpl(OPENAI_EMBEDDINGS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(buildEmbeddingRequestPayload(inputs, model)),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `OpenAI embeddings request failed with HTTP ${response.status}: ${detail.slice(0, 300)}`
    );
  }

  const json = await response.json();
  if (!json || !Array.isArray(json.data) || json.data.length !== inputs.length) {
    throw new Error(
      `Unexpected embeddings response count: expected ${inputs.length}, got ${json?.data?.length ?? 0}`
    );
  }

  const ordered = [...json.data].sort((a, b) => a.index - b.index);
  return ordered.map((item) => item.embedding);
}

/**
 * Builds and persists the editorial RAG index JSON file.
 * Supports `--dry-run` (offline lexical/hybrid index with zero API calls) and
 * live batch embedding generation via `text-embedding-3-small`.
 */
export async function ingestEditorialCorpus({
  dryRun = false,
  apiKey = process.env.OPENAI_API_KEY || '',
  batchSize = 40,
  outputPath = DEFAULT_RAG_INDEX_PATH,
  fetchImpl = globalThis.fetch,
  writeFile = true,
} = {}) {
  const { buildEditorialCorpus } = loadTsModule('src/lib/chatbot/rag/corpus.ts');
  const rawChunks = buildEditorialCorpus();

  const indexedChunks = rawChunks.map((chunk) => ({
    ...chunk,
    embedding: null,
  }));

  let hasEmbeddings = false;
  let actualDimensions = EMBEDDING_DIMENSIONS;

  if (!dryRun) {
    for (let offset = 0; offset < indexedChunks.length; offset += batchSize) {
      const slice = indexedChunks.slice(offset, offset + batchSize);
      const inputs = slice.map((c) => formatChunkForEmbedding(c));
      const vectors = await fetchEmbeddingsBatch({
        inputs,
        apiKey,
        model: EMBEDDING_MODEL,
        fetchImpl,
      });

      vectors.forEach((vec, idx) => {
        if (!Array.isArray(vec) || vec.length === 0) {
          throw new Error(`Invalid embedding vector at batch offset ${offset + idx}`);
        }
        actualDimensions = vec.length;
        slice[idx].embedding = vec;
      });
    }
    hasEmbeddings = indexedChunks.length > 0;
  }

  const byLanguage = {};
  const byTopic = {};
  for (const chunk of indexedChunks) {
    byLanguage[chunk.language] = (byLanguage[chunk.language] || 0) + 1;
    byTopic[chunk.topic] = (byTopic[chunk.topic] || 0) + 1;
  }

  const payload = {
    schemaVersion: 1,
    embeddingModel: EMBEDDING_MODEL,
    dimensions: actualDimensions,
    hasEmbeddings,
    generatedAt: new Date().toISOString(),
    stats: {
      totalChunks: indexedChunks.length,
      byLanguage,
      byTopic,
    },
    chunks: indexedChunks,
  };

  if (writeFile) {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  }

  return payload;
}

function parseCliArgs(argv) {
  const args = {
    dryRun: false,
    outputPath: DEFAULT_RAG_INDEX_PATH,
    batchSize: 40,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token === '--output' && argv[i + 1]) {
      args.outputPath = path.resolve(ROOT, argv[++i]);
    } else if (token === '--batch-size' && argv[i + 1]) {
      const parsed = Number.parseInt(argv[++i], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        args.batchSize = parsed;
      }
    }
  }
  return args;
}

const isDirectExecution =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectExecution) {
  const cli = parseCliArgs(process.argv.slice(2));
  const result = await ingestEditorialCorpus(cli);
  console.log(
    JSON.stringify(
      {
        outputPath: path.relative(ROOT, cli.outputPath),
        embeddingModel: result.embeddingModel,
        hasEmbeddings: result.hasEmbeddings,
        stats: result.stats,
      },
      null,
      2
    )
  );
}
