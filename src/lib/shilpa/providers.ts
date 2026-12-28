import type { PromptMessage } from './prompts/shilpaAunty';

export type ProviderId = 'openrouter' | 'gemini';

export interface ProviderStreamResult {
  provider: ProviderId;
  model: string;
  stream: AsyncGenerator<string, void, unknown>;
}

export interface ProviderAttemptSummary {
  provider: ProviderId;
  model: string;
  status?: number;
  reason: string;
}

export class ProviderFallbackError extends Error {
  readonly status?: number;
  readonly provider: ProviderId;
  readonly model: string;

  constructor(provider: ProviderId, model: string, message: string, status?: number) {
    super(message);
    this.name = 'ProviderFallbackError';
    this.provider = provider;
    this.model = model;
    this.status = status;
  }
}

export class AllProvidersFailedError extends Error {
  readonly attempts: ProviderAttemptSummary[];
  readonly hasOpenRouterKey: boolean;
  readonly hasGeminiKey: boolean;

  constructor(
    attempts: ProviderAttemptSummary[],
    hasOpenRouterKey: boolean,
    hasGeminiKey: boolean
  ) {
    super('All configured LLM providers failed');
    this.name = 'AllProvidersFailedError';
    this.attempts = attempts;
    this.hasOpenRouterKey = hasOpenRouterKey;
    this.hasGeminiKey = hasGeminiKey;
  }
}

const DEFAULT_OPENROUTER_MODELS = [
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
] as const;

const DEFAULT_GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-flash-latest'] as const;

export function getConfiguredModels(): {
  primaryModel: string;
  fallbackModel: string;
  hasOpenRouter: boolean;
  hasGemini: boolean;
} {
  return {
    primaryModel: process.env.PRIMARY_MODEL?.trim() || DEFAULT_OPENROUTER_MODELS[0],
    fallbackModel: process.env.FALLBACK_MODEL?.trim() || DEFAULT_GEMINI_MODELS[0],
    hasOpenRouter: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
    hasGemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}

async function* readSseDataLines(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === '[DONE]') return;
        yield payload;
      }
    }

    const tail = buffer.trim();
    if (tail.startsWith('data:')) {
      const payload = tail.slice(5).trim();
      if (payload && payload !== '[DONE]') yield payload;
    }
  } finally {
    reader.releaseLock();
  }
}

async function* parseOpenRouterDeltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const data of readSseDataLines(body)) {
    try {
      const json = JSON.parse(data) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      const delta = json.choices?.[0]?.delta?.content;
      if (typeof delta === 'string' && delta.length > 0) yield delta;
    } catch {
      // Skip malformed keep-alive or partial SSE frames
    }
  }
}

async function* parseGeminiDeltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  for await (const data of readSseDataLines(body)) {
    try {
      const json = JSON.parse(data) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const parts = json.candidates?.[0]?.content?.parts;
      if (!Array.isArray(parts)) continue;
      for (const part of parts) {
        if (typeof part.text === 'string' && part.text.length > 0) yield part.text;
      }
    } catch {
      // Skip non-JSON keep-alive lines
    }
  }
}

export async function openOpenRouterStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch,
  modelOverride?: string
): Promise<ProviderStreamResult> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  const model = modelOverride || getConfiguredModels().primaryModel;

  if (!apiKey) {
    throw new ProviderFallbackError('openrouter', model, 'key_missing');
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://naamakaran.com';

  let response: Response;
  try {
    response = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': siteUrl,
        'X-Title': 'Shilpa Aunty - Naamakaran',
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        temperature: 0.8,
        max_tokens: 650,
      }),
    });
  } catch (err) {
    throw new ProviderFallbackError(
      'openrouter',
      model,
      err instanceof Error ? `${err.name}: ${err.message.slice(0, 120)}` : 'network_error'
    );
  }

  if (!response.ok || !response.body) {
    throw new ProviderFallbackError('openrouter', model, `http_${response.status}`, response.status);
  }

  return {
    provider: 'openrouter',
    model,
    stream: parseOpenRouterDeltas(response.body),
  };
}

export async function openGeminiStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch,
  modelOverride?: string
): Promise<ProviderStreamResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = modelOverride || getConfiguredModels().fallbackModel;

  if (!apiKey) {
    throw new ProviderFallbackError('gemini', model, 'key_missing');
  }

  const systemText = messages
    .filter((m) => m.role === 'system')
    .map((m) => m.content)
    .join('\n\n');

  const contents = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  let response: Response;
  try {
    response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
        contents,
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 650,
        },
        safetySettings: [
          { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
          { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
          { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        ],
      }),
    });
  } catch {
    throw new ProviderFallbackError('gemini', model, 'network_error');
  }

  if (!response.ok || !response.body) {
    let reason = `http_${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { status?: string; message?: string } };
      if (errJson?.error?.status) reason = `http_${response.status}_${errJson.error.status}`;
      else if (errJson?.error?.message && !errJson.error.message.includes(apiKey)) {
        reason = `http_${response.status}_${errJson.error.message.slice(0, 80)}`;
      }
    } catch {}
    throw new ProviderFallbackError('gemini', model, reason, response.status);
  }

  return {
    provider: 'gemini',
    model,
    stream: parseGeminiDeltas(response.body),
  };
}

export async function openDualProviderStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch
): Promise<ProviderStreamResult> {
  const { primaryModel, fallbackModel, hasOpenRouter, hasGemini } = getConfiguredModels();
  const attempts: ProviderAttemptSummary[] = [];

  const openRouterCandidates = hasOpenRouter
    ? Array.from(
        new Set([
          primaryModel,
          ...(!process.env.PRIMARY_MODEL?.trim() ? DEFAULT_OPENROUTER_MODELS : []),
        ])
      )
    : [];

  for (const model of openRouterCandidates) {
    try {
      return await openOpenRouterStream(messages, fetchImpl, model);
    } catch (err) {
      const f =
        err instanceof ProviderFallbackError
          ? err
          : new ProviderFallbackError('openrouter', model, 'unknown_error');
      attempts.push({
        provider: 'openrouter',
        model: f.model,
        status: f.status,
        reason: f.message,
      });
      // Immediately stop trying more OpenRouter models if the key itself is rejected (401/403)
      if (f.status === 401 || f.status === 403) break;
    }
  }

  const geminiCandidates = hasGemini
    ? Array.from(
        new Set([
          fallbackModel,
          ...(!process.env.FALLBACK_MODEL?.trim() ? DEFAULT_GEMINI_MODELS : []),
        ])
      )
    : [];

  for (const model of geminiCandidates) {
    try {
      return await openGeminiStream(messages, fetchImpl, model);
    } catch (err) {
      const f =
        err instanceof ProviderFallbackError
          ? err
          : new ProviderFallbackError('gemini', model, 'unknown_error');
      attempts.push({
        provider: 'gemini',
        model: f.model,
        status: f.status,
        reason: f.message,
      });
      if (f.status === 401 || f.status === 403) break;
    }
  }

  throw new AllProvidersFailedError(attempts, hasOpenRouter, hasGemini);
}
