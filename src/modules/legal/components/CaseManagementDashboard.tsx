import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Filter, 
  Scale, 
  Calendar, 
  AlertTriangle, 
  FileText,
  Clock,
  DollarSign
} from 'lucide-react';
import { useLegalCases } from '../hooks/useLegalCases';
import { CaseDetailsModal } from './CaseDetailsModal';
import { CreateCaseModal } from './CreateCaseModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CaseManagementDashboard: React.FC = () => {
  const { cases, loading, fetchCases } = useLegalCases();
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');

  const handleSearch = () => {
    fetchCases(searchTerm, {
      status: statusFilter || undefined,
      case_type: typeFilter || undefined,
      priority: priorityFilter || undefined,
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setTypeFilter('');
    setPriorityFilter('');
    fetchCases();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      case 'settled': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate dashboard stats
  const totalCases = cases.length;
  const activeCases = cases.filter(c => c.status === 'active' || c.status === 'open').length;
  const urgentCases = cases.filter(c => c.priority === 'high').length;
  const totalValue = cases.reduce((sum, c) => sum + (c.case_value || 0), 0);

  return (
    <div className="space-y-6">
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center p-6">
            <Scale className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Cases</p>
              <p className="text-2xl font-bold">{totalCases}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-6">
            <Clock className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Active Cases</p>
              <p className="text-2xl font-bold">{activeCases}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-6">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Urgent Cases</p>
              <p className="text-2xl font-bold">{urgentCases}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center p-6">
            <DollarSign className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold">${totalValue.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Case Management</span>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Case
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-64">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cases..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="settled">Settled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="civil">Civil</SelectItem>
                <SelectItem value="criminal">Criminal</SelectItem>
                <SelectItem value="corporate">Corporate</SelectItem>
                <SelectItem value="employment">Employment</SelectItem>
                <SelectItem value="intellectual_property">IP</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={handleSearch} variant="default">
              <Filter className="h-4 w-4 mr-2" />
              Apply
            </Button>
            <Button onClick={clearFilters} variant="outline">
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cases List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-center py-8">Loading cases...</div>
        ) : cases.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Scale className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium">No cases found</p>
              <p className="text-muted-foreground">Create your first case to get started</p>
            </CardContent>
          </Card>
        ) : (
          cases.map((caseItem) => (
            <Card key={caseItem.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-6" onClick={() => setSelectedCase(caseItem.id)}>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{caseItem.title}</h3>
                      <Badge variant="outline">{caseItem.case_number}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{caseItem.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Type: {caseItem.case_type}</span>
                      {caseItem.opposing_party && <span>vs. {caseItem.opposing_party}</span>}
                      {caseItem.assigned_counsel && <span>Counsel: {caseItem.assigned_counsel}</span>}
                    </div>
                    {caseItem.next_hearing && (
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-4 w-4" />
                        <span>Next hearing: {new Date(caseItem.next_hearing).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      <Badge className={getStatusColor(caseItem.status)}>
                        {caseItem.status}
                      </Badge>
                      <Badge className={getPriorityColor(caseItem.priority)}>
                        {caseItem.priority}
                      </Badge>
                    </div>
                    {caseItem.case_value && (
                      <span className="text-sm font-medium">
                        {caseItem.currency} {caseItem.case_value.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modals */}
      <CreateCaseModal 
        open={showCreateModal} 
        onOpenChange={setShowCreateModal}
        onSuccess={() => fetchCases()}
      />
      
      {selectedCase && (
        <CaseDetailsModal
          caseId={selectedCase}
          open={!!selectedCase}
          onOpenChange={(open) => !open && setSelectedCase(null)}
          onUpdate={() => fetchCases()}
        />
      )}
    </div>
  );
};

export default CaseManagementDashboard;