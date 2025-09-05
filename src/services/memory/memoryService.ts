import { MMKV } from 'react-native-mmkv';
import {
  ConversationContext,
  UserMemoryProfile,
  SemanticMemory,
  ContextInjection,
  MemorySearchQuery,
  MemorySearchResult,
  MemoryAnalytics,
  TopicFrequency,
  FeedbackEntry,
  FollowUpReminder
} from '../../types/memory';
import { MyMessage } from '../../types/api';

const MEMORY_KEYS = {
  CONVERSATIONS: 'enhanced_conversations',
  USER_PROFILE: 'user_memory_profile',
  SEMANTIC_MEMORIES: 'semantic_memories',
  ANALYTICS: 'memory_analytics',
} as const;

class EnhancedMemoryService {
  private storage: MMKV;
  private userProfile: UserMemoryProfile | null = null;
  private semanticMemories: SemanticMemory[] = [];
  private conversationContexts: ConversationContext[] = [];

  constructor() {
    this.storage = new MMKV({ id: 'enhanced_memory' });
    this.loadMemoryData();
  }

  private loadMemoryData(): void {
    try {
      // Load user profile
      const profileData = this.storage.getString(MEMORY_KEYS.USER_PROFILE);
      if (profileData) {
        this.userProfile = JSON.parse(profileData);
      } else {
        this.userProfile = this.createDefaultUserProfile();
        this.saveUserProfile();
      }

      // Load semantic memories
      const memoriesData = this.storage.getString(MEMORY_KEYS.SEMANTIC_MEMORIES);
      if (memoriesData) {
        this.semanticMemories = JSON.parse(memoriesData);
      }

      // Load conversation contexts
      const conversationsData = this.storage.getString(MEMORY_KEYS.CONVERSATIONS);
      if (conversationsData) {
        this.conversationContexts = JSON.parse(conversationsData);
      }
    } catch (error) {
      console.error('Failed to load memory data:', error);
    }
  }

  private createDefaultUserProfile(): UserMemoryProfile {
    return {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      personalInfo: {
        interests: [],
        expertise: [],
        goals: [],
        preferences: {
          darkMode: false,
          fontSize: 'medium',
          autoSave: true,
          streamingEnabled: true,
          notificationsEnabled: true,
          contextAwareness: true,
          memoryRetention: 'long',
        },
      },
      communicationStyle: {
        preferredTone: 'friendly',
        responseLength: 'medium',
        technicalLevel: 'intermediate',
        languagePreference: 'en',
      },
      conversationInsights: {
        totalConversations: 0,
        averageMessagesPerConversation: 0,
        mostDiscussedTopics: [],
        conversationPatterns: [],
        timePreferences: [],
      },
      learningProfile: {
        knownConcepts: [],
        learningGoals: [],
        skillLevel: {},
        feedbackHistory: [],
      },
    };
  }

  // Enhanced conversation management
  public saveEnhancedConversation(
    conversationId: string,
    messages: MyMessage[],
    metadata?: Partial<ConversationContext>
  ): void {
    try {
      const existingIndex = this.conversationContexts.findIndex(c => c.id === conversationId);
      const now = new Date().toISOString();

      // Analyze conversation for enhanced context
      const analysis = this.analyzeConversation(messages);
      
      const enhancedContext: ConversationContext = {
        id: conversationId,
        title: metadata?.title || this.generateTitle(messages),
        createdAt: metadata?.createdAt || now,
        updatedAt: now,
        messages,
        summary: analysis.summary,
        keyTopics: analysis.keyTopics,
        userIntent: analysis.userIntent,
        conversationMood: analysis.mood,
        language: analysis.language,
        messageCount: messages.length,
        totalTokens: analysis.estimatedTokens,
        relatedConversations: this.findRelatedConversations(analysis.keyTopics),
        followUpReminders: metadata?.followUpReminders || [],
        userPreferences: analysis.userPreferences,
        model: metadata?.model,
        systemPrompt: metadata?.systemPrompt,
        tags: analysis.tags,
        isArchived: metadata?.isArchived || false,
        isFavorite: metadata?.isFavorite || false,
        lastAccessedAt: now,
        ...metadata,
      };

      if (existingIndex >= 0) {
        this.conversationContexts[existingIndex] = enhancedContext;
      } else {
        this.conversationContexts.unshift(enhancedContext);
      }

      // Create semantic memories from important messages
      this.createSemanticMemories(conversationId, messages, analysis);

      // Update user profile based on conversation
      this.updateUserProfileFromConversation(enhancedContext);

      // Save to storage
      this.saveConversationContexts();
      this.saveSemanticMemories();
      this.saveUserProfile();

    } catch (error) {
      console.error('Failed to save enhanced conversation:', error);
    }
  }

