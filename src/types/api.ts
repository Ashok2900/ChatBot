import { IMessage } from 'react-native-gifted-chat';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  name?: string;
}

export interface GroqChatRequest {
  messages: ChatMessage[];
  model: string;
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
  top_p?: number;
  stop?: string | string[];
}

export interface ChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: ChatMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: MyMessage[];
  model?: string;
  systemPrompt?: string;
}

export interface MyMessage extends IMessage {
  _id: string | number;
  text: string;
  createdAt: Date;
  user: {
    _id: number;
    name: string;
    avatar?: string;
  };
  image?: string;
  video?: string;
  audio?: string;
  system?: boolean;
  sent?: boolean;
  received?: boolean;
  pending?: boolean;
}

export interface AIModel {
  id: string;
  name: string;
  description: string;
  provider: 'groq' | 'openai' | 'anthropic';
  maxTokens: number;
  costPer1kTokens: number;
  capabilities: string[];
}

export interface FileUploadRequest {
  file: File | Blob;
  type: 'image' | 'audio' | 'document';
  name: string;
}

export interface FileUploadResponse {
  id: string;
  url: string;
  type: string;
  size: number;
  name: string;
  uploadedAt: string;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

export interface SocketMessage {
  type: 'message' | 'typing' | 'error' | 'connected' | 'disconnected';
  data: any;
  timestamp: string;
}

export interface SocketResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export interface AppSettings {
  apiKey: string;
  selectedModel: string;
  streamingEnabled: boolean;
  darkMode: boolean;
  autoSave: boolean;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
}


