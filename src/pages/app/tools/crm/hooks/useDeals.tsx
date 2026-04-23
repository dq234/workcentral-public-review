
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { fetchDeals, getDealStats, addDeal, updateDeal, deleteDeal } from "../api/dealsApi";
import type { DealData, DealStatsData } from "../api/dealsApi";

export function useDeals(contactId?: string) {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();
  const [sortField, setSortField] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { 
    data: deals = [], 
    isLoading: dealsLoading, 
    error 
  } = useQuery({
    queryKey: ['deals', activeWorkspaceId, contactId, sortField, sortOrder],
    queryFn: async () => {
      if (!user) return [];
      return fetchDeals(user.id, activeWorkspaceId, contactId);
    },
    enabled: !!user
  });

  const { 
    data: dealStats = { 
      total: 0, 
      won: 0, 
      lost: 0, 
      pipeline: 0, 
      totalValue: 0, 
      totalDeals: 0, 
      dealsByStage: {} 
    }, 
    isLoading: statsLoading
  } = useQuery({
    queryKey: ['dealStats', activeWorkspaceId, contactId],
    queryFn: async () => {
      if (!user) return { 
        total: 0, 
        won: 0, 
        lost: 0, 
        pipeline: 0, 
        totalValue: 0, 
        totalDeals: 0, 
        dealsByStage: {} 
      };
      return getDealStats(user.id, activeWorkspaceId);
    },
    enabled: !!user
  });

  const addDealMutation = useMutation({
    mutationFn: (dealData: Partial<DealData>) => {
      if (!user) throw new Error("User not authenticated");
      return addDeal(user.id, activeWorkspaceId, dealData as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      queryClient.invalidateQueries({ queryKey: ['dealStats'] });
    }
  });

  const updateDealMutation = useMutation({
    mutationFn: (dealData: DealData) => {
      return updateDeal(dealData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      queryClient.invalidateQueries({ queryKey: ['dealStats'] });
    }
  });

  const deleteDealMutation = useMutation({
    mutationFn: (dealId: string) => {
      return deleteDeal(dealId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      queryClient.invalidateQueries({ queryKey: ['dealStats'] });
    }
  });

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  return {
    deals,
    isLoading: dealsLoading || statsLoading,
    error,
    sortField,
    sortOrder,
    handleSort,
    dealStats,
    addDealMutation,
    updateDealMutation,
    deleteDealMutation
  };
}
