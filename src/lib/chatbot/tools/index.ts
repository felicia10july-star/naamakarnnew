/**
 * Deterministic Tool Wrappers & Strict JSON Schemas for Naamakaran AI Chatbot.
 */

export {
  queryNamesDb,
  analyzePhonetics,
  estimateSyllableCount,
  QUERY_NAMES_DB_SCHEMA,
  type QueryNamesDbInput,
  type QueryNamesDbOutput,
  type CuratedNameMatch,
  type PhoneticAnalysis,
  type PhoneticFilterFlags,
} from './query-names';

export {
  calculateFullNameDestiny,
  reduceChaldeanWithMaster,
  CALCULATE_FULL_NAME_DESTINY_SCHEMA,
  type CalculateFullNameDestinyInput,
  type CalculateFullNameDestinyOutput,
  type WordDestinyBreakdown,
} from './chaldean-destiny';

export {
  blendParentNames,
  BLEND_PARENT_NAMES_SCHEMA,
  type BlendParentNamesInput,
  type BlendParentNamesOutput,
  type RankedBlendedSuggestion,
} from './blend-parent-names';

export {
  getNamkaranMuhurta,
  clearMuhurtaCacheForTests,
  getMuhurtaCacheSizeForTests,
  GET_NAMKARAN_MUHURTA_SCHEMA,
  type GetNamkaranMuhurtaInput,
  type GetNamkaranMuhurtaOutput,
  type MuhurtaLookupResult,
} from './namkaran-muhurta';

import { QUERY_NAMES_DB_SCHEMA, queryNamesDb, type QueryNamesDbInput } from './query-names';
import {
  CALCULATE_FULL_NAME_DESTINY_SCHEMA,
  calculateFullNameDestiny,
  type CalculateFullNameDestinyInput,
} from './chaldean-destiny';
import {
  BLEND_PARENT_NAMES_SCHEMA,
  blendParentNames,
  type BlendParentNamesInput,
} from './blend-parent-names';
import {
  GET_NAMKARAN_MUHURTA_SCHEMA,
  getNamkaranMuhurta,
  type GetNamkaranMuhurtaInput,
} from './namkaran-muhurta';

export const CHATBOT_TOOL_SCHEMAS = [
  QUERY_NAMES_DB_SCHEMA,
  CALCULATE_FULL_NAME_DESTINY_SCHEMA,
  BLEND_PARENT_NAMES_SCHEMA,
  GET_NAMKARAN_MUHURTA_SCHEMA,
] as const;

export type ChatbotToolName =
  | 'query_names_db'
  | 'calculate_full_name_destiny'
  | 'blend_parent_names'
  | 'get_namkaran_muhurta';

export async function executeChatbotTool(
  name: ChatbotToolName | string,
  args: unknown
): Promise<unknown> {
  switch (name) {
    case 'query_names_db':
      return queryNamesDb((args || {}) as QueryNamesDbInput);
    case 'calculate_full_name_destiny':
      return calculateFullNameDestiny((args || {}) as CalculateFullNameDestinyInput);
    case 'blend_parent_names':
      return blendParentNames((args || {}) as BlendParentNamesInput);
    case 'get_namkaran_muhurta':
      return await getNamkaranMuhurta((args || {}) as GetNamkaranMuhurtaInput);
    default:
      throw new Error(`Unsupported chatbot tool: ${name}`);
  }
}
