import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  DollarSign,
  Calendar,
  Brain,
  Workflow,
  FileSignature,
  Bookmark
} from 'lucide-react';

import useLegalData from '../hooks/useLegalData';
import useContractManagement from '../hooks/useContractManagement';
import ContractTemplateLibrary from './ContractTemplateLibrary';
import ClauseAnalyzer from './ClauseAnalyzer';
import ApprovalWorkflowEngine from './ApprovalWorkflowEngine';

const ContractManagement: React.FC = () => {
  const { contracts, loading, refreshData } = useLegalData();
  const { loading: operationLoading } = useContractManagement();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.counterparty?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    const matchesType = typeFilter === 'all' || contract.contract_type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 border-green-200';
      case 'draft': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'expired': return 'bg-red-100 text-red-800 border-red-200';
      case 'terminated': return 'bg-red-100 text-red-800 border-red-200';
      case 'renewal_due': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'under_review': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'renewal_due': return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Contract Lifecycle Management</h2>
          <p className="text-muted-foreground">AI-powered contract creation, analysis, and management</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm">
            <Brain className="h-4 w-4 mr-2" />
            AI Analysis
          </Button>
          <Button variant="outline" size="sm">
            <FileSignature className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button size="sm" onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Contract
          </Button>
        </div>
      </div>

      {/* Contract Management Tabs */}
      <Tabs defaultValue="contracts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="contracts">Contract Repository</TabsTrigger>
          <TabsTrigger value="templates">Template Library</TabsTrigger>
          <TabsTrigger value="analyzer">Clause Analyzer</TabsTrigger>
          <TabsTrigger value="workflows">Approval Workflows</TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-6">
          {/* Filters and Search */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Filter & Search Contracts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search contracts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="under_review">Under Review</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="renewal_due">Renewal Due</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="nda">NDA</SelectItem>
                    <SelectItem value="service_agreement">Service Agreement</SelectItem>
                    <SelectItem value="employment">Employment</SelectItem>
                    <SelectItem value="vendor">Vendor</SelectItem>
                    <SelectItem value="license">License</SelectItem>
                    <SelectItem value="partnership">Partnership</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-2" />
                  Advanced Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contract List */}
          <div className="grid gap-4">
            {loading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : filteredContracts.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No contracts found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' 
                      ? 'Try adjusting your filters or search terms'
                      : 'Create your first contract to get started'
                    }
                  </p>
                  <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Contract
                  </Button>
                </CardContent>
              </Card>
            ) : (
              filteredContracts.map((contract) => (
                <Card key={contract.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold">{contract.title}</h3>
                          <Badge className={getStatusColor(contract.status)}>
                            {getStatusIcon(contract.status)}
                            <span className="ml-1 capitalize">{contract.status.replace('_', ' ')}</span>
                          </Badge>
                          {contract.contract_type && (
                            <Badge variant="outline">
                              {contract.contract_type.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {contract.counterparty && (
                            <div className="flex items-center gap-1">
                              <Users className="h-4 w-4" />
                              {contract.counterparty}
                            </div>
                          )}
                          {contract.value && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-4 w-4" />
                              ${contract.value.toLocaleString()} {contract.currency}
                            </div>
                          )}
                          {contract.end_date && (
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              Expires: {new Date(contract.end_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  {contract.key_terms && contract.key_terms.length > 0 && (
                    <CardContent>
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium">Key Terms</h4>
                        <div className="flex flex-wrap gap-2">
                          {contract.key_terms.slice(0, 3).map((term: any, index: number) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {term.term}: {term.value}
                            </Badge>
                          ))}
                          {contract.key_terms.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{contract.key_terms.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <ContractTemplateLibrary />
        </TabsContent>

        <TabsContent value="analyzer">
          <ClauseAnalyzer />
        </TabsContent>

        <TabsContent value="workflows">
          <ApprovalWorkflowEngine />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ContractManagement;