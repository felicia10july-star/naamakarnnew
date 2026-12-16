import { NAMES_DB } from '@/lib/names-db';
import { AstrologyContext } from '@/lib/astrology-context';
import { Locale } from '@/lib/seo/locales';
import { retrieveEditorialContextAuto } from '../rag/retriever';
import {
  MILAN_SYSTEM_PROMPT_PREFIX,
  STATIC_SYSTEM_PROMPT_PREFIX,
  buildDynamicTurnContext,
  buildMilanDynamicContext,
} from '../system-prompt';
import {
  CHATBOT_TOOL_SCHEMAS,
  type BlendParentNamesOutput,
  type CuratedNameMatch,
  type QueryNamesDbOutput,
  executeChatbotTool,
} from '../tools';
import { RouteDecision, classifyQueryTier } from './router';
import type { SanitizedChatMessage, SanitizedChatPayload } from './security';

export const OPENAI_CHAT_COMPLETIONS_URL = 'https://api.openai.com/v1/chat/completions';

export interface ChatNameCard {
  id: string;
  name_latin: string;
  name_native: string;
  meaning: string;
  gender: 'Boy' | 'Girl' | 'Unisex';
  rashi: string;
  nakshatra?: string;
  pada?: number;
  chaldean_destiny: number;
  isMasterNumber: boolean;
  matchBadge: string;
  etymologyRoot?: string | null;
  scripturalCitation?: string | null;
  verifiedInDb: boolean;
}

export interface ChatStreamEvents {
  meta: {
    model: string;
    tier: RouteDecision['tier'];
    reason: string;
    mode: 'openai_live' | 'deterministic_tool_mode';
    turnsUsed: number;
    maxTurns: number;
    remainingRequests: number;
    ragSources: Array<{ title: string; sourcePath: string; language: string }>;
  };
  tools: Array<{ name: string; summary: string }>;
  cards: ChatNameCard[];
  text: string;
}

const OFFLINE_HEADERS: Record<Locale, string> = {
  en: 'Mrs. Sarla · Grounded Vedic & Linguistic Guidance',
  hi: 'श्रीमती सरला · वैदिक एवं भाषायी मार्गदर्शन',
  ta: 'திருமதி சரளா · வேத மற்றும் மொழியியல் வழிகாட்டுதல்',
  te: 'శ్రీమతి సరళ · వేద మరియు భాషాపరమైన మార్గదర్శకత్వం',
  kn: 'ಶ್ರೀಮತಿ ಸರಳಾ · ವೇದ ಮತ್ತು ಭಾಷಾ ಮಾರ್ಗದರ್ಶನ',
  ml: 'ശ്രീമതി സരള · വേദവും ഭാഷാപരവുമായ മാർഗ്ഗനിർദ്ദേശം',
  bn: 'শ্রীমতী সরলা · বৈদিক ও ভাষাগত নির্দেশিকা',
  gu: 'શ્રીમતી સરલા · વૈદિક અને ભાષાકીય માર્ગદર્શન',
  pa: 'ਸ਼੍ਰੀਮਤੀ ਸਰਲਾ · ਵੈਦਿਕ ਅਤੇ ਭਾਸ਼ਾਈ ਮਾਰਗਦਰਸ਼ਨ',
  mr: 'श्रीमती सरला · वैदिक आणि भाषिक मार्गदर्शन',
};

function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function normalizeMatchBadge(match: CuratedNameMatch): string {
  switch (match.matchScope) {
    case 'exact_pada_syllable':
      return match.nakshatra
        ? `${match.nakshatra}${match.pada ? ` P${match.pada}` : ''} (${match.syllableRoot})`
        : `Pada (${match.syllableRoot})`;
    case 'rashi_fallback_letter':
      return `Rashi Match (${match.syllableRoot})`;
    case 'coarse_syllable_root':
      return `Syllable Root (${match.syllableRoot})`;
    default:
      return match.nakshatra ? `${match.nakshatra} Verified` : 'Catalog Match';
  }
}

