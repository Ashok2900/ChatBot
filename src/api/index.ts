export { httpClient, default as HttpClient } from './client/httpClient';
export type { ApiResponse, ApiError } from './client/httpClient';

export { getChatService } from './services/chatService';

export { CHAT_ENDPOINTS, GROQ_ENDPOINTS } from './endpoints/chat';
export type { ChatEndpoint, GroqEndpoint } from './endpoints/chat';

export type {
  ChatMessage,
  GroqChatRequest,
  ChatResponse,
  Conversation,
  MyMessage,
  AIModel,
  FileUploadRequest,
  FileUploadResponse,
  SocketMessage,
  SocketResponse,
  AppSettings,
} from '../types/api';
