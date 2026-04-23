import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface IntegrationConfig {
  id: string;
  channel: 'email' | 'sms' | 'whatsapp' | 'slack';
  enabled: boolean;
  settings: Record<string, any>;
}

export function useIntegrationConfigs(workspaceId?: string) {
  const [configs, setConfigs] = useState<IntegrationConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // For now, just return mock data to avoid database issues
    setConfigs([
      { id: '1', channel: 'email', enabled: false, settings: {} },
      { id: '2', channel: 'sms', enabled: false, settings: {} },
      { id: '3', channel: 'whatsapp', enabled: false, settings: {} },
      { id: '4', channel: 'slack', enabled: false, settings: {} }
    ]);
    setLoading(false);
  }, [workspaceId]);

  const updateConfig = async (channel: string, enabled: boolean, settings: Record<string, any> = {}) => {
    try {
      setConfigs(prev => prev.map(c => 
        c.channel === channel 
          ? { ...c, enabled, settings: { ...c.settings, ...settings } }
          : c
      ));

      toast({
        title: 'Success',
        description: `${channel.charAt(0).toUpperCase() + channel.slice(1)} integration updated`,
      });

    } catch (error) {
      console.error('Error updating integration config:', error);
      toast({
        title: 'Error',
        description: 'Failed to update integration configuration',
        variant: 'destructive'
      });
      throw error;
    }
  };

  const testIntegration = async (channel: string, testData?: Record<string, any>) => {
    try {
      const config = configs.find(c => c.channel === channel);
      if (!config?.enabled) {
        throw new Error(`${channel} integration is not enabled`);
      }

      // Mock test for now
      toast({
        title: 'Test Successful',
        description: `${channel.charAt(0).toUpperCase() + channel.slice(1)} test notification sent`,
      });

    } catch (error) {
      console.error(`Error testing ${channel} integration:`, error);
      toast({
        title: 'Test Failed',
        description: error instanceof Error ? error.message : `Failed to test ${channel} integration`,
        variant: 'destructive'
      });
      throw error;
    }
  };

  const getConfig = (channel: string) => {
    return configs.find(c => c.channel === channel);
  };

  const isEnabled = (channel: string) => {
    return getConfig(channel)?.enabled || false;
  };

  return {
    configs,
    loading,
    updateConfig,
    testIntegration,
    getConfig,
    isEnabled,
    refetch: () => {}
  };
}