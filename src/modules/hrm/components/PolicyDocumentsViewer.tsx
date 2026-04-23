
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Download, 
  Eye, 
  Search, 
  Filter, 
  Plus,
  Calendar,
  User,
  Clock,
  AlertCircle
} from 'lucide-react';

const PolicyDocumentsViewer: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedDocument, setSelectedDocument] = useState<string | null>(null);

  const documents = [
    {
      id: '1',
      title: 'Employee Handbook',
      category: 'General',
      version: '2.1',
      lastUpdated: '2024-01-15',
      size: '2.4 MB',
      status: 'active',
      description: 'Complete guide to company policies and procedures',
      requiresAcknowledgment: true,
      acknowledgedBy: 45,
      totalEmployees: 50
    },
    {
      id: '2',
      title: 'Code of Conduct',
      category: 'Ethics',
      version: '1.3',
      lastUpdated: '2024-01-10',
      size: '1.8 MB',
      status: 'active',
      description: 'Ethical guidelines and behavioral expectations',
      requiresAcknowledgment: true,
      acknowledgedBy: 48,
      totalEmployees: 50
    },
    {
      id: '3',
      title: 'Remote Work Policy',
      category: 'Work Arrangements',
      version: '1.5',
      lastUpdated: '2024-01-08',
      size: '1.2 MB',
      status: 'active',
      description: 'Guidelines for remote work arrangements and expectations',
      requiresAcknowledgment: true,
      acknowledgedBy: 42,
      totalEmployees: 50
    },
    {
      id: '4',
      title: 'Leave Policy',
      category: 'Benefits',
      version: '2.0',
      lastUpdated: '2024-01-05',
      size: '1.6 MB',
      status: 'active',
      description: 'Comprehensive leave policy including vacation, sick, and personal leave',
      requiresAcknowledgment: true,
      acknowledgedBy: 47,
      totalEmployees: 50
    },
    {
      id: '5',
      title: 'IT Security Policy',
      category: 'Security',
      version: '1.8',
      lastUpdated: '2024-01-12',
      size: '2.1 MB',
      status: 'active',
      description: 'Information technology security guidelines and requirements',
      requiresAcknowledgment: true,
      acknowledgedBy: 38,
      totalEmployees: 50
    },
    {
      id: '6',
      title: 'Emergency Procedures',
      category: 'Safety',
      version: '1.2',
      lastUpdated: '2023-12-20',
      size: '0.8 MB',
      status: 'review_required',
      description: 'Emergency evacuation and safety procedures',
      requiresAcknowledgment: true,
      acknowledgedBy: 35,
      totalEmployees: 50
    }
  ];

  const categories = [...new Set(documents.map(doc => doc.category))];
  
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'review_required':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAcknowledgmentStatus = (acknowledged: number, total: number) => {
    const percentage = (acknowledged / total) * 100;
    if (percentage >= 90) return { color: 'text-green-600', status: 'Good' };
    if (percentage >= 75) return { color: 'text-yellow-600', status: 'Fair' };
    return { color: 'text-red-600', status: 'Needs Attention' };
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Policy Documents | WorkCentral</title>
        <meta name="description" content="View and manage company policy documents and procedures." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Policy Documents</h1>
        <p className="text-muted-foreground">
          Access company policies, procedures, and important documents
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Upload Document
        </Button>
      </div>

      <Tabs defaultValue="documents" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="acknowledgments">Acknowledgments</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="documents">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((document) => (
              <Card key={document.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{document.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">v{document.version}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(document.status)}>
                      {document.status.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {document.description}
                  </p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>Updated: {new Date(document.lastUpdated).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      <span>{document.size}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{document.category}</span>
                    </div>
                  </div>

                  {document.requiresAcknowledgment && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">Acknowledgments</span>
                        <span className={`text-sm font-medium ${getAcknowledgmentStatus(document.acknowledgedBy, document.totalEmployees).color}`}>
                          {getAcknowledgmentStatus(document.acknowledgedBy, document.totalEmployees).status}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {document.acknowledgedBy} of {document.totalEmployees} employees
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="acknowledgments">
          <Card>
            <CardHeader>
              <CardTitle>Document Acknowledgments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {documents.filter(doc => doc.requiresAcknowledgment).map((document) => {
                  const ackStatus = getAcknowledgmentStatus(document.acknowledgedBy, document.totalEmployees);
                  const percentage = (document.acknowledgedBy / document.totalEmployees) * 100;
                  
                  return (
                    <div key={document.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium">{document.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {document.acknowledgedBy} of {document.totalEmployees} acknowledged ({percentage.toFixed(0)}%)
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center gap-1 ${ackStatus.color}`}>
                          {percentage < 75 && <AlertCircle className="h-4 w-4" />}
                          <span className="text-sm font-medium">{ackStatus.status}</span>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{documents.length}</div>
                <p className="text-xs text-muted-foreground">Active policies</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg. Acknowledgment</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">84%</div>
                <p className="text-xs text-muted-foreground">Employee completion rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Needs Review</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {documents.filter(doc => doc.status === 'review_required').length}
                </div>
                <p className="text-xs text-muted-foreground">Documents requiring updates</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <Filter className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{categories.length}</div>
                <p className="text-xs text-muted-foreground">Policy categories</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PolicyDocumentsViewer;
