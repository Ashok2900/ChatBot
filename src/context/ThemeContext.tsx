import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LIGHT_THEME, DARK_THEME, ThemeColors } from '../constants/themes';
import { storageService } from '../services/storage/storageService';

interface ThemeContextType {
  isDarkMode: boolean;
  colors: ThemeColors;
  toggleDarkMode: () => void;
  setDarkMode: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = storageService.getTheme();
    setIsDarkMode(savedTheme);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    storageService.setTheme(newMode);
  };

  const setDarkMode = (enabled: boolean) => {
    setIsDarkMode(enabled);
    storageService.setTheme(enabled);
  };

  const colors = isDarkMode ? DARK_THEME : LIGHT_THEME;

  const value: ThemeContextType = {
    isDarkMode,
    colors,
    toggleDarkMode,
    setDarkMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export { LIGHT_THEME, DARK_THEME };
export type { ThemeColors };
