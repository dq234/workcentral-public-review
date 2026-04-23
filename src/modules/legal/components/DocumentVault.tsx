import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FolderOpen, 
  Plus, 
  Search, 
  Upload, 
  Download, 
  Eye, 
  Lock,
  FileText,
  Image,
  File,
  Video,
  Archive,
  Clock,
  Users,
  HardDrive
} from 'lucide-react';

import useLegalData from '../hooks/useLegalData';

const DocumentVault: React.FC = () => {
  const { metrics, loading } = useLegalData();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Mock document data
  const documents = [
    {
      id: '1',
      name: 'Software License Agreement - TechCorp.pdf',
      type: 'contract',
      category: 'Contracts',
      size: '2.4 MB',
      uploaded_by: 'John Doe',
      uploaded_at: '2025-08-08T10:00:00Z',
      confidential: true,
      tags: ['software', 'license', 'techcorp'],
      version: '1.2'
    },
    {
      id: '2',
      name: 'Employee Handbook 2025.docx',
      type: 'policy',
      category: 'HR Policies',
      size: '1.8 MB',
      uploaded_by: 'Jane Smith',
      uploaded_at: '2025-08-07T14:30:00Z',
      confidential: false,
      tags: ['hr', 'policy', 'handbook'],
      version: '3.0'
    },
    {
      id: '3',
      name: 'NDPR Compliance Assessment.pdf',
      type: 'compliance_doc',
      category: 'Compliance',
      size: '956 KB',
      uploaded_by: 'Compliance Officer',
      uploaded_at: '2025-08-06T09:15:00Z',
      confidential: true,
      tags: ['ndpr', 'compliance', 'assessment'],
      version: '1.0'
    },
    {
      id: '4',
      name: 'Litigation Evidence - Case-001.zip',
      type: 'evidence',
      category: 'Litigation',
      size: '15.2 MB',
      uploaded_by: 'Legal Counsel',
      uploaded_at: '2025-08-05T16:45:00Z',
      confidential: true,
      tags: ['litigation', 'evidence', 'case-001'],
      version: '1.0'
    }
  ];

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'contract': return <FileText className="h-5 w-5 text-blue-500" />;
      case 'policy': return <FileText className="h-5 w-5 text-green-500" />;
      case 'case_file': return <File className="h-5 w-5 text-purple-500" />;
      case 'compliance_doc': return <FileText className="h-5 w-5 text-orange-500" />;
      case 'evidence': return <Archive className="h-5 w-5 text-red-500" />;
      default: return <File className="h-5 w-5 text-gray-500" />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Document Vault</h2>
          <p className="text-muted-foreground">Secure document storage with version control and OCR search</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Search className="h-4 w-4 mr-2" />
            AI Search
          </Button>
          <Button size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
        </div>
      </div>

      {/* Storage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.documents.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{metrics?.documents.recent_uploads || 0} this week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Storage Used</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.documents.storage_used || 0} GB</div>
            <p className="text-xs text-muted-foreground">
              of 10 GB available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contracts</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.documents.by_type?.contract || 0}</div>
            <p className="text-xs text-muted-foreground">
              Legal contracts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confidential</CardTitle>
            <Lock className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{documents.filter(d => d.confidential).length}</div>
            <p className="text-xs text-muted-foreground">
              Secured documents
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search & Filter Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="contract">Contracts</SelectItem>
                <SelectItem value="policy">Policies</SelectItem>
                <SelectItem value="case_file">Case Files</SelectItem>
                <SelectItem value="compliance_doc">Compliance</SelectItem>
                <SelectItem value="evidence">Evidence</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Contracts">Contracts</SelectItem>
                <SelectItem value="HR Policies">HR Policies</SelectItem>
                <SelectItem value="Compliance">Compliance</SelectItem>
                <SelectItem value="Litigation">Litigation</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              Advanced Search
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Document List */}
      <div className="grid gap-4">
        {documents.map((doc) => (
          <Card key={doc.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {getFileIcon(doc.type)}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{doc.name}</h3>
                      {doc.confidential && (
                        <Badge variant="destructive" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Confidential
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        v{doc.version}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{doc.category}</span>
                      <span>{doc.size}</span>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {doc.uploaded_by}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {doc.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Document Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Document Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(metrics?.documents.by_type || {}).map(([type, count]) => (
              <div key={type} className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                {getFileIcon(type)}
                <p className="text-sm font-medium mt-2 capitalize">{type.replace('_', ' ')}</p>
                <p className="text-xs text-muted-foreground">{count} documents</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentVault;