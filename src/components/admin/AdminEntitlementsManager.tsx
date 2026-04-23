/**
 * AdminEntitlementsManager — Admin surface for viewing/managing
 * entitlements across the workspace.
 */

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Key } from 'lucide-react';

export const AdminEntitlementsManager: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: entitlements = [], isLoading } = useQuery({
    queryKey: ['admin-entitlements', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      const { data, error } = await supabase
        .from('v_unified_service_entitlements' as any)
        .select('*')
        .limit(200);
      if (error) throw error;
      return (data || []) as unknown as any[];
    },
    enabled: !!activeWorkspace?.id,
  });

  const filtered = entitlements.filter((e: any) =>
    !searchTerm ||
    e.service_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.user_id?.includes(searchTerm)
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Entitlements Manager
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by service type or user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading entitlements...</p>
        ) : filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No entitlements found</p>
        ) : (
          <div className="space-y-2">
            {filtered.map((ent: any, idx: number) => (
              <div key={ent.id || idx} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <span className="text-sm font-medium capitalize">
                    {ent.service_type?.replace(/_/g, ' ') || 'Unknown'}
                  </span>
                  <p className="text-xs text-muted-foreground font-mono">
                    {ent.user_id?.slice(0, 8)}...
                  </p>
                </div>
                <Badge variant={ent.status === 'active' ? 'default' : 'secondary'}>
                  {ent.status || 'unknown'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminEntitlementsManager;
