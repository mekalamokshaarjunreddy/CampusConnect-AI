import React, { createContext, useContext, useEffect } from 'react';

export interface AppTheme {
  id: string;
  name: string;
  category: 'Dark';
  description: string;
  tag: string;
  primaryColor: string;
  accentColor: string;
  previewColors: {
    bg: string;
    card: string;
    primary: string;
    accent: string;
    text: string;
    border: string;
  };
}

export const UNIFIED_PREMIUM_THEME: AppTheme = {
  id: 'premium-dark',
  name: 'Obsidian Editorial Glass',
  category: 'Dark',
  description: 'Deep obsidian canvas with architectural grid, cobalt depth, and warm champagne-gold accents',
  tag: 'Editorial',
  primaryColor: '#2563EB',
  accentColor: '#F59E0B',
  previewColors: {
    bg: '#06080E',
    card: '#0C121E',
    primary: '#2563EB',
    accent: '#F59E0B',
    text: '#F8FAFC',
    border: 'rgba(255,255,255,0.09)'
  }
};

interface ThemeContextType {
  currentTheme: string;
  themeConfig: AppTheme;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    // Purge any legacy stored theme preferences completely
    try {
      localStorage.removeItem('cc_app_theme');
      localStorage.removeItem('cc_theme');
    } catch {
      // ignore
    }

    // Apply unified theme attributes
    document.documentElement.setAttribute('data-theme', 'premium-dark');
    document.documentElement.classList.add('dark-theme');
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        currentTheme: 'premium-dark',
        themeConfig: UNIFIED_PREMIUM_THEME,
        isDark: true
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
