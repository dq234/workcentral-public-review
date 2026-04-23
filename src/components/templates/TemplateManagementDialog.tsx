import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  useUpdateTemplate, 
  useDeleteTemplate, 
  type DocumentTemplate 
} from '@/hooks/useTemplates';
import { 
  Edit, Trash2, Eye, Download, Copy, Star, 
  Calendar, User, TrendingUp 
} from 'lucide-react';
import { format } from 'date-fns';

interface TemplateManagementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  template: DocumentTemplate | null;
}

export const TemplateManagementDialog: React.FC<TemplateManagementDialogProps> = ({
  isOpen,
  onClose,
  template
}) => {
  const [activeTab, setActiveTab] = useState('details');
  
  const updateTemplate = useUpdateTemplate();
  const deleteTemplate = useDeleteTemplate();

  if (!template) return null;

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await deleteTemplate.mutateAsync(template.id);
        onClose();
      } catch (error) {
        console.error('Failed to delete template:', error);
      }
    }
  };

  const handleEdit = () => {
    console.log('Edit template:', template.title);
  };

  // Mock analytics data
  const processedAnalytics = {
    totalViews: Math.floor(Math.random() * 100) + 20,
    totalDownloads: Math.floor(Math.random() * 50) + 10,
    totalDuplicates: Math.floor(Math.random() * 20) + 5,
    uniqueUsers: Math.floor(Math.random() * 30) + 10
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{template.title}</DialogTitle>
              <DialogDescription className="mt-1">
                Manage and view analytics for your template
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleEdit}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button variant="outline" size="sm" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Template Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Name</label>
                    <p className="font-medium">{template.title}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-sm">{template.description || 'No description available'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Category</label>
                    <Badge variant="secondary">{template.category}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Created</label>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(template.created_at || ''), 'MMM d, yyyy')}
                      </div>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Modified</label>
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        {format(new Date(template.updated_at || template.created_at || ''), 'MMM d, yyyy')}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Created By</label>
                    <div className="flex items-center gap-2 text-sm">
                      <User className="h-4 w-4" />
                      {template.created_by_name || 'Unknown User'}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 border rounded-lg">
                      <Eye className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                      <div className="text-2xl font-bold">{processedAnalytics.totalViews}</div>
                      <div className="text-xs text-muted-foreground">Views</div>
                    </div>
                    
                    <div className="text-center p-3 border rounded-lg">
                      <Download className="h-6 w-6 mx-auto mb-2 text-green-500" />
                      <div className="text-2xl font-bold">{processedAnalytics.totalDownloads}</div>
                      <div className="text-xs text-muted-foreground">Downloads</div>
                    </div>
                    
                    <div className="text-center p-3 border rounded-lg">
                      <Copy className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                      <div className="text-2xl font-bold">{processedAnalytics.totalDuplicates}</div>
                      <div className="text-xs text-muted-foreground">Duplicates</div>
                    </div>
                    
                    <div className="text-center p-3 border rounded-lg">
                      <Star className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                      <div className="text-2xl font-bold">{processedAnalytics.uniqueUsers}</div>
                      <div className="text-xs text-muted-foreground">Users</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Analytics
                </CardTitle>
                <CardDescription>
                  Detailed usage statistics for this template
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Template Analytics</h3>
                  <p className="text-muted-foreground">
                    We're building comprehensive analytics powered by your real data. Insights will appear here automatically as they become available.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  Recent actions performed on this template
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Recent Activity</h3>
                  <p className="text-muted-foreground">
                    Activity history will appear here as users interact with this template
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};