import React, { createContext, useContext, ReactNode } from 'react';
import { useNavigation, UseNavigationReturn } from '../hooks/useNavigation';

type NavigationContextType = UseNavigationReturn;

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined
);

export interface NavigationProviderProps {
  children: ReactNode;
}

/**
 * Navigation Provider Component
 * Provides navigation state and actions throughout the app
 */
export const NavigationProvider: React.FC<NavigationProviderProps> = ({
  children,
}) => {
  const navigation = useNavigation();

  return (
    <NavigationContext.Provider value={navigation}>
      {children}
    </NavigationContext.Provider>
  );
};

/**
 * Hook to access navigation context
 * Throws error if used outside NavigationProvider
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useNavigationContext = (): NavigationContextType => {
  const context = useContext(NavigationContext);

  if (context === undefined) {
    throw new Error(
      'useNavigationContext must be used within a NavigationProvider'
    );
  }

  return context;
};
