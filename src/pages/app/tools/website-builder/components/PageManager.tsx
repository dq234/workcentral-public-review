import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Plus, 
  Globe, 
  Edit, 
  Copy, 
  Trash2, 
  MoreHorizontal, 
  Eye, 
  EyeOff,
  BarChart3,
  Calendar,
  Share
} from 'lucide-react';
import { useWebsiteBuilder } from '../hooks/useWebsiteBuilder';
import { LandingPage } from '../hooks/useLandingPageDatabase';

interface PageManagerProps {
  onCreateNew: () => void;
  onLoadPage: (pageId: string) => void;
  onViewAnalytics: (pageId: string) => void;
}

const PageManager: React.FC<PageManagerProps> = ({ 
  onCreateNew, 
  onLoadPage, 
  onViewAnalytics 
}) => {
  const { 
    pages, 
    currentPageId, 
    publishWebsite, 
    duplicateWebsite, 
    deletePage 
  } = useWebsiteBuilder();
  
  const [newPageDialog, setNewPageDialog] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<string | null>(null);

  const handleCreateNew = () => {
    if (newPageName.trim()) {
      onCreateNew();
      setNewPageName('');
      setNewPageDialog(false);
    }
  };

  const handlePublishToggle = async (pageId: string) => {
    await publishWebsite();
  };

  const handleDuplicate = async (pageId: string) => {
    await duplicateWebsite(pageId);
  };

  const handleDelete = async (pageId: string) => {
    await deletePage(pageId);
    setDeleteDialog(null);
  };

  const getPageUrl = (page: LandingPage) => {
    if (page.custom_domain) {
      return `https://${page.custom_domain}`;
    }
    return `https://your-domain.com/${page.slug}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Landing Pages</h2>
          <p className="text-muted-foreground">Manage your landing pages and track performance</p>
        </div>
        
        <Dialog open={newPageDialog} onOpenChange={setNewPageDialog}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Create New Page
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Landing Page</DialogTitle>
              <DialogDescription>
                Start with a template and customize it to match your brand.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="page-name">Page Name</Label>
                <Input
                  id="page-name"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  placeholder="e.g., Product Launch, Newsletter Signup"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setNewPageDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateNew} disabled={!newPageName.trim()}>
                Create Page
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pages.map((page) => (
          <Card key={page.id} className={`transition-all hover:shadow-md ${
            page.id === currentPageId ? 'ring-2 ring-primary' : ''
          }`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg truncate">{page.name}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <span className="truncate">{page.slug}</span>
                    {page.id === currentPageId && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </CardDescription>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onLoadPage(page.id)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDuplicate(page.id)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onViewAnalytics(page.id)}>
                      <BarChart3 className="h-4 w-4 mr-2" />
                      Analytics
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setDeleteDialog(page.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {page.is_published ? (
                    <>
                      <Globe className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-medium text-green-600">Published</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-500">Draft</span>
                    </>
                  )}
                </div>
                
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {new Date(page.updated_at).toLocaleDateString()}
                </div>
              </div>

              {page.is_published && (
                <div className="p-2 bg-muted rounded-md">
                  <div className="flex items-center gap-2">
                    <Share className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground truncate">
                      {getPageUrl(page)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1"
                  onClick={() => onLoadPage(page.id)}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Edit
                </Button>
                
                <Button 
                  variant={page.is_published ? "secondary" : "default"}
                  size="sm" 
                  className="flex-1"
                  onClick={() => handlePublishToggle(page.id)}
                >
                  {page.is_published ? (
                    <>
                      <EyeOff className="h-3 w-3 mr-1" />
                      Unpublish
                    </>
                  ) : (
                    <>
                      <Globe className="h-3 w-3 mr-1" />
                      Publish
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {pages.length === 0 && (
          <Card className="col-span-full">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Globe className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Landing Pages Yet</h3>
              <p className="text-muted-foreground mb-6 text-center max-w-md">
                Create your first high-converting landing page to start capturing leads and growing your business.
              </p>
              <Button onClick={() => setNewPageDialog(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Your First Page
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Landing Page</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this landing page? This action cannot be undone.
              All analytics data and leads will be preserved.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(null)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => deleteDialog && handleDelete(deleteDialog)}
            >
              Delete Page
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PageManager;