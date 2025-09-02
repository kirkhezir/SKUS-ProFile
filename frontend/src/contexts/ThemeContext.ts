import { createContext } from 'react';
import { theme, semanticColors, type ThemeMode } from '../styles/tokens';

/**
 * Theme Context Interface
 */
export interface ThemeContextType {
  theme: typeof theme;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode | 'system') => void;
  colors: typeof semanticColors.light | typeof semanticColors.dark;
}

/**
 * Theme Context
 */
export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);