/**
 * Extracts structured interactive UI Name Cards cleanly from deterministic tool results.
 */
export function collectCardsFromToolOutput(
  toolName: string,
  output: unknown,
  existingMap = new Map<string, ChatNameCard>(),
  maxCards = 8
): ChatNameCard[] {
  if (!output || typeof output !== 'object') {
    return Array.from(existingMap.values()).slice(0, maxCards);
  }

  if (toolName === 'query_names_db') {
    const out = output as QueryNamesDbOutput;
    for (const item of out.results || []) {
      const key = item.name.toLowerCase();
      if (!existingMap.has(key) && existingMap.size < maxCards) {
        existingMap.set(key, {
          id: item.id,
          name_latin: item.name,
          name_native: item.nativeDevanagari,
          meaning: item.meaning,
          gender: item.gender,
          rashi: item.rashi,
          nakshatra: item.nakshatra || undefined,
          pada: item.pada || undefined,
          chaldean_destiny: item.chaldeanDestinyNumber,
          isMasterNumber: item.isMasterDestiny,
          matchBadge: normalizeMatchBadge(item),
          etymologyRoot: item.etymologyRoot,
          scripturalCitation: item.scripturalCitation,
          verifiedInDb: true,
        });
      }
    }
  } else if (toolName === 'blend_parent_names') {
    const out = output as BlendParentNamesOutput;
    for (const item of out.results || []) {
      const key = item.name.toLowerCase();
      if (!existingMap.has(key) && existingMap.size < maxCards) {
        const capGender =
          item.gender === 'boy' ? 'Boy' : item.gender === 'girl' ? 'Girl' : 'Unisex';
        existingMap.set(key, {
          id: item.curatedDbId || item.id,
          name_latin: item.name,
          name_native: item.devanagari || item.nativeScript || item.name,
          meaning: item.meaning || 'Portmanteau blend of parent names',
          gender: capGender,
          rashi: 'mesha',
          chaldean_destiny: item.chaldeanDestinyNumber,
          isMasterNumber: item.isMasterDestiny,
          matchBadge: item.matchesNakshatraSyllable
            ? `Blend + Nakshatra (${item.matchedSyllable})`
            : item.matchesRashiFallback
            ? 'Blend + Rashi Match'
            : `${item.fatherContributionPercent}/${item.motherContributionPercent}% Parent Blend`,
          verifiedInDb: Boolean(item.curatedDbId),
        });
      }
    }
  }

  return Array.from(existingMap.values()).slice(0, maxCards);
}

/**
 * Deterministic tool-grounded fallback used ONLY when `OPENAI_API_KEY` is unset
 * in local/preview environments, executing the same Phase 2–3 tools + RAG without LLMs.
 */
