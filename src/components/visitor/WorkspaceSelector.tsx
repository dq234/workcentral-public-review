import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Workspace {
  id: string;
  name: string;
  workspace_type?: string;
}

interface WorkspaceSelectorProps {
  onWorkspaceSelect: (workspaceId: string) => void;
}

export const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({ onWorkspaceSelect }) => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      setIsLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('workspaces')
        .select('id, name, workspace_type');

      if (fetchError) throw fetchError;

      if (data) {
        const workspaceData: Workspace[] = data
          .filter((w: any) => w.is_active !== false)
          .map((w: any) => ({
            id: w.id as string,
            name: w.name as string,
            workspace_type: w.workspace_type as string | undefined
          }))
          .sort((a, b) => a.name.localeCompare(b.name));

        setWorkspaces(workspaceData);
      }
    } catch (err: any) {
      console.error('Failed to fetch workspaces:', err);
      setError(err.message || 'Failed to load workspaces');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectWorkspace = (workspaceId: string) => {
    // Store in localStorage for persistence
    localStorage.setItem('kiosk.workspace', workspaceId);
    onWorkspaceSelect(workspaceId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 mx-auto text-primary animate-spin" />
              <p className="text-muted-foreground">Loading workspaces...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl"
      >
        <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8" />
              <div>
                <CardTitle className="text-2xl">Select Your Workspace</CardTitle>
                <p className="text-blue-100 text-sm mt-1">
                  Choose the workspace for this kiosk terminal
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {workspaces.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Workspaces Available</h3>
                <p className="text-muted-foreground mb-4">
                  No active workspaces found. Please contact your administrator.
                </p>
                <Button onClick={fetchWorkspaces} variant="outline">
                  Retry
                </Button>
              </div>
            ) : (
              <div className="grid gap-3">
                {workspaces.map((workspace, index) => (
                  <motion.div
                    key={workspace.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Button
                      variant="outline"
                      className="w-full h-auto p-6 hover:bg-blue-50 hover:border-blue-300 transition-all"
                      onClick={() => handleSelectWorkspace(workspace.id)}
                    >
                      <div className="flex items-center gap-4 w-full">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 text-left">
                          <h4 className="font-semibold text-lg">{workspace.name}</h4>
                          {workspace.workspace_type && (
                            <p className="text-sm text-muted-foreground capitalize">
                              {workspace.workspace_type.replace('_', ' ')}
                            </p>
                          )}
                        </div>
                      </div>
                    </Button>
                  </motion.div>
                ))}
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> This selection will be remembered for this kiosk terminal. 
                You can change it later by accessing the settings.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
