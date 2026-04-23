
import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: string;
  fontFamily: string;
}

const defaultTheme: ThemeConfig = {
  primaryColor: 'hsl(var(--primary))',
  secondaryColor: 'hsl(var(--secondary))',
  accentColor: 'hsl(var(--accent))',
  backgroundColor: 'hsl(var(--background))',
  textColor: 'hsl(var(--foreground))',
  borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-sans)',
};

const ThemeContext = createContext<ThemeConfig>(defaultTheme);

export const useStandardizedTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useStandardizedTheme must be used within StandardizedThemeProvider');
  }
  return context;
};

interface StandardizedThemeProviderProps {
  children: React.ReactNode;
  theme?: Partial<ThemeConfig>;
}

export const StandardizedThemeProvider: React.FC<StandardizedThemeProviderProps> = ({
  children,
  theme = {}
}) => {
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>({
    ...defaultTheme,
    ...theme
  });

  useEffect(() => {
    // Apply theme variables to CSS custom properties
    const root = document.documentElement;
    Object.entries(currentTheme).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key}`, value);
    });
  }, [currentTheme]);

  return (
    <ThemeContext.Provider value={currentTheme}>
      {children}
    </ThemeContext.Provider>
  );
};
