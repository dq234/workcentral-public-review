import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { 
  Download, Edit, Copy, Share2, Star, Clock, 
  User, Tag, BarChart3, GitBranch, Eye 
} from 'lucide-react';
import { toast } from "sonner";

interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  created: string;
  modified: string;
  author: string;
  tags: string[];
  isStarred: boolean;
  downloads: number;
  version: string;
  canvas?: any;
}

interface TemplatePreviewProps {
  template: Template;
  isOpen: boolean;
  onClose: () => void;
  onVersionControl: () => void;
}

export const TemplatePreview: React.FC<TemplatePreviewProps> = ({
  template,
  isOpen,
  onClose,
  onVersionControl
}) => {
  const handleDownload = () => {
    toast.success(`Downloading ${template.name}...`);
  };

  const handleEdit = () => {
    toast.info(`Opening ${template.name} in editor...`);
  };

  const handleDuplicate = () => {
    toast.success(`${template.name} duplicated successfully!`);
  };

  const handleShare = () => {
    toast.info("Sharing link copied to clipboard!");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{template.name}</DialogTitle>
              <DialogDescription className="mt-1">
                {template.description}
              </DialogDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">v{template.version}</Badge>
              <Badge>{template.category}</Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden">
          {/* Preview Area */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardContent className="p-4">
                <div className="relative border rounded-lg overflow-hidden bg-white min-h-[500px]">
                  <img 
                    src={template.preview} 
                    alt={`Preview of ${template.name}`}
                    className="w-full h-auto max-h-[600px] object-contain"
                  />
                  <div className="absolute top-2 right-2">
                    <Button size="sm" variant="secondary">
                      <Eye className="h-4 w-4 mr-1" />
                      Full Size
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Template Details & Actions */}
          <div className="space-y-4 overflow-y-auto max-h-[60vh]">
            {/* Actions */}
            <Card>
              <CardContent className="p-4 space-y-3">
                <Button className="w-full" onClick={handleDownload}>
                  <Download className="h-4 w-4 mr-2" />
                  Use Template
                </Button>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={handleEdit}>
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleDuplicate}>
                    <Copy className="h-3 w-3 mr-1" />
                    Duplicate
                  </Button>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="h-3 w-3 mr-1" />
                    Share
                  </Button>
                  <Button variant="outline" size="sm" onClick={onVersionControl}>
                    <GitBranch className="h-3 w-3 mr-1" />
                    Versions
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Template Information */}
            <Card>
              <CardContent className="p-4 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Created by {template.author}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Modified {formatDate(template.modified)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{template.downloads} downloads</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Star className={`h-4 w-4 ${template.isStarred ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}`} />
                    <span className="text-sm">
                      {template.isStarred ? 'Starred' : 'Not starred'}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {template.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Template Stats */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Template Statistics</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Downloads</span>
                    <span className="font-medium">{template.downloads}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Current Version</span>
                    <span className="font-medium">v{template.version}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Category</span>
                    <span className="font-medium">{template.category}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">File Size</span>
                    <span className="font-medium">45 KB</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Related Templates */}
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Related Templates</h4>
                <div className="space-y-2">
                  {['Similar Contract Template', 'Enhanced Agreement Form', 'Legal Document Base'].map((name, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 rounded border hover:bg-muted/50 cursor-pointer">
                      <div className="w-8 h-8 bg-muted rounded"></div>
                      <span className="text-sm flex-1">{name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};