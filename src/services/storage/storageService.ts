import { MMKV } from 'react-native-mmkv';
import { Conversation, MyMessage, AppSettings } from '../../types/api';
import { conversationEvents, CONVERSATION_EVENTS } from '../../utils/events/conversationEvents';

const STORAGE_KEYS = {
  CONVERSATIONS: 'conversations',
  SETTINGS: 'app_settings',
  API_KEY: 'api_key',
  SELECTED_MODEL: 'selected_model',
  THEME: 'app_theme_dark_mode',
} as const;

const storage = new MMKV({ id: 'chatbot' });

// Overloaded function signatures for better type safety
function get<T>(key: string, defaultValue: T): T;
function get<T>(key: string): T | undefined;
function get<T>(key: string, defaultValue?: T): T | undefined {
  try {
    const value = storage.getString(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error(`Failed to get ${key}:`, error);
    return defaultValue;
  }
}

const set = <T>(key: string, value: T): void => {
  try {
    storage.set(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to set ${key}:`, error);
  }
};

const getString = (key: string, defaultValue?: string): string => {
  return storage.getString(key) ?? defaultValue ?? '';
};

const setString = (key: string, value: string): void => {
  storage.set(key, value);
};

export const getConversations = (): Conversation[] => {
  const conversations = get<Conversation[]>(STORAGE_KEYS.CONVERSATIONS, []);
  return conversations.sort((a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export const saveConversation = (conversation: Conversation): void => {
  const conversations = getConversations();
  const existingIndex = conversations.findIndex(c => c.id === conversation.id);

  const updatedConversation = {
    ...conversation,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    conversations[existingIndex] = updatedConversation;
  } else {
    conversations.unshift(updatedConversation);
  }

  set(STORAGE_KEYS.CONVERSATIONS, conversations);

  conversationEvents.emit(CONVERSATION_EVENTS.CONVERSATION_UPDATED, {
    conversation: updatedConversation,
  });
};

export const deleteConversation = (id: string): void => {
  const conversations = getConversations().filter(c => c.id !== id);
  set(STORAGE_KEYS.CONVERSATIONS, conversations);

  conversationEvents.emit(CONVERSATION_EVENTS.CONVERSATION_DELETED, { id });
};

export const getConversationById = (id: string): Conversation | undefined => {
  return getConversations().find(c => c.id === id);
};

export const getConversationMessages = (id: string): MyMessage[] => {
  const conversation = getConversationById(id);
  return conversation?.messages || [];
};

export const clearAllConversations = (): void => {
  set(STORAGE_KEYS.CONVERSATIONS, []);
  conversationEvents.emit(CONVERSATION_EVENTS.CONVERSATIONS_CLEARED);
};

export const getSettings = (): AppSettings => {
  return get<AppSettings>(STORAGE_KEYS.SETTINGS, {
    apiKey: '',
    selectedModel: 'llama3-8b-8192',
    streamingEnabled: true,
    darkMode: false,
    autoSave: true,
    language: 'en',
    fontSize: 'medium',
  });
};

export const saveSettings = (settings: Partial<AppSettings>): void => {
  const currentSettings = getSettings();
  const updatedSettings = { ...currentSettings, ...settings };
  set(STORAGE_KEYS.SETTINGS, updatedSettings);
};

export const getApiKey = (): string => {
  return getString(STORAGE_KEYS.API_KEY);
};

export const setApiKey = (apiKey: string): void => {
  setString(STORAGE_KEYS.API_KEY, apiKey);
};

export const getSelectedModel = (): string => {
  return getString(STORAGE_KEYS.SELECTED_MODEL, 'llama3-8b-8192');
};

export const setSelectedModel = (model: string): void => {
  setString(STORAGE_KEYS.SELECTED_MODEL, model);
};

export const getTheme = (): boolean => {
  const theme = getString(STORAGE_KEYS.THEME);
  return theme === 'true';
};

export const setTheme = (isDark: boolean): void => {
  setString(STORAGE_KEYS.THEME, isDark.toString());
};

export const clearStorage = (): void => {
  storage.clearAll();
};

export const getAllKeys = (): string[] => {
  return storage.getAllKeys();
};

export const getStorageSize = (): number => {
  return storage.getAllKeys().length;
};

export interface StorageServiceInterface {
  getConversations: () => Conversation[];
  saveConversation: (conversation: Conversation) => void;
  deleteConversation: (id: string) => void;
  getConversationById: (id: string) => Conversation | undefined;
  getConversationMessages: (id: string) => MyMessage[];
  clearAllConversations: () => void;
  getSettings: () => AppSettings;
  saveSettings: (settings: Partial<AppSettings>) => void;
  getApiKey: () => string;
  setApiKey: (apiKey: string) => void;
  getSelectedModel: () => string;
  setSelectedModel: (model: string) => void;
  getTheme: () => boolean;
  setTheme: (isDark: boolean) => void;
  clear: () => void;
  getAllKeys: () => string[];
  getSize: () => number;
}

export const createStorageService = (): StorageServiceInterface => ({
  getConversations,
  saveConversation,
  deleteConversation,
  getConversationById,
  getConversationMessages,
  clearAllConversations,
  getSettings,
  saveSettings,
  getApiKey,
  setApiKey,
  getSelectedModel,
  setSelectedModel,
  getTheme,
  setTheme,
  clear: clearStorage,
  getAllKeys,
  getSize: getStorageSize,
});

export const storageService = createStorageService();

export default {
  getConversations,
  saveConversation,
  deleteConversation,
  getConversationById,
  getConversationMessages,
  clearAllConversations,
  getSettings,
  saveSettings,
  getApiKey,
  setApiKey,
  getSelectedModel,
  setSelectedModel,
  getTheme,
  setTheme,
  clearStorage,
  getAllKeys,
  getStorageSize,
  storageService,
  createStorageService,
};
