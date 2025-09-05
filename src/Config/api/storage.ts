import { IMessage } from 'react-native-gifted-chat';
import { MMKV } from 'react-native-mmkv';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { conversationEvents, CONVERSATION_EVENTS } from '../../utils/conversationEvents';
import { config } from 'dotenv';
export const storage = new MMKV({ id: 'chatbot' });

const KEY_API = config.KEY_API;;
const KEY_MODEL = 'llama3-8b-8192';
const KEY_HISTORY = 'chat_history_v1';

export const setApiKey = (key: string) => storage.set(KEY_API, key);
export const getApiKey = () => storage.getString(KEY_API) ?? '';

export const setModel = (model: string) => storage.set(KEY_MODEL, model);
export const getModel = () => storage.getString(KEY_MODEL) ?? 'llama3-8b-8192';

export interface MyMessage extends IMessage {
  image?: string;
  video?: string;
  audio?: string;
  useResponsesAPI?: boolean;
}

export type Conversation = {
  id: string;
  title: string;
  createdAt: any;
  updatedAt: string;
  messages: MyMessage[];
};

let conversationsCache: Conversation[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5000; // 5 seconds cache

const readHistory = (): Conversation[] => {
  const now = Date.now();

  if (conversationsCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return conversationsCache;
  }

  const raw = storage.getString(KEY_HISTORY);
  if (!raw) {
    conversationsCache = [];
    cacheTimestamp = now;
    return [];
  }

  try {
    conversationsCache = JSON.parse(raw) as Conversation[];
    cacheTimestamp = now;
    return conversationsCache;
  } catch (error) {
    console.error('Failed to parse conversation history:', error);
    conversationsCache = [];
    cacheTimestamp = now;
    return [];
  }
};

const writeHistory = (data: Conversation[]) => {
  try {
    storage.set(KEY_HISTORY, JSON.stringify(data));

    conversationsCache = [...data];
    cacheTimestamp = Date.now();
  } catch (error) {
    console.error('Failed to save conversation history:', error);
  }
};

const invalidateCache = () => {
  conversationsCache = null;
  cacheTimestamp = 0;
};

export const getConversations = (): Conversation[] => {
  return readHistory().sort((a, b) =>
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
};

export const saveConversation = (conv: Conversation) => {
  try {
    const list = readHistory();
    const idx = list.findIndex(c => c.id === conv.id);
    const updatedConv = { ...conv, updatedAt: new Date().toISOString() };

    if (idx >= 0) {
      list[idx] = updatedConv;
    } else {
      list.unshift(updatedConv);
    }

    writeHistory(list);
  } catch (error) {
    console.error('Failed to save conversation:', error);
  }
};

export const deleteConversation = (id: string) => {
  try {
    const list = readHistory().filter(c => c.id !== id);
    writeHistory(list);
  } catch (error) {
    console.error('Failed to delete conversation:', error);
  }
};

export const clearAllConversations = () => {
  try {
    writeHistory([]);
  } catch (error) {
    console.error('Failed to clear conversations:', error);
  }
};

export const renameConversation = (id: string, title: string) => {
  try {
    const list = readHistory();
    const idx = list.findIndex(c => c.id === id);
    if (idx >= 0) {
      list[idx] = {
        ...list[idx],
        title: title.trim(),
        updatedAt: new Date().toISOString()
      };
      writeHistory(list);
    }
  } catch (error) {
    console.error('Failed to rename conversation:', error);
  }
};

export const getConversationMessages = (id: string): MyMessage[] => {
  try {
    const conv = readHistory().find(c => c.id === id);
    return conv ? conv.messages : [];
  } catch (error) {
    console.error('Failed to get conversation messages:', error);
    return [];
  }
};

export const createNewConversation = (): Conversation => {
  try {
    const newConv: Conversation = {
      id: uuidv4(),
      title: 'New Chat',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };

    const list = readHistory();
    list.unshift(newConv);
    writeHistory(list);
    return newConv;
  } catch (error) {
    console.error('Failed to create new conversation:', error);

    return {
      id: Date.now().toString(),
      title: 'New Chat',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [],
    };
  }
};

export const getConversationCount = (): number => {
  try {
    return readHistory().length;
  } catch (error) {
    console.error('Failed to get conversation count:', error);
    return 0;
  }
};

export const getRecentConversations = (limit: number = 20): Conversation[] => {
  try {
    return getConversations().slice(0, limit);
  } catch (error) {
    console.error('Failed to get recent conversations:', error);
    return [];
  }
};

export const refreshConversationsCache = () => {
  invalidateCache();
};

const generateConversationTitle = (firstMessage: string): string => {
  if (!firstMessage || firstMessage.trim().length === 0) {
    return 'New Chat';
  }

  const cleanMessage = firstMessage.trim();

  if (cleanMessage.length <= 35) {
    return cleanMessage;
  }

  const words = cleanMessage.toLowerCase().split(/\s+/);

  const questionStarters = ['how', 'what', 'why', 'when', 'where', 'who', 'can', 'could', 'should', 'would', 'is', 'are', 'do', 'does', 'did', 'will', 'would'];
  const actionWords = ['help', 'explain', 'create', 'make', 'build', 'write', 'code', 'develop', 'design', 'solve', 'fix', 'debug', 'teach', 'show', 'tell', 'generate', 'calculate'];
  const topicKeywords = ['about', 'regarding', 'concerning', 'on', 'for', 'with', 'using', 'in', 'to', 'from'];

  let title = '';

  if (questionStarters.some(starter => words[0] === starter)) {

    if (words[0] === 'how' && words[1] === 'to') {

      title = cleanMessage.split(' ').slice(0, 7).join(' ');
    } else if (words[0] === 'what' && words[1] === 'is') {

      title = cleanMessage.split(' ').slice(0, 6).join(' ');
    } else {

      title = cleanMessage.split(' ').slice(0, 6).join(' ');
    }
  }

  else if (actionWords.some(action => words.includes(action))) {
    const actionIndex = words.findIndex(word => actionWords.includes(word));
    if (actionIndex !== -1) {

      const startIndex = Math.max(0, actionIndex - 1);
      const endIndex = Math.min(words.length, actionIndex + 5);
      title = cleanMessage.split(' ').slice(startIndex, endIndex).join(' ');
    }
  }

  else if (topicKeywords.some(keyword => words.includes(keyword))) {
    const keywordIndex = words.findIndex(word => topicKeywords.includes(word));
    if (keywordIndex !== -1 && keywordIndex < words.length - 1) {

      const startIndex = Math.max(0, keywordIndex - 2);
      const endIndex = Math.min(words.length, keywordIndex + 4);
      title = cleanMessage.split(' ').slice(startIndex, endIndex).join(' ');
    }
  }

  else if (words.some(word => ['function', 'class', 'method', 'variable', 'array', 'object', 'javascript', 'python', 'react', 'node', 'api', 'database', 'sql'].includes(word))) {

    title = cleanMessage.split(' ').slice(0, 6).join(' ');
  }

  else {
    title = cleanMessage.split(' ').slice(0, 5).join(' ');
  }

  if (title.length > 40) {
    title = title.substring(0, 40);

    const lastSpace = title.lastIndexOf(' ');
    if (lastSpace > 20) {
      title = title.substring(0, lastSpace);
    }
  }

  if (title.length < cleanMessage.length && !title.match(/[.!?]$/)) {
    title += '...';
  }

  title = title.trim();
  if (title.length > 0) {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return title || 'New Chat';
};

export const updateConversationTitle = (conversationId: string, firstUserMessage: string) => {
  try {
    const conversations = readHistory();
    const convIndex = conversations.findIndex(c => c.id === conversationId);

    if (convIndex >= 0) {
      const conversation = conversations[convIndex];

      if (conversation.title === 'New Chat' && firstUserMessage && firstUserMessage.trim().length > 0) {
        const newTitle = generateConversationTitle(firstUserMessage);
        conversations[convIndex] = {
          ...conversation,
          title: newTitle,
          updatedAt: new Date().toISOString()
        };
        writeHistory(conversations);

        conversationEvents.emit(CONVERSATION_EVENTS.TITLE_UPDATED, {
          conversationId,
          newTitle,
          conversation: conversations[convIndex]
        });
      }
    }
  } catch (error) {
    console.error('Failed to update conversation title:', error);
  }
};

export const regenerateAllConversationTitles = () => {
  try {
    const conversations = readHistory();
    let updated = false;

    const updatedConversations = conversations.map(conversation => {
      if (conversation.title === 'New Chat' && conversation.messages.length > 0) {

        const firstUserMessage = conversation.messages.find(msg => msg.user._id === 1);
        if (firstUserMessage && firstUserMessage.text) {
          const newTitle = generateConversationTitle(firstUserMessage.text);
          updated = true;
          return {
            ...conversation,
            title: newTitle,
            updatedAt: new Date().toISOString()
          };
        }
      }
      return conversation;
    });

    if (updated) {
      writeHistory(updatedConversations);

      conversationEvents.emit(CONVERSATION_EVENTS.CONVERSATIONS_REFRESHED);
    }

    return updated;
  } catch (error) {
    console.error('Failed to regenerate conversation titles:', error);
    return false;
  }
};
