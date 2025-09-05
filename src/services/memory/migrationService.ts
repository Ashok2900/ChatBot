import { MMKV } from 'react-native-mmkv';
import { Conversation } from '../../types/api';
import enhancedMemoryService from './memoryService';

const LEGACY_KEYS = {
  CONVERSATIONS: 'conversations',
  CHAT_HISTORY: 'chat_history_v1',
} as const;

class MemoryMigrationService {
  private storage: MMKV;
  private legacyStorage: MMKV;

  constructor() {
    this.storage = new MMKV({ id: 'enhanced_memory' });
    this.legacyStorage = new MMKV({ id: 'chatbot' });
  }

  /**
   * Check if migration is needed
   */
  public needsMigration(): boolean {
    try {
      // Check if enhanced memory system has been initialized
      const hasEnhancedData = this.storage.getString('enhanced_conversations');
      if (hasEnhancedData) {
        return false; // Already migrated
      }

      // Check if legacy data exists
      const hasLegacyConversations = this.legacyStorage.getString(LEGACY_KEYS.CONVERSATIONS);
      const hasLegacyChatHistory = this.legacyStorage.getString(LEGACY_KEYS.CHAT_HISTORY);
      
      return !!(hasLegacyConversations || hasLegacyChatHistory);
    } catch (error) {
      console.error('Error checking migration status:', error);
      return false;
    }
  }

  /**
   * Migrate legacy conversations to enhanced memory system
   */
  public async migrateConversations(): Promise<{
    success: boolean;
    migratedCount: number;
    errors: string[];
  }> {
    const result = {
      success: false,
      migratedCount: 0,
      errors: [] as string[],
    };

    try {
      console.log('Starting conversation migration...');

      // Get legacy conversations from both possible sources
      const legacyConversations = this.getLegacyConversations();
      
      if (legacyConversations.length === 0) {
        console.log('No legacy conversations found to migrate');
        result.success = true;
        return result;
      }

      console.log(`Found ${legacyConversations.length} legacy conversations to migrate`);

      // Migrate each conversation
      for (const conversation of legacyConversations) {
        try {
          await this.migrateSingleConversation(conversation);
          result.migratedCount++;
          console.log(`Migrated conversation: ${conversation.title}`);
        } catch (error) {
          const errorMsg = `Failed to migrate conversation ${conversation.id}: ${error}`;
          console.error(errorMsg);
          result.errors.push(errorMsg);
        }
      }

      // Mark migration as complete
      this.markMigrationComplete();
      
      result.success = result.errors.length === 0;
      console.log(`Migration completed. Success: ${result.success}, Migrated: ${result.migratedCount}, Errors: ${result.errors.length}`);

    } catch (error) {
      const errorMsg = `Migration failed: ${error}`;
      console.error(errorMsg);
      result.errors.push(errorMsg);
    }

    return result;
  }

  /**
   * Get legacy conversations from storage
   */
  private getLegacyConversations(): Conversation[] {
    const conversations: Conversation[] = [];

    try {
      // Try new storage format first
      const newFormatData = this.legacyStorage.getString(LEGACY_KEYS.CONVERSATIONS);
      if (newFormatData) {
        const parsed = JSON.parse(newFormatData) as Conversation[];
        conversations.push(...parsed);
      }

      // Try old storage format
      const oldFormatData = this.legacyStorage.getString(LEGACY_KEYS.CHAT_HISTORY);
      if (oldFormatData) {
        const parsed = JSON.parse(oldFormatData) as Conversation[];
        // Filter out duplicates based on ID
        const existingIds = new Set(conversations.map(c => c.id));
        const uniqueOldConversations = parsed.filter(c => !existingIds.has(c.id));
        conversations.push(...uniqueOldConversations);
      }
    } catch (error) {
      console.error('Error loading legacy conversations:', error);
    }

    return conversations;
  }

  /**
   * Migrate a single conversation to enhanced format
   */
  private async migrateSingleConversation(conversation: Conversation): Promise<void> {
    try {
      // Validate conversation data
      if (!conversation.id || !conversation.messages) {
        throw new Error('Invalid conversation data');
      }

      // Use enhanced memory service to save with analysis
      enhancedMemoryService.saveEnhancedConversation(
        conversation.id,
        conversation.messages,
        {
          title: conversation.title || 'Migrated Chat',
          createdAt: conversation.createdAt || new Date().toISOString(),
          model: conversation.model,
          systemPrompt: conversation.systemPrompt,
        }
      );

    } catch (error) {
      throw new Error(`Failed to migrate conversation: ${error}`);
    }
  }

  /**
   * Mark migration as complete
   */
  private markMigrationComplete(): void {
    try {
      this.storage.set('migration_completed', JSON.stringify({
        completedAt: new Date().toISOString(),
        version: '1.0.0',
      }));
    } catch (error) {
      console.error('Failed to mark migration as complete:', error);
    }
  }

  /**
   * Get migration status
   */
  public getMigrationStatus(): {
    isCompleted: boolean;
    completedAt?: string;
    version?: string;
  } {
    try {
      const statusData = this.storage.getString('migration_completed');
      if (statusData) {
        const status = JSON.parse(statusData);
        return {
          isCompleted: true,
          completedAt: status.completedAt,
          version: status.version,
        };
      }
    } catch (error) {
      console.error('Error getting migration status:', error);
    }

    return { isCompleted: false };
  }

  /**
   * Clean up legacy data after successful migration
   */
  public cleanupLegacyData(): void {
    try {
      console.log('Cleaning up legacy data...');
      
      // Don't delete the original data immediately - keep it as backup
      // Instead, mark it as migrated
      this.legacyStorage.set('legacy_data_migrated', JSON.stringify({
        migratedAt: new Date().toISOString(),
        backupAvailable: true,
      }));

      console.log('Legacy data cleanup completed');
    } catch (error) {
      console.error('Error cleaning up legacy data:', error);
    }
  }

  /**
   * Restore from legacy data if needed
   */
  public async restoreFromLegacy(): Promise<boolean> {
    try {
      const legacyConversations = this.getLegacyConversations();
      
      if (legacyConversations.length === 0) {
        return false;
      }

      // Clear enhanced memory
      this.storage.clearAll();

      // Re-migrate
      const result = await this.migrateConversations();
      return result.success;

    } catch (error) {
      console.error('Error restoring from legacy data:', error);
      return false;
    }
  }

  /**
   * Get migration statistics
   */
  public getMigrationStats(): {
    legacyConversationsCount: number;
    enhancedConversationsCount: number;
    migrationNeeded: boolean;
    migrationCompleted: boolean;
  } {
    try {
      const legacyConversations = this.getLegacyConversations();
      const enhancedConversations = enhancedMemoryService.getEnhancedConversations();
      const migrationStatus = this.getMigrationStatus();

      return {
        legacyConversationsCount: legacyConversations.length,
        enhancedConversationsCount: enhancedConversations.length,
        migrationNeeded: this.needsMigration(),
        migrationCompleted: migrationStatus.isCompleted,
      };
    } catch (error) {
      console.error('Error getting migration stats:', error);
      return {
        legacyConversationsCount: 0,
        enhancedConversationsCount: 0,
        migrationNeeded: false,
        migrationCompleted: false,
      };
    }
  }
}

export const memoryMigrationService = new MemoryMigrationService();
export default memoryMigrationService;
