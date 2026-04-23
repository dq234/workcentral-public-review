import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  GitBranch, Clock, User, MessageSquare, Download, 
  Eye, ArrowRight, Plus, RotateCcw, Archive 
} from 'lucide-react';
import { toast } from "sonner";

interface Template {
  id: string;
  name: string;
  version: string;
  [key: string]: any;
}

interface TemplateVersion {
  id: string;
  version: string;
  author: string;
  created: string;
  description: string;
  changes: string[];
  status: 'current' | 'archived' | 'draft';
  size: string;
}

interface TemplateVersionControlProps {
  template: Template;
  isOpen: boolean;
  onClose: () => void;
}

export const TemplateVersionControl: React.FC<TemplateVersionControlProps> = ({
  template,
  isOpen,
  onClose
}) => {
  const [newVersionDescription, setNewVersionDescription] = useState('');
  const [selectedVersions, setSelectedVersions] = useState<string[]>([]);

  // Mock version history data
  const versionHistory: TemplateVersion[] = [
    {
      id: '1',
      version: '2.1',
      author: 'John Doe',
      created: '2024-01-20T14:30:00Z',
      description: 'Updated signature fields and improved layout',
      changes: [
        'Added digital signature field',
        'Improved responsive layout',
        'Fixed text alignment issues',
        'Updated company logo placement'
      ],
      status: 'current',
      size: '45 KB'
    },
    {
      id: '2',
      version: '2.0',
      author: 'Jane Smith',
      created: '2024-01-15T10:15:00Z',
      description: 'Major redesign with new branding',
      changes: [
        'Complete visual redesign',
        'New company branding',
        'Restructured content sections',
        'Added legal disclaimers'
      ],
      status: 'archived',
      size: '42 KB'
    },
    {
      id: '3',
      version: '1.5',
      author: 'Mike Johnson',
      created: '2024-01-10T09:45:00Z',
      description: 'Minor bug fixes and improvements',
      changes: [
        'Fixed formatting issues',
        'Updated contact information',
        'Corrected spelling errors'
      ],
      status: 'archived',
      size: '38 KB'
    },
    {
      id: '4',
      version: '1.0',
      author: 'Sarah Wilson',
      created: '2024-01-05T16:20:00Z',
      description: 'Initial template creation',
      changes: [
        'Created base template structure',
        'Added essential form fields',
        'Set up basic styling'
      ],
      status: 'archived',
      size: '35 KB'
    }
  ];

  const handleCreateVersion = () => {
    if (!newVersionDescription.trim()) {
      toast.error("Please provide a description for the new version");
      return;
    }

    // Simulate creating new version
    const newVersion = parseFloat(template.version) + 0.1;
    toast.success(`Version ${newVersion.toFixed(1)} created successfully!`);
    setNewVersionDescription('');
  };

  const handleRevertToVersion = (version: TemplateVersion) => {
    toast.success(`Reverted to version ${version.version}`);
  };

  const handleCompareVersions = () => {
    if (selectedVersions.length !== 2) {
      toast.error("Please select exactly 2 versions to compare");
      return;
    }
    toast.info("Opening version comparison...");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'current':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'draft':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'archived':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Version Control - {template.name}
          </DialogTitle>
          <DialogDescription>
            Manage template versions, track changes, and maintain version history
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="history" className="flex-1 overflow-hidden">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="history">Version History</TabsTrigger>
            <TabsTrigger value="create">Create Version</TabsTrigger>
            <TabsTrigger value="compare">Compare</TabsTrigger>
          </TabsList>

          <TabsContent value="history" className="space-y-4 overflow-y-auto max-h-[60vh]">
            <div className="space-y-4">
              {versionHistory.map((version) => (
                <Card key={version.id} className="relative">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold text-lg">Version {version.version}</h4>
                          <Badge className={getStatusColor(version.status)}>
                            {version.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">{version.size}</span>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3">
                          {version.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                          <div className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {version.author}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(version.created)}
                          </div>
                        </div>
                        
                        <div className="space-y-1">
                          <h5 className="text-sm font-medium">Changes:</h5>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {version.changes.map((change, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <ArrowRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                                {change}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3 mr-1" />
                          Preview
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                        {version.status !== 'current' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleRevertToVersion(version)}
                          >
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Revert
                          </Button>
                        )}
                        <input
                          type="checkbox"
                          className="w-4 h-4"
                          checked={selectedVersions.includes(version.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedVersions(prev => [...prev, version.id]);
                            } else {
                              setSelectedVersions(prev => prev.filter(id => id !== version.id));
                            }
                          }}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create New Version
                </CardTitle>
                <CardDescription>
                  Create a new version of this template with your changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Current Version</Label>
                    <Input value={template.version} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>New Version</Label>
                    <Input value={`${(parseFloat(template.version) + 0.1).toFixed(1)}`} disabled />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="version-description">Version Description *</Label>
                  <Textarea
                    id="version-description"
                    placeholder="Describe the changes made in this version..."
                    value={newVersionDescription}
                    onChange={(e) => setNewVersionDescription(e.target.value)}
                    rows={4}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Release Notes</Label>
                  <Textarea
                    placeholder="Add any additional release notes or changelog..."
                    rows={3}
                  />
                </div>
                
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={onClose}>Cancel</Button>
                  <Button onClick={handleCreateVersion}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Version
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="compare" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Compare Versions</CardTitle>
                <CardDescription>
                  Select two versions to compare changes and differences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="mb-4">
                    <Badge variant="secondary" className="mb-2">
                      {selectedVersions.length} of 2 versions selected
                    </Badge>
                  </div>
                  
                  {selectedVersions.length === 0 && (
                    <p className="text-muted-foreground">
                      Select versions from the History tab to compare them
                    </p>
                  )}
                  
                  {selectedVersions.length === 1 && (
                    <p className="text-muted-foreground">
                      Select one more version to enable comparison
                    </p>
                  )}
                  
                  {selectedVersions.length === 2 && (
                    <div className="space-y-4">
                      <p className="text-muted-foreground">
                        Ready to compare selected versions
                      </p>
                      <Button onClick={handleCompareVersions}>
                        <Eye className="h-4 w-4 mr-2" />
                        Compare Versions
                      </Button>
                    </div>
                  )}
                  
                  {selectedVersions.length > 2 && (
                    <div className="space-y-4">
                      <p className="text-red-600">
                        Too many versions selected. Please select only 2 versions.
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedVersions([])}
                      >
                        Clear Selection
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};