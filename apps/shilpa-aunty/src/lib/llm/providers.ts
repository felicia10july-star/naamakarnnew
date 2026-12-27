import type { PromptMessage } from '@/lib/prompts/shilpaAunty';

export type ProviderId = 'openrouter' | 'gemini';

export interface ProviderStreamResult {
  provider: ProviderId;
  model: string;
  stream: AsyncGenerator<string, void, unknown>;
}

export class ProviderFallbackError extends Error {
  readonly status?: number;
  readonly provider: ProviderId;

  constructor(provider: ProviderId, message: string, status?: number) {
    super(message);
    this.name = 'ProviderFallbackError';
    this.provider = provider;
    this.status = status;
  }
}

export function getConfiguredModels(): {
  primaryModel: string;
  fallbackModel: string;
  hasOpenRouter: boolean;
  hasGemini: boolean;
} {
  return {
    primaryModel:
      process.env.PRIMARY_MODEL?.trim() || 'mistralai/mistral-small-3.1-24b-instruct:free',
    fallbackModel: process.env.FALLBACK_MODEL?.trim() || 'gemini-2.5-flash',
    hasOpenRouter: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
    hasGemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}

/** Reads `data: ...` lines from an SSE ReadableStream. */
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
      if (typeof delta === 'string' && delta.length > 0) {
        yield delta;
      }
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
        if (typeof part.text === 'string' && part.text.length > 0) {
          yield part.text;
        }
      }
    } catch {
      // Skip non-JSON keep-alive lines
    }
  }
}

export async function openOpenRouterStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch
): Promise<ProviderStreamResult> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  const { primaryModel } = getConfiguredModels();

  if (!apiKey) {
    throw new ProviderFallbackError('openrouter', 'OPENROUTER_API_KEY is not configured');
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://shilpa.naamakaran.com';

  let response: Response;
  try {
    response = await fetchImpl('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': siteUrl,
        'X-Title': 'Shilpa Aunty',
      },
      body: JSON.stringify({
        model: primaryModel,
        messages,
        stream: true,
        temperature: 0.8,
        max_tokens: 650,
      }),
    });
  } catch (err) {
    throw new ProviderFallbackError(
      'openrouter',
      err instanceof Error ? err.message : 'OpenRouter network error'
    );
  }

  if (response.status === 429 || response.status >= 500 || !response.ok || !response.body) {
    throw new ProviderFallbackError(
      'openrouter',
      `OpenRouter returned HTTP ${response.status}`,
      response.status
    );
  }

  return {
    provider: 'openrouter',
    model: primaryModel,
    stream: parseOpenRouterDeltas(response.body),
  };
}

export async function openGeminiStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch
): Promise<ProviderStreamResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const { fallbackModel } = getConfiguredModels();

  if (!apiKey) {
    throw new ProviderFallbackError('gemini', 'GEMINI_API_KEY is not configured');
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
    fallbackModel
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
  } catch (err) {
    throw new ProviderFallbackError(
      'gemini',
      err instanceof Error ? err.message : 'Gemini network error'
    );
  }

  if (!response.ok || !response.body) {
    throw new ProviderFallbackError(
      'gemini',
      `Gemini returned HTTP ${response.status}`,
      response.status
    );
  }

  return {
    provider: 'gemini',
    model: fallbackModel,
    stream: parseGeminiDeltas(response.body),
  };
}

/**
 * Dual-provider router: OpenRouter primary, automatic fallback to Google Gemini on 429 / 5xx / network failure.
 */
export async function openDualProviderStream(
  messages: PromptMessage[],
  fetchImpl: typeof fetch = fetch
): Promise<ProviderStreamResult> {
  let primaryError: ProviderFallbackError | null = null;

  try {
    return await openOpenRouterStream(messages, fetchImpl);
  } catch (err) {
    primaryError =
      err instanceof ProviderFallbackError
        ? err
        : new ProviderFallbackError('openrouter', err instanceof Error ? err.message : 'Unknown error');
  }

  const shouldFallback =
    primaryError.status === undefined ||
    primaryError.status === 429 ||
    primaryError.status >= 500 ||
    primaryError.status === 401 ||
    primaryError.status === 403 ||
    primaryError.status === 404;

  if (!shouldFallback) {
    throw primaryError;
  }

  return await openGeminiStream(messages, fetchImpl);
}