  private analyzeConversation(messages: MyMessage[]) {
    // Simple analysis - in production, you'd use NLP libraries or AI services
    const userMessages = messages.filter(m => m.user._id === 1);
    const aiMessages = messages.filter(m => m.user._id === 2);
    
    const allText = messages.map(m => m.text).join(' ').toLowerCase();
    
    // Extract key topics (simple keyword extraction)
    const keyTopics = this.extractKeyTopics(allText);
    
    // Determine user intent
    const userIntent = this.determineUserIntent(userMessages);
    
    // Analyze conversation mood
    const mood = this.analyzeMood(allText);
    
    // Detect language (simple detection)
    const language = 'en'; // Default to English
    
    // Estimate tokens (rough approximation)
    const estimatedTokens = Math.ceil(allText.length / 4);
    
    // Generate summary
    const summary = this.generateSummary(messages);
    
    // Analyze user preferences from conversation
    const userPreferences = this.analyzeUserPreferences(userMessages, aiMessages);
    
    // Generate tags
    const tags = this.generateTags(keyTopics, userIntent, mood);

    return {
      summary,
      keyTopics,
      userIntent,
      mood,
      language,
      estimatedTokens,
      userPreferences,
      tags,
    };
  }

  private extractKeyTopics(text: string): string[] {
    // Simple keyword extraction - in production, use proper NLP
    const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them']);
    
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const wordFreq: Record<string, number> = {};
    
    words.forEach(word => {
      if (word.length > 3 && !commonWords.has(word)) {
        wordFreq[word] = (wordFreq[word] || 0) + 1;
      }
    });
    
    return Object.entries(wordFreq)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word);
  }

  private determineUserIntent(userMessages: MyMessage[]): string {
    if (userMessages.length === 0) return 'unknown';
    
    const firstMessage = userMessages[0].text.toLowerCase();
    
    if (firstMessage.includes('help') || firstMessage.includes('how')) return 'help_seeking';
    if (firstMessage.includes('explain') || firstMessage.includes('what')) return 'learning';
    if (firstMessage.includes('create') || firstMessage.includes('write')) return 'creation';
    if (firstMessage.includes('analyze') || firstMessage.includes('review')) return 'analysis';
    
    return 'conversation';
  }

  private analyzeMood(text: string): 'casual' | 'professional' | 'creative' | 'technical' | 'supportive' {
    if (text.includes('code') || text.includes('programming') || text.includes('technical')) return 'technical';
    if (text.includes('creative') || text.includes('story') || text.includes('poem')) return 'creative';
    if (text.includes('business') || text.includes('professional') || text.includes('formal')) return 'professional';
    if (text.includes('help') || text.includes('support') || text.includes('problem')) return 'supportive';
    return 'casual';
  }

  private generateSummary(messages: MyMessage[]): string {
    if (messages.length === 0) return '';
    
    const userMessages = messages.filter(m => m.user._id === 1);
    if (userMessages.length === 0) return '';
    
    const firstUserMessage = userMessages[0].text;
    return firstUserMessage.length > 100 
      ? firstUserMessage.substring(0, 100) + '...'
      : firstUserMessage;
  }

  private analyzeUserPreferences(userMessages: MyMessage[], aiMessages: MyMessage[]) {
    // Analyze user's preferred response length based on their messages
    const avgUserMessageLength = userMessages.reduce((sum, m) => sum + m.text.length, 0) / userMessages.length;
    
    let responseLength: 'short' | 'medium' | 'long' = 'medium';
    if (avgUserMessageLength < 50) responseLength = 'short';
    else if (avgUserMessageLength > 200) responseLength = 'long';
    
    // Determine technical level based on vocabulary
    const technicalTerms = ['api', 'database', 'algorithm', 'function', 'variable', 'class', 'object'];
    const userText = userMessages.map(m => m.text.toLowerCase()).join(' ');
    const technicalTermCount = technicalTerms.filter(term => userText.includes(term)).length;
    
    let technicalLevel: 'beginner' | 'intermediate' | 'advanced' = 'intermediate';
    if (technicalTermCount === 0) technicalLevel = 'beginner';
    else if (technicalTermCount > 3) technicalLevel = 'advanced';
    
    // Determine communication style
    const formalWords = ['please', 'thank you', 'could you', 'would you'];
    const casualWords = ['hey', 'yeah', 'cool', 'awesome'];
    
    const formalCount = formalWords.filter(word => userText.includes(word)).length;
    const casualCount = casualWords.filter(word => userText.includes(word)).length;
    
    let communicationStyle: 'formal' | 'casual' | 'friendly' = 'friendly';
    if (formalCount > casualCount) communicationStyle = 'formal';
    else if (casualCount > formalCount) communicationStyle = 'casual';
    
    return {
      responseLength,
      technicalLevel,
      communicationStyle,
    };
  }

  private generateTags(keyTopics: string[], userIntent: string, mood: string): string[] {
    const tags = [...keyTopics.slice(0, 5)];
    tags.push(userIntent, mood);
    return [...new Set(tags)]; // Remove duplicates
  }

  private generateTitle(messages: MyMessage[]): string {
    if (messages.length === 0) return 'New Chat';
    
    const firstUserMessage = messages.find(m => m.user._id === 1);
    if (!firstUserMessage) return 'New Chat';
    
    const text = firstUserMessage.text.trim();
    return text.length > 50 ? text.substring(0, 50) + '...' : text;
  }

  private findRelatedConversations(keyTopics: string[]): string[] {
    return this.conversationContexts
      .filter(conv => 
        conv.keyTopics.some(topic => keyTopics.includes(topic))
      )
      .slice(0, 5)
      .map(conv => conv.id);
  }

  private createSemanticMemories(conversationId: string, messages: MyMessage[], analysis: any): void {
    // Create semantic memories for important messages
    messages.forEach((message, index) => {
      if (message.text.length > 50) { // Only store substantial messages
        const memory: SemanticMemory = {
          id: `${conversationId}_${index}`,
          conversationId,
          content: message.text,
          summary: message.text.length > 200 ? message.text.substring(0, 200) + '...' : message.text,
          keywords: this.extractKeyTopics(message.text),
          entities: [], // Would extract with NLP in production
          sentiment: 0, // Would analyze with sentiment analysis
          importance: message.user._id === 1 ? 0.8 : 0.6, // User messages slightly more important
          createdAt: message.createdAt.toISOString(),
          lastAccessedAt: new Date().toISOString(),
          accessCount: 0,
        };
        
        this.semanticMemories.push(memory);
      }
    });
  }

  private updateUserProfileFromConversation(context: ConversationContext): void {
    if (!this.userProfile) return;
    
    // Update conversation insights
    this.userProfile.conversationInsights.totalConversations++;
    this.userProfile.conversationInsights.averageMessagesPerConversation = 
      (this.userProfile.conversationInsights.averageMessagesPerConversation + context.messageCount) / 2;
    
    // Update topics
    context.keyTopics.forEach(topic => {
      const existingTopic = this.userProfile!.conversationInsights.mostDiscussedTopics.find(t => t.topic === topic);
      if (existingTopic) {
        existingTopic.frequency++;
        existingTopic.lastDiscussed = context.updatedAt;
      } else {
        this.userProfile!.conversationInsights.mostDiscussedTopics.push({
          topic,
          frequency: 1,
          lastDiscussed: context.updatedAt,
          sentiment: 'neutral',
        });
      }
    });
    
    // Update communication style based on conversation
    if (context.userPreferences) {
      this.userProfile.communicationStyle = {
        ...this.userProfile.communicationStyle,
        ...context.userPreferences,
      };
    }
    
    this.userProfile.updatedAt = new Date().toISOString();
  }

  // Save methods
  private saveConversationContexts(): void {
    try {
      this.storage.set(MEMORY_KEYS.CONVERSATIONS, JSON.stringify(this.conversationContexts));
    } catch (error) {
      console.error('Failed to save conversation contexts:', error);
    }
  }

  private saveSemanticMemories(): void {
    try {
      this.storage.set(MEMORY_KEYS.SEMANTIC_MEMORIES, JSON.stringify(this.semanticMemories));
    } catch (error) {
      console.error('Failed to save semantic memories:', error);
    }
  }

  private saveUserProfile(): void {
    try {
      if (this.userProfile) {
        this.storage.set(MEMORY_KEYS.USER_PROFILE, JSON.stringify(this.userProfile));
      }
    } catch (error) {
      console.error('Failed to save user profile:', error);
    }
  }

  // Public methods for accessing memory
  public getEnhancedConversations(): ConversationContext[] {
    return this.conversationContexts.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  public getUserProfile(): UserMemoryProfile | null {
    return this.userProfile;
  }

  public getContextForConversation(conversationId: string): ContextInjection {
    const conversation = this.conversationContexts.find(c => c.id === conversationId);
    const relevantMemories = this.searchSemanticMemories({
      query: conversation?.keyTopics.join(' ') || '',
      limit: 5,
    });

    return {
      relevantMemories: relevantMemories.memories,
      userProfile: this.userProfile || undefined,
      relatedConversations: conversation?.relatedConversations.map(id => 
        this.conversationContexts.find(c => c.id === id)
      ).filter(Boolean) as ConversationContext[] || [],
      currentContext: {
        timeOfDay: new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening',
        sessionLength: 0, // Would track session time
        messagesSinceLastBreak: 0, // Would track message count
      },
    };
  }

  public searchSemanticMemories(query: MemorySearchQuery): MemorySearchResult {
    const startTime = Date.now();
    
    // Simple text-based search - in production, use vector similarity
    const queryWords = query.query.toLowerCase().split(' ');
    
    const scoredMemories = this.semanticMemories.map(memory => {
      let score = 0;
      const memoryText = (memory.content + ' ' + memory.keywords.join(' ')).toLowerCase();
      
      queryWords.forEach(word => {
        if (memoryText.includes(word)) {
          score += 1;
        }
      });
      
      // Boost score for recent memories
      const daysSinceCreated = (Date.now() - new Date(memory.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      score *= Math.max(0.1, 1 - (daysSinceCreated / 365)); // Decay over a year
      
      return { memory, score };
    });

    const filteredMemories = scoredMemories
      .filter(({ score }) => score > (query.minRelevanceScore || 0))
      .sort((a, b) => b.score - a.score)
      .slice(0, query.limit || 10);

    return {
      memories: filteredMemories.map(({ memory }) => memory),
      conversations: [], // Would implement conversation search
      totalResults: filteredMemories.length,
      searchTime: Date.now() - startTime,
      relevanceScores: filteredMemories.map(({ score }) => score),
    };
  }

  // Analytics
  public getMemoryAnalytics(): MemoryAnalytics {
    return {
      totalMemories: this.semanticMemories.length,
      totalConversations: this.conversationContexts.length,
      averageConversationLength: this.userProfile?.conversationInsights.averageMessagesPerConversation || 0,
      topTopics: this.userProfile?.conversationInsights.mostDiscussedTopics.slice(0, 10) || [],
      memoryGrowthRate: 0, // Would calculate based on historical data
      userEngagementScore: 0.8, // Would calculate based on usage patterns
      memoryEfficiencyScore: 0.9, // Would calculate based on memory usage vs retrieval success
      lastAnalyzedAt: new Date().toISOString(),
    };
  }

  // Cleanup and maintenance
  public cleanupOldMemories(retentionDays: number = 365): void {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
    
    this.semanticMemories = this.semanticMemories.filter(memory => 
      new Date(memory.createdAt) > cutoffDate
    );
    
    this.conversationContexts = this.conversationContexts.filter(context => 
      new Date(context.createdAt) > cutoffDate
    );
    
    this.saveSemanticMemories();
    this.saveConversationContexts();
  }
}

export const enhancedMemoryService = new EnhancedMemoryService();
export default enhancedMemoryService;
