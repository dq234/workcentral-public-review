import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useDashboardBuilder } from '@/hooks/analytics/useDashboardBuilder';
import { DashboardBuilder } from './DashboardBuilder';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Layout,
  Plus,
  Eye,
  Edit3,
  Copy,
  Download,
  Share2,
  Trash2,
  MoreHorizontal,
  Calendar,
  Users,
  TrendingUp,
  FileJson,
  FileImage,
  FileText,
  Upload
} from 'lucide-react';

interface DashboardManagerProps {
  workspaceId?: string;
}

export const DashboardManager: React.FC<DashboardManagerProps> = ({ workspaceId }) => {
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingDashboard, setEditingDashboard] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  
  const { toast } = useToast();
  const {
    dashboards,
    isLoading,
    saveDashboard,
    updateDashboard,
    deleteDashboard,
    duplicateDashboard,
    exportDashboard,
    importDashboard,
    shareDashboard,
    getDashboardAnalytics,
    isSaving,
    isUpdating,
    isDeleting,
    isDuplicating,
  } = useDashboardBuilder(workspaceId);

  // Get all unique tags
  const allTags = Array.from(new Set(dashboards.flatMap(d => d.tags || [])));

  // Filter dashboards based on search and tags
  const filteredDashboards = dashboards.filter(dashboard => {
    const matchesSearch = dashboard.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dashboard.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || dashboard.tags?.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  const handleCreateNew = () => {
    setEditingDashboard(null);
    setShowBuilder(true);
  };

  const handleEdit = (dashboardId: string) => {
    setEditingDashboard(dashboardId);
    setShowBuilder(true);
  };

  const handleSave = async (widgets: any[]) => {
    try {
      if (editingDashboard) {
        await updateDashboard({
          id: editingDashboard,
          updates: { widgets, updatedAt: new Date().toISOString() }
        });
        toast({
          title: "Dashboard Updated",
          description: "Your dashboard has been updated successfully.",
        });
      } else {
        await saveDashboard({
          name: 'New Dashboard',
          widgets,
          layout: 'grid',
          isPublic: false,
          workspaceId: workspaceId!,
          createdBy: 'current-user-id',
        });
        toast({
          title: "Dashboard Created",
          description: "Your new dashboard has been created successfully.",
        });
      }
      setShowBuilder(false);
      setEditingDashboard(null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save dashboard. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDuplicate = async (dashboardId: string) => {
    try {
      await duplicateDashboard(dashboardId);
      toast({
        title: "Dashboard Duplicated",
        description: "Dashboard has been duplicated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to duplicate dashboard.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (dashboardId: string) => {
    if (confirm('Are you sure you want to delete this dashboard?')) {
      try {
        await deleteDashboard(dashboardId);
        toast({
          title: "Dashboard Deleted",
          description: "Dashboard has been deleted successfully.",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to delete dashboard.",
          variant: "destructive",
        });
      }
    }
  };

  const handleExport = async (dashboardId: string, format: 'json' | 'png' | 'pdf') => {
    try {
      await exportDashboard(dashboardId, format);
      toast({
        title: "Export Started",
        description: `Dashboard export in ${format.toUpperCase()} format has started.`,
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export dashboard.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async (dashboardId: string) => {
    try {
      const shareUrl = await shareDashboard(dashboardId, true);
      if (shareUrl) {
        navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Dashboard Shared",
          description: "Share link has been copied to clipboard.",
        });
      }
    } catch (error) {
      toast({
        title: "Sharing Failed",
        description: "Failed to share dashboard.",
        variant: "destructive",
      });
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importDashboard(file)
        .then(() => {
          toast({
            title: "Dashboard Imported",
            description: "Dashboard has been imported successfully.",
          });
        })
        .catch(() => {
          toast({
            title: "Import Failed",
            description: "Failed to import dashboard. Please check the file format.",
            variant: "destructive",
          });
        });
    }
  };

  if (showBuilder) {
    const editingData = editingDashboard ? dashboards.find(d => d.id === editingDashboard) : undefined;
    return (
      <DashboardBuilder
        initialWidgets={editingData?.widgets || []}
        onSave={handleSave}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Manager</h1>
          <p className="text-muted-foreground">Create and manage custom analytics dashboards</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              id="import-dashboard"
            />
            <Button
              variant="outline"
              onClick={() => document.getElementById('import-dashboard')?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </div>
          <Button onClick={handleCreateNew}>
            <Plus className="h-4 w-4 mr-2" />
            Create Dashboard
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <Input
          placeholder="Search dashboards..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex gap-2">
          <Button
            variant={selectedTag === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedTag(null)}
          >
            All
          </Button>
          {allTags.map(tag => (
            <Button
              key={tag}
              variant={selectedTag === tag ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </Button>
          ))}
        </div>
      </div>

      {/* Dashboard Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-32 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDashboards.map((dashboard) => {
            const analytics = getDashboardAnalytics(dashboard.id);
            
            return (
              <Card key={dashboard.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{dashboard.name}</CardTitle>
                      {dashboard.description && (
                        <CardDescription className="mt-1">
                          {dashboard.description}
                        </CardDescription>
                      )}
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(dashboard.id)}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDuplicate(dashboard.id)}>
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleShare(dashboard.id)}>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleExport(dashboard.id, 'json')}>
                          <FileJson className="h-4 w-4 mr-2" />
                          Export JSON
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport(dashboard.id, 'png')}>
                          <FileImage className="h-4 w-4 mr-2" />
                          Export PNG
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport(dashboard.id, 'pdf')}>
                          <FileText className="h-4 w-4 mr-2" />
                          Export PDF
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDelete(dashboard.id)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-2">
                    {dashboard.tags?.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {dashboard.isPublic && (
                      <Badge variant="outline" className="text-xs">
                        <Share2 className="h-3 w-3 mr-1" />
                        Public
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Thumbnail/Preview */}
                    <div className="h-32 bg-muted rounded-lg flex items-center justify-center">
                      <Layout className="h-8 w-8 text-muted-foreground" />
                    </div>
                    
                    {/* Analytics */}
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div className="text-center">
                        <div className="font-semibold">{analytics.views}</div>
                        <div className="text-muted-foreground text-xs">Views</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold">{dashboard.widgets.length}</div>
                        <div className="text-muted-foreground text-xs">Widgets</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold">{analytics.uniqueViewers}</div>
                        <div className="text-muted-foreground text-xs">Viewers</div>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(dashboard.id)}
                        className="flex-1"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(dashboard.id)}
                        className="flex-1"
                      >
                        <Edit3 className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {filteredDashboards.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <Layout className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No dashboards found</h3>
          <p className="text-muted-foreground mb-4">
            {searchQuery || selectedTag
              ? "No dashboards match your current filters."
              : "Get started by creating your first custom dashboard."
            }
          </p>
          {!searchQuery && !selectedTag && (
            <Button onClick={handleCreateNew}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Dashboard
            </Button>
          )}
        </div>
      )}
    </div>
  );
};