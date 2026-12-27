export type ChatRole = 'user' | 'assistant';

export interface ShilpaChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  provider?: 'openrouter' | 'gemini' | 'safety';
  isCrisis?: boolean;
  isError?: boolean;
}