async function executeDeterministicOfflinePipeline({
  payload,
  route,
  ragHits,
}: {
  payload: SanitizedChatPayload;
  route: RouteDecision;
  ragHits: Awaited<ReturnType<typeof retrieveEditorialContextAuto>>;
}): Promise<{
  text: string;
  tools: Array<{ name: string; summary: string }>;
  cards: ChatNameCard[];
}> {
  const latestQuery = payload.messages[payload.messages.length - 1].content;
  const ctx = payload.astrologyContext;
  const cardMap = new Map<string, ChatNameCard>();
  const tools: Array<{ name: string; summary: string }> = [];
  const lines: string[] = [
    `**${OFFLINE_HEADERS[payload.language] || OFFLINE_HEADERS.en}** _(deterministic local tool mode)_`,
  ];

  if (ctx) {
    if (!ctx.birthTimeKnown) {
      lines.push(
        `• **Unknown Birth Time**: Lagna is omitted (\`lagna: null\`). Guidance centers cleanly on midday Moon Rashi **${ctx.rashi}** (${ctx.nakshatra}) and Rashi fallback letters (${ctx.rashiFallbackLetters.join(', ')}).`
      );
    } else if (ctx.isCuspBorderline && ctx.adjacentPadaSyllables?.length) {
      lines.push(
        `• **±1° Nakshatra Pada Cusp Borderline**: Moon longitude ${ctx.moonLongitude}° lies within ±1° of a 3°20' boundary. Review both primary **${ctx.namaakshara.join(', ')}** and adjacent Pada letters **${ctx.adjacentPadaSyllables.join(', ')}** (Rashi fallbacks: ${ctx.rashiFallbackLetters.join(', ')}).`
      );
    } else {
      lines.push(
        `• **Active Chart Context**: ${ctx.rashi} · ${ctx.nakshatra} Pada ${ctx.pada} · Namaakshara **${ctx.namaakshara.join(', ')}**${ctx.lagna ? ` · Lagna: ${ctx.lagna}` : ''}.`
      );
    }
    if (ctx.numerology) {
      lines.push(
        `• **Ank Shastra (derived in-browser)**: Moolank **${ctx.numerology.moolank}** · Bhagyank **${ctx.numerology.bhagyank}**.`
      );
    }
  }

  const genderMatch =
    /\b(girl|daughter|female)\b/i.test(latestQuery)
      ? 'Girl'
      : /\b(boy|son|male)\b/i.test(latestQuery)
      ? 'Boy'
      : 'Any';
  const destinyMatch = latestQuery.match(/\b(11|22|33|[1-9])\b/);
  const isNri = /\b(nri|diaspora|pronounce|retroflex|vowel)\b/i.test(latestQuery);
  const isFutureStrengths =
    /\b(future|strength|temperament|nature|personality|moolank|bhagyank|destiny path)\b/i.test(
      latestQuery
    );
  const blendMatch =
    latestQuery.match(/combine\s+([a-z]{2,})\s+(?:and|with|\+|&)\s+([a-z]{2,})/i) ||
    latestQuery.match(/\b([a-z]{2,})\s*\+\s*([a-z]{2,})\b/i);
  const meaningQuery =
    latestQuery.match(
      /(?:meaning|destiny(?:\s+number)?|etymology|analyze|check)\b[^"'A-Za-z]*(?:of|for)\s+["']?([A-Za-z][A-Za-z\s-]{1,35})["']?/i
    ) ||
    latestQuery.match(/(?:meaning|destiny|analyze)\s+["']?([A-Za-z][A-Za-z\s-]{1,35})["']?/i);

  const isPureNumerologyPrompt = /\bcheck\s+name\s+numerology\b/i.test(latestQuery);

  // 0) Child's future / positive traditional strengths greeting & guidance
  if (isFutureStrengths && !meaningQuery && !blendMatch && !isPureNumerologyPrompt) {
    if (!ctx) {
      lines.push(
        `\nNamaste and warm Ashirwad! In Vedic Jyotish and Ank Shastra, a child's birth chart helps reflect **traditional strengths, natural temperament, and auspicious starting syllables (*Namaakshara*)**—always as uplifting cultural guidance without fear-mongering.\n\nPlease click **Add Birth Details** above so your browser locally computes your little one's **Rashi, Janma Nakshatra, Pada, Moolank, and Bhagyank** (raw DOB, time, and city stay on your device). Also share your **gender preference** (Boy, Girl, or Unisex) and naming style!`
      );
    } else {
      lines.push(
        `\nNamaste and Ashirwad! Looking at your child's chart context (**${ctx.rashi}** · **${ctx.nakshatra}**${ctx.birthTimeKnown ? ` Pada ${ctx.pada}` : ''}${ctx.numerology ? ` · Moolank **${ctx.numerology.moolank}** · Bhagyank **${ctx.numerology.bhagyank}**` : ''}), Vedic and Ank Shastra traditions honor these placements as **positive symbolic strengths and harmony markers**—never fixed fate or fear-based predictions.`
      );
      if (ctx.activeDasha) {
        lines.push(
          `• **Current Dasha marker (traditional framing):** ${ctx.activeDasha}`
        );
      }
      if (ctx.numerology) {
        lines.push(
          `• **Ank Shastra numbers (derived in-browser):** Moolank **${ctx.numerology.moolank}** and Bhagyank **${ctx.numerology.bhagyank}** can be compared with each suggested name's verified Chaldean *Namank* below.`
        );
      }
    }
  } else if (isPureNumerologyPrompt && !meaningQuery && !blendMatch) {
    lines.push(
      `\nNamaste! I'd be delighted to check a name's **Chaldean Namank** (including Master Numbers **11, 22, and 33**). Please type a full name such as **"Check destiny of Aarav Sharma"** or share a few shortlisted names, and I will compute each letter breakdown deterministically.`
    );
  }

  // 1) Parent name blend query
  if (blendMatch) {
    const fatherName = blendMatch[1];
    const motherName = blendMatch[2];
    const blendOut = (await executeChatbotTool('blend_parent_names', {
      fatherName,
      motherName,
      locale: payload.language,
      nakshatraPadaSyllables: ctx?.namaakshara,
      rashiFallbackLetters: ctx?.rashiFallbackLetters,
      limit: 5,
    })) as BlendParentNamesOutput;
    tools.push({
      name: 'blend_parent_names',
      summary: `Blended ${fatherName} + ${motherName} (${blendOut.returnedCount} candidates)`,
    });
    collectCardsFromToolOutput('blend_parent_names', blendOut, cardMap, 5);
    lines.push(
      `\nBlended **${fatherName}** & **${motherName}** via our algorithmic portmanteau & Chaldean engine (${blendOut.nakshatraAlignedCount} matching your chart syllables).`
    );
  }

  // 2) Full-name Destiny & unverified-name lookup
  if (meaningQuery && !/nakshatra|rashi|names/i.test(meaningQuery[1])) {
    const targetName = meaningQuery[1].replace(/[?.!,"']+$/g, '').trim();
    const firstWord = targetName.split(/\s+/)[0];
    const exactRecord = NAMES_DB.find(
      (n) => n.name_latin.toLowerCase() === firstWord.toLowerCase()
    );
    const destinyOut = await executeChatbotTool('calculate_full_name_destiny', {
      fullName: targetName,
    });
    const dOut = destinyOut as {
      fullName: string;
      compoundNumber: number;
      destinyNumber: number;
      isMasterNumber: boolean;
    };
    tools.push({
      name: 'calculate_full_name_destiny',
      summary: `${dOut.fullName} -> Destiny ${dOut.destinyNumber} (Compound ${dOut.compoundNumber})`,
    });

    if (exactRecord) {
      lines.push(
        `\n**${exactRecord.name_latin}** (${exactRecord.name_native}): Verified catalog meaning — _"${exactRecord.meaning}"_${exactRecord.etymologyRoot ? ` | Root: \`${exactRecord.etymologyRoot}\`` : ''}${exactRecord.scripturalCitation ? ` | Source: ${exactRecord.scripturalCitation}` : ''}.`
      );
    } else {
      lines.push(
        `\n**${targetName}** is not present in Naamakaran's curated Sanskrit database (**unverified meaning/etymology** — no Sanskrit root is fabricated).`
      );
    }
    lines.push(
      `Deterministic Chaldean full-name calculation: **Compound ${dOut.compoundNumber} -> Destiny ${dOut.destinyNumber}${dOut.isMasterNumber ? ' (Master Number)' : ''}**.`
    );
  }

  // 3) Curated database query when suggesting names or chart matches
  if (cardMap.size === 0) {
    const syllables = ctx
      ? ctx.isCuspBorderline && ctx.adjacentPadaSyllables
        ? [...ctx.namaakshara, ...ctx.adjacentPadaSyllables]
        : ctx.namaakshara
      : undefined;

    const regionalTradition =
      /(tamil|telugu|kannada|malayalam|south indian|hindi|marathi|bengali|gujarati)/i.exec(
        latestQuery
      )?.[1];

    const queryOut = (await executeChatbotTool('query_names_db', {
      nakshatraPadaSyllable: ctx?.birthTimeKnown ? syllables : undefined,
      rashiFallbackLetters: ctx?.rashiFallbackLetters,
      gender: genderMatch,
      chaldeanDestinyNumber: destinyMatch ? Number(destinyMatch[1]) : undefined,
      maxSyllableCount: isNri ? 3 : undefined,
      phoneticFlags: isNri
        ? { excludeRetroflexClusters: true, requireVowelEnding: false }
        : undefined,
      regionalTradition,
      limit: 5,
    })) as QueryNamesDbOutput;

    tools.push({
      name: 'query_names_db',
      summary: `${queryOut.returnedCount} curated matches (${queryOut.traditionMatchMode})`,
    });
    collectCardsFromToolOutput('query_names_db', queryOut, cardMap, 5);

    if (queryOut.traditionMatchMode === 'sanskrit_pan_indian_fallback' && regionalTradition) {
      lines.push(
        `\n_Regional note: Curated matches below come from our pan-Indian Sanskrit lexicon (${regionalTradition}-specific metadata was not populated for all roots)._`
      );
    }
    if (queryOut.syllableMatchNote) {
      lines.push(`\n_${queryOut.syllableMatchNote}_`);
    }
  }

  // 4) Grounded editorial RAG excerpts
  if (ragHits.length > 0) {
    const topHit = ragHits[0];
    lines.push(
      `\n**Reference (${topHit.chunk.title}):** ${topHit.chunk.text.slice(0, 340)}${topHit.chunk.text.length > 340 ? '…' : ''}`
    );
  }

  lines.push(
    `\n_Routed via ${route.tier} (${route.model}) · Add \`OPENAI_API_KEY\` in environment for full generative streaming._`
  );

  return {
    text: lines.join('\n'),
    tools,
    cards: Array.from(cardMap.values()),
  };
}

/**
 * Calls OpenAI Chat Completions with prompt-cacheable `STATIC_SYSTEM_PROMPT_PREFIX`,
 * executes deterministic Phase 2 tool calls cleanly across up to 4 rounds, and emits
 * rich SSE events (`meta`, `tool`, `cards`, `token`, `done`) over a Web ReadableStream.
 */
export async function orchestrateChatStream({
  payload,
  turnsUsed,
  maxTurns,
  remainingRequests,
  apiKey = process.env.OPENAI_API_KEY || '',
  fetchImpl = globalThis.fetch,
}: {
  payload: SanitizedChatPayload;
  turnsUsed: number;
  maxTurns: number;
  remainingRequests: number;
  apiKey?: string;
  fetchImpl?: typeof fetch;
}): Promise<ReadableStream<Uint8Array>> {
  const isMilan = payload.persona === 'milan';
  const latestQuery = payload.messages[payload.messages.length - 1].content;
  const userTurnCount = payload.messages.filter((m) => m.role === 'user').length;
  const route = classifyQueryTier({
    query: latestQuery,
    astrologyContext: isMilan ? null : (payload.astrologyContext as AstrologyContext | null),
    conversationTurns: userTurnCount,
  });

  const ragHits = await retrieveEditorialContextAuto({
    query: latestQuery,
    language: payload.language,
    topic: route.ragTopicHint,
    topK: 4,
    apiKey,
    fetchImpl,
  });

  const systemPrompt = isMilan ? MILAN_SYSTEM_PROMPT_PREFIX : STATIC_SYSTEM_PROMPT_PREFIX;
  const dynamicContext = isMilan
    ? buildMilanDynamicContext({
        language: payload.language,
        coupleContext: payload.coupleContext,
        ragHits,
      })
    : buildDynamicTurnContext({
        language: payload.language,
        astrologyContext: payload.astrologyContext,
        ragHits,
        userIntentHint: `${route.tier} (${route.reason})`,
      });

  const metaPayload: ChatStreamEvents['meta'] = {
    model: route.model,
    tier: route.tier,
    reason: route.reason,
    mode: apiKey ? 'openai_live' : 'deterministic_tool_mode',
    turnsUsed,
    maxTurns,
    remainingRequests,
    ragSources: ragHits.map((h) => ({
      title: h.chunk.title,
      sourcePath: h.chunk.sourcePath,
      language: h.chunk.language,
    })),
  };

  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(formatSseEvent(event, data)));
      };

      try {
        emit('meta', metaPayload);

        if (!apiKey) {
          let offlineText = '';
          let offlineTools: Array<{ name: string; summary: string }> = [];
          let offlineCards: ChatNameCard[] = [];

          if (isMilan) {
            const cc = payload.coupleContext;
            if (!cc) {
              offlineText = [
                `**Milan · Vedic Relationship Astrologer & Numerologist** _(deterministic local tool mode)_`,
                ``,
                `Namaste! I am Milan. Do you want to know what the stars and numbers reveal about your relationship's future and your chances of getting married?`,
                ``,
                `Please click **Check Compatibility** above to share locally in your browser:`,
                `1. Both partners' **Full Names**`,
                `2. Both partners' **Dates of Birth** (kept strictly on your device — never sent to our server)`,
                `3. How long you have been together (**relationship duration**)`,
              ].join('\n');
            } else {
              const a = cc.partnerA;
              const b = cc.partnerB;
              offlineText = [
                `**Milan · Relationship & Marriage Outlook** _(deterministic local tool mode)_`,
                ``,
                `**1. Numerology & Name Harmony (Ank Shastra)**`,
                `• **${a.label}**: Moolank **${a.moolank}** · Bhagyank **${a.bhagyank}** · Chaldean Namank **${a.namank}**${a.namankIsMaster ? ' (Master Number)' : ''} (compound ${a.namankCompound})`,
                `• **${b.label}**: Moolank **${b.moolank}** · Bhagyank **${b.bhagyank}** · Chaldean Namank **${b.namank}**${b.namankIsMaster ? ' (Master Number)' : ''} (compound ${b.namankCompound})`,
                `• Traditional alignment — Moolank: *${cc.moolankRelation}*, Bhagyank: *${cc.bhagyankRelation}*, Namank: *${cc.namankRelation}*`,
                ...(a.rashi || b.rashi
                  ? [`• Optional Vedic signs — ${a.label}: ${a.rashi || '—'} ${a.nakshatra ? `(${a.nakshatra})` : ''} · ${b.label}: ${b.rashi || '—'} ${b.nakshatra ? `(${b.nakshatra})` : ''}`]
                  : []),
                ``,
                `**2. Relationship Dynamics (${cc.durationLabel})**`,
                `• Your bond duration (*${cc.durationLabel}*) gives helpful context for emotional readiness and communication rhythm.`,
                `• Honest patience around differing instincts helps turn numerical growth areas into lasting mutual respect.`,
                ``,
                `**3. Marriage Outlook (Traditional Compatibility Index)**`,
                `• **${cc.compatibilityTierLabel || `${cc.compatibilityScorePercent}%`}** *(cultural pattern guide, not a guaranteed outcome)*`,
                `• ${cc.currentYear} Personal Year cycles — ${a.label}: **Year ${a.personalYear}** · ${b.label}: **Year ${b.personalYear}** (Years 2, 3, 6 & 8 are traditionally supportive for commitment conversations).`,
                ``,
                `**4. Milan's Blessing & Practical Guidance**`,
                `• Align calmly on family expectations, life goals, and shared timelines before big steps.`,
                `• Astrology and numerology highlight patterns—love, respect, and steady effort shape the final outcome.`,
                `• Ask anytime about timing themes, balancing differences, or switch to **Mrs. Sarla** to explore future baby names!`,
              ].join('\n');
              offlineTools = [
                {
                  name: 'milan_ank_shastra',
                  summary: `${cc.compatibilityScorePercent}% traditional index (${cc.compatibilityTier})`,
                },
              ];
            }
          } else {
            const offline = await executeDeterministicOfflinePipeline({
              payload,
              route,
              ragHits,
            });
            offlineText = offline.text;
            offlineTools = offline.tools;
            offlineCards = offline.cards;
          }

          for (const t of offlineTools) {
            emit('tool', t);
          }
          if (offlineCards.length > 0) {
            emit('cards', { cards: offlineCards });
          }
          // Stream in crisp word chunks for consistent SSE client handling
          const chunks = offlineText.match(/.{1,36}(\s|$)|\S+/g) || [offlineText];
          for (const piece of chunks) {
            emit('token', { delta: piece });
          }
          emit('done', {
            finishReason: 'stop',
            turnsUsed,
            maxTurns,
          });
          controller.close();
          return;
        }

        // Build OpenAI message stack with unchanging static system prefix first
        const messagesForApi: Array<Record<string, unknown>> = [
          { role: 'system', content: systemPrompt },
          { role: 'developer', content: dynamicContext },
          ...payload.messages.map((m: SanitizedChatMessage) => ({
            role: m.role,
            content: m.content,
          })),
        ];

        const cardMap = new Map<string, ChatNameCard>();

        for (let round = 0; round < 4; round += 1) {
          const isFinalForcedRound = round === 3;
          const res = await fetchImpl(OPENAI_CHAT_COMPLETIONS_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: route.model,
              messages: messagesForApi,
              tools: CHATBOT_TOOL_SCHEMAS,
              tool_choice: isFinalForcedRound ? 'none' : 'auto',
              max_completion_tokens: route.maxTokens,
              temperature: route.temperature,
            }),
          });

          if (!res.ok) {
            const errText = await res.text().catch(() => '');
            throw new Error(`OpenAI API HTTP ${res.status}: ${errText.slice(0, 240)}`);
          }

          const completion = (await res.json()) as {
            choices?: Array<{
              finish_reason?: string;
              message?: {
                role?: string;
                content?: string | null;
                tool_calls?: Array<{
                  id: string;
                  type: 'function';
                  function: { name: string; arguments: string };
                }>;
              };
            }>;
          };

          const choice = completion?.choices?.[0];
          const msg = choice?.message;
          if (!msg) {
            throw new Error('OpenAI completion returned empty choices.');
          }

          if (Array.isArray(msg.tool_calls) && msg.tool_calls.length > 0 && !isFinalForcedRound) {
            messagesForApi.push({
              role: 'assistant',
              content: msg.content ?? null,
              tool_calls: msg.tool_calls,
            });

            for (const tc of msg.tool_calls) {
              let parsedArgs: Record<string, unknown> = {};
              try {
                parsedArgs = JSON.parse(tc.function.arguments || '{}');
              } catch {
                parsedArgs = {};
              }

              // Enforce explicit ceremony consent for get_namkaran_muhurta server-side too
              if (
                tc.function.name === 'get_namkaran_muhurta' &&
                !payload.ceremonyConsent?.consentConfirmed &&
                parsedArgs.consentConfirmed !== true
              ) {
                parsedArgs.consentConfirmed = false;
              }

              const toolResult = await executeChatbotTool(tc.function.name, parsedArgs);
              emit('tool', {
                name: tc.function.name,
                summary: `Executed ${tc.function.name}`,
              });
              collectCardsFromToolOutput(tc.function.name, toolResult, cardMap, 8);

              messagesForApi.push({
                role: 'tool',
                tool_call_id: tc.id,
                content: JSON.stringify(toolResult),
              });
            }
            continue;
          }

          if (cardMap.size > 0) {
            emit('cards', { cards: Array.from(cardMap.values()) });
          }

          const finalText = (msg.content || '').trim();
          const deltaChunks = finalText.match(/.{1,48}(\s|$)|\S+/g) || [finalText];
          for (const delta of deltaChunks) {
            if (delta) emit('token', { delta });
          }

          emit('done', {
            finishReason: choice?.finish_reason || 'stop',
            turnsUsed,
            maxTurns,
          });
          controller.close();
          return;
        }

        emit('done', {
          finishReason: 'max_tool_rounds',
          turnsUsed,
          maxTurns,
        });
        controller.close();
      } catch (err) {
        emit('error', {
          code: 'CHAT_STREAM_ERROR',
          message:
            err instanceof Error ? err.message : 'Unable to complete naming assistant response.',
        });
        controller.close();
      }
    },
  });
}
