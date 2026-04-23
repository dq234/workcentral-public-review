import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  FileText, 
  Table, 
  Presentation, 
  FileSpreadsheet,
  Folder,
  Search,
  Filter,
  Grid,
  List,
  Plus,
  Share,
  Download,
  Star,
  Clock,
  Users,
  Eye,
  Edit,
  MessageSquare
} from "lucide-react";
import { Document, Folder as FolderType, OfficeApp, DocumentTemplate } from "@/types/office-suite";
import { OfficeService } from "@/services/officeService";
import { cn } from "@/lib/utils";

interface OfficeSuiteDashboardProps {
  workspace_id: string;
}

export const OfficeSuiteDashboard = ({ workspace_id }: OfficeSuiteDashboardProps) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [recentDocuments, setRecentDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const officeApps: OfficeApp[] = [
    {
      id: 'text-editor',
      name: 'Document Writer',
      description: 'Create and edit rich text documents',
      icon: FileText,
      document_type: 'text',
      route: '/office/documents/new',
      features: ['Real-time collaboration', 'Comments', 'Track changes', 'Templates'],
      templates: []
    },
    {
      id: 'spreadsheet',
      name: 'Spreadsheet',
      description: 'Create powerful spreadsheets with formulas',
      icon: FileSpreadsheet,
      document_type: 'spreadsheet',
      route: '/office/spreadsheets/new',
      features: ['Formulas & functions', 'Charts', 'Data analysis', 'Collaboration'],
      templates: []
    },
    {
      id: 'presentation',
      name: 'Presentations',
      description: 'Create stunning presentations',
      icon: Presentation,
      document_type: 'presentation',
      route: '/office/presentations/new',
      features: ['Slide templates', 'Animations', 'Presenter mode', 'Media support'],
      templates: []
    }
  ];

  const quickActions = [
    { name: 'New Document', icon: FileText, action: () => window.location.href = '/internal/office/documents' },
    { name: 'New Spreadsheet', icon: Table, action: () => window.location.href = '/internal/office/spreadsheets' },
    { name: 'New Presentation', icon: Presentation, action: () => window.location.href = '/internal/office/presentations' },
    { name: 'Upload Files', icon: Plus, action: () => console.log('Upload files') }
  ];

  // Load real data from database
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [documentsData, foldersData, recentData] = await Promise.all([
          OfficeService.getDocuments(workspace_id, selectedFolder || undefined),
          OfficeService.getFolders(workspace_id),
          OfficeService.getRecentDocuments(workspace_id, 5)
        ]);
        
        setDocuments(documentsData);
        setFolders(foldersData);
        setRecentDocuments(recentData);
      } catch (error) {
        console.error('Error loading office data:', error);
        // Set empty arrays on error to prevent app crashes
        setDocuments([]);
        setFolders([]);
        setRecentDocuments([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [workspace_id, selectedFolder]);

  // Search functionality
  useEffect(() => {
    if (!searchQuery.trim()) return;
    
    const searchDocuments = async () => {
      try {
        const results = await OfficeService.searchDocuments(workspace_id, searchQuery);
        setDocuments(results);
      } catch (error) {
        console.error('Error searching documents:', error);
      }
    };

    const debounceTimer = setTimeout(searchDocuments, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, workspace_id]);

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'text': return FileText;
      case 'spreadsheet': return FileSpreadsheet;
      case 'presentation': return Presentation;
      default: return FileText;
    }
  };

  const getDocumentColor = (type: string) => {
    switch (type) {
      case 'text': return 'bg-blue-500';
      case 'spreadsheet': return 'bg-green-500';
      case 'presentation': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <p className="ml-3">Loading Office Suite...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Office Suite</h1>
          <p className="text-muted-foreground">Create, collaborate, and share documents with your team</p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}>
            {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Card key={action.name} className="cursor-pointer hover:shadow-md transition-shadow" onClick={action.action}>
            <CardContent className="flex flex-col items-center justify-center p-6">
              <action.icon className="h-8 w-8 text-primary mb-2" />
              <span className="text-sm font-medium text-center">{action.name}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Files</TabsTrigger>
          <TabsTrigger value="recent">Recent</TabsTrigger>
          <TabsTrigger value="shared">Shared with me</TabsTrigger>
          <TabsTrigger value="starred">Starred</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Folders */}
          {folders.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Folders</h3>
              <div className={cn(
                "grid gap-4",
                viewMode === 'grid' ? "grid-cols-2 md:grid-cols-4 lg:grid-cols-6" : "grid-cols-1"
              )}>
                {folders.map((folder) => (
                  <Card key={folder.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <Folder className={cn("h-6 w-6", folder.color === 'blue' ? 'text-blue-500' : 'text-green-500')} />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{folder.name}</p>
                          <p className="text-sm text-muted-foreground">Folder</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Documents</h3>
            <div className={cn(
              "grid gap-4",
              viewMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
            )}>
              {documents.map((doc) => {
                const Icon = getDocumentIcon(doc.type);
                return (
                  <Card key={doc.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn("p-2 rounded", getDocumentColor(doc.type))}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{doc.title}</h4>
                          <p className="text-sm text-muted-foreground capitalize">{doc.type}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs text-muted-foreground">
                              {new Date(doc.updated_at).toLocaleDateString()}
                            </span>
                            {doc.collaboration_data.active_collaborators.length > 0 && (
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {doc.collaboration_data.active_collaborators.length}
                                </span>
                              </div>
                            )}
                            {doc.metadata.word_count && (
                              <span className="text-xs text-muted-foreground">
                                {doc.metadata.word_count} words
                              </span>
                            )}
                          </div>
                          
                          {/* Active Collaborators */}
                          {doc.collaboration_data.active_collaborators.length > 0 && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="flex -space-x-2">
                                {doc.collaboration_data.active_collaborators.slice(0, 3).map((collaborator) => (
                                  <Avatar key={collaborator.user_id} className="h-6 w-6 border-2 border-background">
                                    <AvatarFallback className="text-xs">
                                      {collaborator.user_name.split(' ').map(n => n[0]).join('')}
                                    </AvatarFallback>
                                  </Avatar>
                                ))}
                              </div>
                              {doc.collaboration_data.active_collaborators[0]?.is_editing && (
                                <Badge variant="secondary" className="text-xs">
                                  <Edit className="h-3 w-3 mr-1" />
                                  Editing
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex flex-col gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Share className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Star className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="recent">
          {recentDocuments.length > 0 ? (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
              {recentDocuments.map((doc) => {
                const Icon = getDocumentIcon(doc.type);
                return (
                  <Card key={doc.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className={cn("p-2 rounded", getDocumentColor(doc.type))}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium truncate">{doc.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            Last accessed {new Date(doc.last_accessed || doc.updated_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No recent documents</h3>
              <p className="text-muted-foreground">Documents you've recently worked on will appear here</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="shared">
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No shared documents</h3>
            <p className="text-muted-foreground">Documents shared with you will appear here</p>
          </div>
        </TabsContent>

        <TabsContent value="starred">
          <div className="text-center py-12">
            <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No starred documents</h3>
            <p className="text-muted-foreground">Star documents to find them quickly here</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};