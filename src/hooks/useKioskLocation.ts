import { useState, useEffect } from 'react';

export interface KioskTerminal {
  id: string;
  locationId: string;
  terminalName: string;
  branding?: {
    logoUrl?: string;
    primaryColor?: string;
    welcomeMessage?: string;
  };
}

/**
 * Hook for managing kiosk location/workspace selection
 * Replaces hardcoded workspace ID with dynamic location selection
 */
export function useKioskLocation() {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [terminalConfig, setTerminalConfig] = useState<KioskTerminal | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored kiosk terminal configuration
    const storedTerminalId = localStorage.getItem('kiosk.terminal_id');
    const storedLocationId = localStorage.getItem('kiosk.workspace');
    const storedConfig = localStorage.getItem('kiosk.config');

    if (storedTerminalId && storedLocationId) {
      setSelectedLocation(storedLocationId);
      
      if (storedConfig) {
        try {
          setTerminalConfig(JSON.parse(storedConfig));
        } catch (err) {
          console.error('Failed to parse terminal config:', err);
        }
      }
    }

    setIsLoading(false);
  }, []);

  const selectLocation = (locationId: string, terminal?: KioskTerminal) => {
    setSelectedLocation(locationId);
    localStorage.setItem('kiosk.workspace', locationId);

    if (terminal) {
      setTerminalConfig(terminal);
      localStorage.setItem('kiosk.terminal_id', terminal.id);
      localStorage.setItem('kiosk.config', JSON.stringify(terminal));
    }
  };

  const clearLocation = () => {
    setSelectedLocation(null);
    setTerminalConfig(null);
    localStorage.removeItem('kiosk.workspace');
    localStorage.removeItem('kiosk.terminal_id');
    localStorage.removeItem('kiosk.config');
  };

  return {
    selectedLocation,
    terminalConfig,
    isLoading,
    selectLocation,
    clearLocation,
    hasLocation: !!selectedLocation
  };
}
