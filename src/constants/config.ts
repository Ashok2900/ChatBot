import { API_URL } from '@env';

export const APP_CONFIG = {
  APP_NAME: 'ChatBot',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'AI-powered chat application',

  API: {
    BASE_URL: API_URL || 'http://localhost:3000',
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
  },

  GROQ: {
    BASE_URL: 'https://api.groq.com/openai/v1',
    DEFAULT_MODEL: 'llama3-8b-8192',
    MAX_TOKENS: 1024,
    TEMPERATURE: 0.7,
    TOP_P: 1,
  },

  SOCKET: {
    URL: API_URL || 'ws://localhost:3000',
    RECONNECT_ATTEMPTS: 5,
    RECONNECT_DELAY: 2000,
    TIMEOUT: 10000,
  },

  STORAGE: {
    CACHE_DURATION: 5000,
    MAX_CONVERSATIONS: 1000,
    MAX_MESSAGES_PER_CONVERSATION: 500,
  },

  UI: {
    ANIMATION_DURATION: 300,
    DEBOUNCE_DELAY: 500,
    REFRESH_INTERVAL: 5000,
    MAX_TITLE_LENGTH: 40,
    MAX_MESSAGE_LENGTH: 4000,
  },

  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024,
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_AUDIO_TYPES: ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/ogg'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'text/plain', 'application/msword'],
  },

  FEATURES: {
    VOICE_RECORDING: true,
    FILE_UPLOAD: true,
    CONVERSATION_MODES: true,
    DARK_MODE: true,
    STREAMING: true,
    EXPORT_CONVERSATIONS: true,
  },

  ERRORS: {
    NETWORK_ERROR: 'Network connection failed. Please check your internet connection.',
    API_ERROR: 'Service temporarily unavailable. Please try again later.',
    INVALID_API_KEY: 'Invalid API key. Please check your settings.',
    FILE_TOO_LARGE: 'File size exceeds the maximum limit.',
    UNSUPPORTED_FILE_TYPE: 'File type not supported.',
    CONVERSATION_NOT_FOUND: 'Conversation not found.',
    MESSAGE_SEND_FAILED: 'Failed to send message. Please try again.',
  },

  SUCCESS: {
    MESSAGE_SENT: 'Message sent successfully',
    CONVERSATION_SAVED: 'Conversation saved',
    SETTINGS_UPDATED: 'Settings updated successfully',
    FILE_UPLOADED: 'File uploaded successfully',
    CONVERSATION_DELETED: 'Conversation deleted',
    TITLES_REGENERATED: 'Conversation titles updated',
  },
} as const;

export const ENV_CONFIG = {
  isDevelopment: __DEV__,
  isProduction: !__DEV__,
  enableLogging: __DEV__,
  enableDebugMode: __DEV__,
} as const;

export const { API, GROQ, SOCKET, STORAGE, UI, UPLOAD, FEATURES, ERRORS, SUCCESS } = APP_CONFIG;

export default APP_CONFIG;
