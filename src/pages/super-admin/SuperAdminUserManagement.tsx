/**
 * SuperAdminUserManagement — requires 'super_admin' role.
 * Route-level protection via AuthGuard requiredRole="super_admin" in protected-routes.tsx.
 */
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Search, Eye } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SimpleRoleManager from '@/components/role-management/SimpleRoleManager';
import { useImpersonation } from '@/hooks/useImpersonation';
import { ImpersonationBanner } from '@/components/super-admin/ImpersonationBanner';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface LiveUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  role: string;
  is_active: boolean;
}

const SuperAdminUserManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [impersonateDialogOpen, setImpersonateDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [impersonateReason, setImpersonateReason] = useState('');

  const impersonation = useImpersonation();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['super-admin-users'],
    queryFn: async (): Promise<LiveUser[]> => {
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, email, first_name, last_name, created_at')
        .order('created_at', { ascending: false });

      if (profileError) throw profileError;

      const { data: roles, error: roleError } = await supabase
        .from('user_roles')
        .select('user_id, role, is_active')
        .eq('is_active', true);

      if (roleError) throw roleError;

      const rolePriority: Record<string, number> = {
        super_admin: 100, admin: 80, manager: 60, staff: 40, member: 20, trial: 10,
      };
      const roleMap = new Map<string, { role: string; is_active: boolean }>();
      (roles || []).forEach(r => {
        const existing = roleMap.get(r.user_id);
        if (!existing || (rolePriority[r.role] || 0) > (rolePriority[existing.role] || 0)) {
          roleMap.set(r.user_id, { role: r.role, is_active: r.is_active });
        }
      });

      return (profiles || []).map(p => ({
        id: p.id,
        email: p.email || 'No email',
        first_name: p.first_name || '',
        last_name: p.last_name || '',
        created_at: p.created_at || new Date().toISOString(),
        role: roleMap.get(p.id)?.role || 'trial',
        is_active: roleMap.get(p.id)?.is_active ?? true,
      }));
    },
    staleTime: 30_000,
  });

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${u.first_name} ${u.last_name}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (isActive: boolean) =>
    isActive
      ? <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Active</Badge>
      : <Badge variant="secondary">Inactive</Badge>;

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      manager: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      member: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      trial: 'bg-muted text-muted-foreground',
    };
    return <Badge className={colors[role] || colors.trial}>{role.replace('_', ' ')}</Badge>;
  };

  const handleStartImpersonation = async () => {
    if (!selectedUserId || !impersonateReason.trim()) return;
    const success = await impersonation.startImpersonation(selectedUserId, impersonateReason);
    if (success) {
      setImpersonateDialogOpen(false);
      setImpersonateReason('');
      setSelectedUserId(null);
    }
  };

  return (
    <>
      <Helmet>
        <title>User Management | Super Admin | WorkCentral</title>
      </Helmet>

      {impersonation.isImpersonating && (
        <ImpersonationBanner
          targetEmail={impersonation.targetUserEmail}
          targetRole={impersonation.targetUserRole}
          startedAt={impersonation.startedAt}
          onEnd={impersonation.endImpersonation}
        />
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">User Management</h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Loading...' : `${users.length} users across the platform`}
            </p>
          </div>
        </div>

        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="users">User Directory</TabsTrigger>
            <TabsTrigger value="roles">Role Management</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Search Users</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or email..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>All Users ({filteredUsers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <LoadingSpinner />
                    <span className="ml-2 text-muted-foreground">Loading users...</span>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-xs font-medium">
                                {(u.first_name?.[0] || '') + (u.last_name?.[0] || '')}
                              </div>
                              <div>
                                <div className="font-medium">{u.first_name} {u.last_name}</div>
                                <div className="text-sm text-muted-foreground">{u.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{getRoleBadge(u.role)}</TableCell>
                          <TableCell>{getStatusBadge(u.is_active)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(u.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedUserId(u.id);
                                setImpersonateDialogOpen(true);
                              }}
                              title="Impersonate user"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredUsers.length === 0 && !isLoading && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                            No users found
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roles" className="space-y-6">
            <SimpleRoleManager />
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={impersonateDialogOpen} onOpenChange={setImpersonateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Impersonate User
            </DialogTitle>
            <DialogDescription>
              This action is logged and audited. You will view the platform as this user.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Target User</Label>
              <p className="text-sm text-muted-foreground">
                {users.find(u => u.id === selectedUserId)?.email || selectedUserId}
              </p>
            </div>
            <div>
              <Label htmlFor="reason">Reason (required)</Label>
              <Textarea
                id="reason"
                placeholder="e.g., Investigating support ticket #1234..."
                value={impersonateReason}
                onChange={(e) => setImpersonateReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setImpersonateDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleStartImpersonation}
                disabled={!impersonateReason.trim()}
              >
                <Eye className="h-4 w-4 mr-2" />
                Start Impersonation
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SuperAdminUserManagement;
