import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface AccessibilityPreferences {
  high_contrast: boolean;
  large_text: boolean;
  reduced_motion: boolean;
  screen_reader_enabled: boolean;
  keyboard_navigation: boolean;
  custom_settings: Record<string, any>;
}

const defaultPreferences: AccessibilityPreferences = {
  high_contrast: false,
  large_text: false,
  reduced_motion: false,
  screen_reader_enabled: false,
  keyboard_navigation: false,
  custom_settings: {}
};

export const useAccessibility = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(true);

  // Load preferences from localStorage until database is ready
  const loadPreferences = useCallback(async () => {
    if (!user) return;

    try {
      const stored = localStorage.getItem(`accessibility_preferences_${user.id}`);
      if (stored) {
        const parsedPreferences = JSON.parse(stored);
        setPreferences(parsedPreferences);
      }
    } catch (error) {
      console.error('Failed to load accessibility preferences:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Save preferences to localStorage until database is ready
  const savePreferences = useCallback(async (newPreferences: Partial<AccessibilityPreferences>) => {
    if (!user) return;

    const updatedPreferences = { ...preferences, ...newPreferences };
    setPreferences(updatedPreferences);

    try {
      localStorage.setItem(`accessibility_preferences_${user.id}`, JSON.stringify(updatedPreferences));
    } catch (error) {
      console.error('Failed to save accessibility preferences:', error);
      setPreferences(preferences);
    }
  }, [user, preferences]);

  // Apply CSS classes based on preferences
  useEffect(() => {
    const root = document.documentElement;
    
    if (preferences.high_contrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (preferences.large_text) {
      root.classList.add('large-text');
    } else {
      root.classList.remove('large-text');
    }

    if (preferences.reduced_motion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    // Apply custom CSS properties
    Object.entries(preferences.custom_settings).forEach(([key, value]) => {
      root.style.setProperty(`--accessibility-${key}`, String(value));
    });
  }, [preferences]);

  // Auto-detect system preferences
  const detectSystemPreferences = useCallback(() => {
    if (typeof window === 'undefined') return;

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;

    const detectedPreferences: Partial<AccessibilityPreferences> = {};

    if (prefersReducedMotion) {
      detectedPreferences.reduced_motion = true;
    }

    if (prefersHighContrast) {
      detectedPreferences.high_contrast = true;
    }

    if (Object.keys(detectedPreferences).length > 0) {
      savePreferences(detectedPreferences);
    }
  }, [savePreferences]);

  // Keyboard navigation helpers
  const enhanceKeyboardNavigation = useCallback(() => {
    if (!preferences.keyboard_navigation) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Skip to main content on 'Alt + S'
      if (event.altKey && event.key === 's') {
        event.preventDefault();
        const main = document.querySelector('main');
        if (main) {
          main.focus();
        }
      }

      // Navigate to search on 'Alt + /'
      if (event.altKey && event.key === '/') {
        event.preventDefault();
        const search = document.querySelector('[role="search"] input');
        if (search) {
          (search as HTMLElement).focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [preferences.keyboard_navigation]);

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  useEffect(() => {
    detectSystemPreferences();
  }, [detectSystemPreferences]);

  useEffect(() => {
    return enhanceKeyboardNavigation();
  }, [enhanceKeyboardNavigation]);

  return {
    preferences,
    loading,
    savePreferences,
    detectSystemPreferences
  };
};