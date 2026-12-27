export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  provider?: 'openrouter' | 'gemini' | 'safety';
  isCrisis?: boolean;
  isError?: boolean;
}
