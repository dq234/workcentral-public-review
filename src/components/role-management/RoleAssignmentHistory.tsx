import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { RoleAssignmentHistory as RoleAssignmentHistoryType } from '@/hooks/useRoleManagement';
import { History, User, Calendar, ArrowRight, Filter } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RoleAssignmentHistoryProps {
  history: RoleAssignmentHistoryType[];
  loading: boolean;
}

const RoleAssignmentHistory: React.FC<RoleAssignmentHistoryProps> = ({
  history,
  loading
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterRole, setFilterRole] = useState('all');

  const getAssignmentTypeColor = (type: string) => {
    switch (type) {
      case 'manual':
        return 'default';
      case 'automatic':
        return 'secondary';
      case 'bulk':
        return 'outline';
      case 'template':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getAssignmentTypeIcon = (type: string) => {
    switch (type) {
      case 'manual':
        return <User className="w-4 h-4" />;
      case 'automatic':
        return <Calendar className="w-4 h-4" />;
      case 'bulk':
        return <Filter className="w-4 h-4" />;
      case 'template':
        return <History className="w-4 h-4" />;
      default:
        return <History className="w-4 h-4" />;
    }
  };

  const filteredHistory = history.filter(entry => {
    const matchesSearch = entry.user_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.to_role.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || entry.assignment_type === filterType;
    const matchesRole = filterRole === 'all' || entry.to_role === filterRole;
    
    return matchesSearch && matchesType && matchesRole;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Role Assignment History</h2>
          <p className="text-muted-foreground">
            Complete audit trail of all role assignments and changes
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Input
                placeholder="Search by user ID, reason, or role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Assignment Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="automatic">Automatic</SelectItem>
                  <SelectItem value="bulk">Bulk</SelectItem>
                  <SelectItem value="template">Template</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Select value={filterRole} onValueChange={setFilterRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Target Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="trial">Trial</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity ({filteredHistory.length} entries)</CardTitle>
          <CardDescription>
            Showing the most recent role assignment activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredHistory.map(entry => (
              <div 
                key={entry.id} 
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getAssignmentTypeIcon(entry.assignment_type)}
                    <Badge variant={getAssignmentTypeColor(entry.assignment_type) as any}>
                      {entry.assignment_type.toUpperCase()}
                    </Badge>
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{entry.user_id}</span>
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm">
                      {entry.from_role && (
                        <>
                          <Badge variant="outline" className="text-xs">
                            {entry.from_role.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <ArrowRight className="w-3 h-3 text-muted-foreground" />
                        </>
                      )}
                      <Badge variant="default" className="text-xs">
                        {entry.to_role.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    
                    {entry.reason && (
                      <p className="text-sm text-muted-foreground">{entry.reason}</p>
                    )}
                  </div>
                </div>
                
                <div className="text-right space-y-1">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {new Date(entry.created_at).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(entry.created_at).toLocaleTimeString()}
                  </div>
                  {entry.effective_until && (
                    <div className="text-xs text-orange-600">
                      Expires: {new Date(entry.effective_until).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {filteredHistory.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No role assignment history found matching your filters.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleAssignmentHistory;