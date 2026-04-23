import React, { createContext, useContext, useEffect, useState } from 'react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';

interface TenantContextType {
  tenantId: string | null;
  tenantName: string | null;
  isLoading: boolean;
  error: string | null;
  refreshTenant: () => void;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export const useTenant = () => {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
};

interface TenantProviderProps {
  children: React.ReactNode;
}

export const TenantProvider: React.FC<TenantProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const { activeWorkspace, isLoading: workspaceLoading } = useWorkspace();
  const [error, setError] = useState<string | null>(null);

  const refreshTenant = () => {
    setError(null);
    // This will trigger workspace reload
  };

  useEffect(() => {
    if (user && !workspaceLoading && !activeWorkspace) {
      setError('No active workspace found. Please contact your administrator.');
    } else {
      setError(null);
    }
  }, [user, activeWorkspace, workspaceLoading]);

  const value: TenantContextType = {
    tenantId: activeWorkspace?.id || null,
    tenantName: activeWorkspace?.name || null,
    isLoading: workspaceLoading,
    error,
    refreshTenant,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
};