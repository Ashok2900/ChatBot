import { AxiosInstance } from 'axios';
import { createAuthenticatedInstance, addAuthToken } from '../client/axiosConfig';
import { GROQ_ENDPOINTS } from '../endpoints/chat';
import { ChatMessage, ChatResponse, GroqChatRequest } from '../../types/api';

const chatServiceInstances = new Map<string, AxiosInstance>();

const getChatInstance = (apiKey: string): AxiosInstance => {
  if (!chatServiceInstances.has(apiKey)) {
    const instance = createAuthenticatedInstance(
      GROQ_ENDPOINTS.BASE_URL,
      apiKey,
      {
        timeout: 60000,
      }
    );
    chatServiceInstances.set(apiKey, instance);
  }
  return chatServiceInstances.get(apiKey)!;
};

export const sendMessage = async (
  apiKey: string,
  messages: ChatMessage[],
  model: string = 'llama3-8b-8192',
  stream: boolean = false
): Promise<ChatResponse> => {
  const instance = getChatInstance(apiKey);
  const requestBody: GroqChatRequest = {
    messages,
    model,
    stream,
    temperature: 0.7,
    max_tokens: 1024,
  };

  try {
    const response = await instance.post<ChatResponse>(
      GROQ_ENDPOINTS.CHAT_COMPLETIONS,
      requestBody
    );

    return response.data;
  } catch (error) {
    console.error('Chat service error:', error);
    throw error;
  }
};

export const getModels = async (apiKey: string): Promise<any> => {
  const instance = getChatInstance(apiKey);

  try {
    const response = await instance.get(GROQ_ENDPOINTS.MODELS);
    return response.data;
  } catch (error) {
    console.error('Failed to get models:', error);
    throw error;
  }
};

export const updateApiKey = (oldApiKey: string, newApiKey: string): void => {
  if (chatServiceInstances.has(oldApiKey)) {
    const instance = chatServiceInstances.get(oldApiKey)!;
    addAuthToken(instance, newApiKey);

    chatServiceInstances.delete(oldApiKey);
    chatServiceInstances.set(newApiKey, instance);
  }
};

export const sendStreamingMessage = async (
  apiKey: string,
  messages: ChatMessage[],
  model: string = 'llama3-8b-8192',
  onChunk?: (chunk: string) => void
): Promise<void> => {
  const instance = getChatInstance(apiKey);
  const requestBody: GroqChatRequest = {
    messages,
    model,
    stream: true,
    temperature: 0.7,
    max_tokens: 1024,
  };

  try {
    const response = await instance.post(
      GROQ_ENDPOINTS.CHAT_COMPLETIONS,
      requestBody,
      {
        responseType: 'stream',
      }
    );

    response.data.on('data', (chunk: Buffer) => {
      const chunkStr = chunk.toString();
      if (onChunk) {
        onChunk(chunkStr);
      }
    });

    response.data.on('end', () => {
      console.log('Streaming completed');
    });

  } catch (error) {
    console.error('Streaming chat service error:', error);
    throw error;
  }
};

export interface ChatServiceInterface {
  sendMessage: (messages: ChatMessage[], model?: string, stream?: boolean) => Promise<ChatResponse>;
  getModels: () => Promise<any>;
  updateApiKey: (newApiKey: string) => void;
  sendStreamingMessage: (messages: ChatMessage[], model?: string, onChunk?: (chunk: string) => void) => Promise<void>;
}

export const createChatService = (apiKey: string): ChatServiceInterface => {
  let currentApiKey = apiKey;

  return {
    sendMessage: (messages: ChatMessage[], model?: string, stream?: boolean) =>
      sendMessage(currentApiKey, messages, model, stream),
    getModels: () => getModels(currentApiKey),
    updateApiKey: (newApiKey: string) => {
      updateApiKey(currentApiKey, newApiKey);
      currentApiKey = newApiKey;
    },
    sendStreamingMessage: (messages: ChatMessage[], model?: string, onChunk?: (chunk: string) => void) =>
      sendStreamingMessage(currentApiKey, messages, model, onChunk),
  };
};

let defaultChatService: ChatServiceInterface | null = null;

export const getChatService = (apiKey: string): ChatServiceInterface => {
  if (!defaultChatService) {
    defaultChatService = createChatService(apiKey);
  } else {
    defaultChatService.updateApiKey(apiKey);
  }
  return defaultChatService;
};

export const clearChatServiceInstances = (): void => {
  chatServiceInstances.clear();
  defaultChatService = null;
};

export default {
  sendMessage,
  getModels,
  updateApiKey,
  sendStreamingMessage,
  createChatService,
  getChatService,
  clearChatServiceInstances,
};
