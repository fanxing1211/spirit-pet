export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Conversation {
  sessionId: string;
  messages: Message[];
  maxRounds: number;
  createdAt: number;
  updatedAt: number;
}

export interface StreamChunk {
  content: string;
  done: boolean;
}
