import { useEffect, useState, useCallback } from 'react';
import memoryMigrationService from '../services/memory/migrationService';

interface MigrationState {
  isChecking: boolean;
  needsMigration: boolean;
  isMigrating: boolean;
  migrationCompleted: boolean;
  migrationError: string | null;
  migrationStats: {
    migratedCount: number;
    totalCount: number;
    errors: string[];
  } | null;
}

export const useMemoryMigration = () => {
  const [migrationState, setMigrationState] = useState<MigrationState>({
    isChecking: true,
    needsMigration: false,
    isMigrating: false,
    migrationCompleted: false,
    migrationError: null,
    migrationStats: null,
  });

  // Check if migration is needed on mount
  useEffect(() => {
    checkMigrationStatus();
  }, []);

  const checkMigrationStatus = useCallback(async () => {
    try {
      setMigrationState(prev => ({ ...prev, isChecking: true }));

      const needsMigration = memoryMigrationService.needsMigration();
      const migrationStatus = memoryMigrationService.getMigrationStatus();
      const stats = memoryMigrationService.getMigrationStats();

      setMigrationState(prev => ({
        ...prev,
        isChecking: false,
        needsMigration,
        migrationCompleted: migrationStatus.isCompleted,
        migrationStats: {
          migratedCount: stats.enhancedConversationsCount,
          totalCount: stats.legacyConversationsCount,
          errors: [],
        },
      }));

      // Auto-migrate if needed and user hasn't explicitly declined
      if (needsMigration && !migrationStatus.isCompleted) {
        await performMigration();
      }

    } catch (error) {
      console.error('Error checking migration status:', error);
      setMigrationState(prev => ({
        ...prev,
        isChecking: false,
        migrationError: `Failed to check migration status: ${error}`,
      }));
    }
  }, []);

  const performMigration = useCallback(async () => {
    try {
      setMigrationState(prev => ({
        ...prev,
        isMigrating: true,
        migrationError: null,
      }));

      console.log('Starting automatic memory migration...');
      const result = await memoryMigrationService.migrateConversations();

      if (result.success) {
        console.log(`Migration completed successfully. Migrated ${result.migratedCount} conversations.`);
        
        // Clean up legacy data after successful migration
        memoryMigrationService.cleanupLegacyData();

        setMigrationState(prev => ({
          ...prev,
          isMigrating: false,
          migrationCompleted: true,
          needsMigration: false,
          migrationStats: {
            migratedCount: result.migratedCount,
            totalCount: result.migratedCount,
            errors: result.errors,
          },
        }));
      } else {
        throw new Error(`Migration failed with ${result.errors.length} errors: ${result.errors.join(', ')}`);
      }

    } catch (error) {
      console.error('Migration failed:', error);
      setMigrationState(prev => ({
        ...prev,
        isMigrating: false,
        migrationError: `Migration failed: ${error}`,
      }));
    }
  }, []);

  const retryMigration = useCallback(async () => {
    await performMigration();
  }, [performMigration]);

  const skipMigration = useCallback(() => {
    setMigrationState(prev => ({
      ...prev,
      needsMigration: false,
      migrationError: null,
    }));
  }, []);

  const getMigrationStats = useCallback(() => {
    return memoryMigrationService.getMigrationStats();
  }, []);

  return {
    ...migrationState,
    retryMigration,
    skipMigration,
    getMigrationStats,
    checkMigrationStatus,
  };
};
