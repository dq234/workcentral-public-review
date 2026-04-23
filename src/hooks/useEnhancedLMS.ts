import { useState, useEffect } from 'react';
import { enhancedLMSService, Workshop, LibraryItem, SalesTransaction } from '@/services/enhancedLMSService';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export const useEnhancedLMS = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [salesTransactions, setSalesTransactions] = useState<SalesTransaction[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkshops = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedLMSService.getWorkshops(activeWorkspaceId);
      setWorkshops(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch workshops');
    }
  };

  const fetchLibraryItems = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedLMSService.getLibraryItems(activeWorkspaceId);
      setLibraryItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch library items');
    }
  };

  const fetchSalesTransactions = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedLMSService.getSalesTransactions(activeWorkspaceId);
      setSalesTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sales transactions');
    }
  };

  const fetchAnalytics = async () => {
    if (!activeWorkspaceId) return;
    try {
      const data = await enhancedLMSService.getLearningAnalytics(activeWorkspaceId);
      setAnalytics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    }
  };

  const fetchAllData = async () => {
    if (!activeWorkspaceId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchWorkshops(),
        fetchLibraryItems(),
        fetchSalesTransactions(),
        fetchAnalytics()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeWorkspaceId) {
      fetchAllData();
    }
  }, [activeWorkspaceId]);

  // Workshop actions
  const createWorkshop = async (workshop: Omit<Workshop, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newWorkshop = await enhancedLMSService.createWorkshop({
        ...workshop,
        workspace_id: activeWorkspaceId!
      });
      setWorkshops(prev => [newWorkshop, ...prev]);
      return newWorkshop;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create workshop');
      throw err;
    }
  };

  const updateWorkshop = async (id: string, updates: Partial<Workshop>) => {
    try {
      const updatedWorkshop = await enhancedLMSService.updateWorkshop(id, updates);
      setWorkshops(prev => prev.map(w => w.id === id ? updatedWorkshop : w));
      return updatedWorkshop;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update workshop');
      throw err;
    }
  };

  const deleteWorkshop = async (id: string) => {
    try {
      await enhancedLMSService.deleteWorkshop(id);
      setWorkshops(prev => prev.filter(w => w.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete workshop');
      throw err;
    }
  };

  // Library actions
  const uploadLibraryItem = async (item: Omit<LibraryItem, 'id' | 'created_at' | 'updated_at' | 'download_count'>) => {
    try {
      const newItem = await enhancedLMSService.uploadLibraryItem({
        ...item,
        workspace_id: activeWorkspaceId!
      });
      setLibraryItems(prev => [newItem, ...prev]);
      return newItem;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload library item');
      throw err;
    }
  };

  const deleteLibraryItem = async (id: string) => {
    try {
      await enhancedLMSService.deleteLibraryItem(id);
      setLibraryItems(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete library item');
      throw err;
    }
  };

  // Sales actions
  const createSalesTransaction = async (transaction: Omit<SalesTransaction, 'id' | 'created_at'>) => {
    try {
      const newTransaction = await enhancedLMSService.createSalesTransaction({
        ...transaction,
        workspace_id: activeWorkspaceId!
      });
      setSalesTransactions(prev => [newTransaction, ...prev]);
      return newTransaction;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create sales transaction');
      throw err;
    }
  };

  const updateTransactionStatus = async (id: string, status: string) => {
    try {
      await enhancedLMSService.updateTransactionStatus(
        id, 
        status, 
        status === 'completed' ? new Date().toISOString() : undefined
      );
      setSalesTransactions(prev => 
        prev.map(t => t.id === id ? { ...t, status } : t)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update transaction status');
      throw err;
    }
  };

  return {
    // Data
    workshops,
    libraryItems,
    salesTransactions,
    analytics,
    loading,
    error,

    // Actions
    createWorkshop,
    updateWorkshop,
    deleteWorkshop,
    uploadLibraryItem,
    deleteLibraryItem,
    createSalesTransaction,
    updateTransactionStatus,

    // Utilities
    refetch: fetchAllData,
    refreshWorkshops: fetchWorkshops,
    refreshLibrary: fetchLibraryItems,
    refreshSales: fetchSalesTransactions,
    refreshAnalytics: fetchAnalytics
  };
};