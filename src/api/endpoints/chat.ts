export const CHAT_ENDPOINTS = {
  GROQ_CHAT: '/chat/completions',
  SOCKET_CONNECT: '/socket',
  SOCKET_CHAT: '/chat',
  CONVERSATIONS: '/conversations',
  CONVERSATION_BY_ID: (id: string) => `/conversations/${id}`,
  CONVERSATION_MESSAGES: (id: string) => `/conversations/${id}/messages`,
  UPLOAD_FILE: '/upload',
  UPLOAD_AUDIO: '/upload/audio',
  MODELS: '/models',
  MODEL_BY_ID: (id: string) => `/models/${id}`,
} as const;

export const GROQ_ENDPOINTS = {
  BASE_URL: 'https://api.groq.com/openai/v1',
  CHAT_COMPLETIONS: '/chat/completions',
  MODELS: '/models',
} as const;

export type ChatEndpoint = typeof CHAT_ENDPOINTS[keyof typeof CHAT_ENDPOINTS];
export type GroqEndpoint = typeof GROQ_ENDPOINTS[keyof typeof GROQ_ENDPOINTS];
