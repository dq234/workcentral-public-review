import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Scale, 
  Plus, 
  Search, 
  Eye, 
  Edit, 
  Users, 
  Calendar, 
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  FileText
} from 'lucide-react';

import useLegalData from '../hooks/useLegalData';

const CaseMatterTracking: React.FC = () => {
  const { cases, loading } = useLegalData();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'under_review': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in_litigation': return 'bg-red-100 text-red-800 border-red-200';
      case 'settled': return 'bg-green-100 text-green-800 border-green-200';
      case 'closed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Case & Matter Management</h2>
          <p className="text-muted-foreground">Track litigation, arbitration, investigations, and legal matters</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          New Case
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Filter & Search Cases</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search cases..."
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
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="in_litigation">In Litigation</SelectItem>
                <SelectItem value="settled">Settled</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="litigation">Litigation</SelectItem>
                <SelectItem value="arbitration">Arbitration</SelectItem>
                <SelectItem value="investigation">Investigation</SelectItem>
                <SelectItem value="compliance">Compliance</SelectItem>
                <SelectItem value="employment">Employment</SelectItem>
                <SelectItem value="commercial">Commercial</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Cases List */}
      <div className="grid gap-4">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : cases.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Scale className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No cases found</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first case to start tracking legal matters
              </p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Case
              </Button>
            </CardContent>
          </Card>
        ) : (
          cases.map((caseItem) => (
            <Card key={caseItem.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{caseItem.title}</h3>
                      <Badge className={getStatusColor(caseItem.status)}>
                        {caseItem.status.replace('_', ' ').toUpperCase()}
                      </Badge>
                      <Badge className={getPriorityColor(caseItem.priority)}>
                        {caseItem.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline">
                        {caseItem.case_type.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{caseItem.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <FileText className="h-4 w-4" />
                        {caseItem.case_number}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {caseItem.internal_counsel}
                      </div>
                      {caseItem.estimated_value && (
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          ${caseItem.estimated_value.toLocaleString()}
                        </div>
                      )}
                      {caseItem.probability_of_success && (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          {caseItem.probability_of_success}% success rate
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
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Jurisdiction</h4>
                    <p className="text-sm text-muted-foreground">{caseItem.jurisdiction}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Key Dates</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseItem.key_dates?.length || 0} scheduled events
                    </p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Documents</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseItem.documents?.length || 0} files
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default CaseMatterTracking;