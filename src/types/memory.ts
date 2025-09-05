import { MyMessage } from './api';

// Enhanced conversation context with rich metadata
export interface ConversationContext {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: MyMessage[];
  
  // Enhanced memory fields
  summary?: string;
  keyTopics: string[];
  userIntent?: string;
  conversationMood?: 'casual' | 'professional' | 'creative' | 'technical' | 'supportive';
  language?: string;
  messageCount: number;
  totalTokens?: number;
  
  // Context relationships
  relatedConversations: string[]; // IDs of related conversations
  followUpReminders: FollowUpReminder[];
  
  // User behavior in this conversation
  userPreferences: {
    responseLength: 'short' | 'medium' | 'long';
    technicalLevel: 'beginner' | 'intermediate' | 'advanced';
    communicationStyle: 'formal' | 'casual' | 'friendly';
  };
  
  // Metadata
  model?: string;
  systemPrompt?: string;
  tags: string[];
  isArchived: boolean;
  isFavorite: boolean;
  lastAccessedAt: string;
}

// Follow-up reminders and context continuity
export interface FollowUpReminder {
  id: string;
  message: string;
  scheduledFor: string;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
  context: string;
}

// Cross-conversation user memory
export interface UserMemoryProfile {
  id: string;
  createdAt: string;
  updatedAt: string;
  
  // Personal information learned over time
  personalInfo: {
    name?: string;
    profession?: string;
    interests: string[];
    expertise: string[];
    goals: string[];
    preferences: UserPreferences;
  };
  
  // Communication patterns
  communicationStyle: {
    preferredTone: 'formal' | 'casual' | 'friendly' | 'professional';
    responseLength: 'short' | 'medium' | 'long';
    technicalLevel: 'beginner' | 'intermediate' | 'advanced';
    languagePreference: string;
  };
  
  // Conversation history insights
  conversationInsights: {
    totalConversations: number;
    averageMessagesPerConversation: number;
    mostDiscussedTopics: TopicFrequency[];
    conversationPatterns: ConversationPattern[];
    timePreferences: TimePattern[];
  };
  
  // Learning and adaptation
  learningProfile: {
    knownConcepts: string[];
    learningGoals: string[];
    skillLevel: Record<string, 'beginner' | 'intermediate' | 'advanced'>;
    feedbackHistory: FeedbackEntry[];
  };
}

export interface UserPreferences {
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  autoSave: boolean;
  streamingEnabled: boolean;
  notificationsEnabled: boolean;
  contextAwareness: boolean; // Whether to use cross-conversation context
  memoryRetention: 'session' | 'short' | 'long' | 'permanent';
}

export interface TopicFrequency {
  topic: string;
  frequency: number;
  lastDiscussed: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface ConversationPattern {
  pattern: string;
  frequency: number;
  context: string;
  effectiveness: number; // 0-1 score based on user engagement
}

export interface TimePattern {
  timeOfDay: string;
  frequency: number;
  averageSessionLength: number;
  preferredTopics: string[];
}

export interface FeedbackEntry {
  id: string;
  timestamp: string;
  type: 'positive' | 'negative' | 'neutral';
  message: string;
  context: string;
  responseId: string;
}

// Semantic memory for intelligent context retrieval
export interface SemanticMemory {
  id: string;
  conversationId: string;
  content: string;
  summary: string;
  keywords: string[];
  entities: string[]; // People, places, concepts mentioned
  sentiment: number; // -1 to 1
  importance: number; // 0 to 1
  createdAt: string;
  lastAccessedAt: string;
  accessCount: number;
}

// Context injection for enhanced responses
export interface ContextInjection {
  relevantMemories: SemanticMemory[];
  userProfile: Partial<UserMemoryProfile>;
  relatedConversations: ConversationContext[];
  currentContext: {
    timeOfDay: string;
    sessionLength: number;
    messagesSinceLastBreak: number;
    currentMood?: string;
  };
}

// Memory search and retrieval
export interface MemorySearchQuery {
  query: string;
  type?: 'semantic' | 'keyword' | 'temporal';
  timeRange?: {
    start: string;
    end: string;
  };
  topics?: string[];
  conversationIds?: string[];
  limit?: number;
  minRelevanceScore?: number;
}

export interface MemorySearchResult {
  memories: SemanticMemory[];
  conversations: ConversationContext[];
  totalResults: number;
  searchTime: number;
  relevanceScores: number[];
}

// Analytics and insights
export interface MemoryAnalytics {
  totalMemories: number;
  totalConversations: number;
  averageConversationLength: number;
  topTopics: TopicFrequency[];
  memoryGrowthRate: number;
  userEngagementScore: number;
  memoryEfficiencyScore: number;
  lastAnalyzedAt: string;
}
