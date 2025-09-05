/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import DrawerNavigator from './src/navigation/DrawerNavigator';
import { ThemeProvider } from './src/context/ThemeContext';
import { useMemoryMigration } from './src/hooks/useMemoryMigration';

const AppContent = () => {
  const {
    isChecking,
    isMigrating,
    migrationError,
    migrationStats
  } = useMemoryMigration();

  useEffect(() => {
    if (migrationStats && migrationStats.migratedCount > 0) {
      console.log(` Enhanced Memory System: Successfully migrated ${migrationStats.migratedCount} conversations with improved context awareness and smart suggestions.`);
    }

    if (migrationError) {
      console.warn('Memory Migration Warning:', migrationError);
    }
  }, [migrationStats, migrationError]);

  if (isChecking || isMigrating) {

  }

  return (
    <NavigationContainer>
      <DrawerNavigator />
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
