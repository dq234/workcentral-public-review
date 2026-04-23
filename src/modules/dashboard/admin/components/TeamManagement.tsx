
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Plus, Mail, MoreVertical, UserCheck, UserX } from 'lucide-react';

interface TeamManagementProps {
  className?: string;
}

export const TeamManagement: React.FC<TeamManagementProps> = ({ className }) => {
  const [teamMembers] = useState([
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@company.com',
      role: 'Manager',
      status: 'active',
      lastActive: '2 hours ago',
      avatar: '/api/placeholder/32/32'
    },
    {
      id: '2',
      name: 'Mike Chen',
      email: 'mike@company.com',
      role: 'Member',
      status: 'active',
      lastActive: '5 minutes ago',
      avatar: '/api/placeholder/32/32'
    },
    {
      id: '3',
      name: 'Emily Davis',
      email: 'emily@company.com',
      role: 'Member',
      status: 'pending',
      lastActive: 'Never',
      avatar: '/api/placeholder/32/32'
    },
    {
      id: '4',
      name: 'James Wilson',
      email: 'james@company.com',
      role: 'Viewer',
      status: 'inactive',
      lastActive: '2 days ago',
      avatar: '/api/placeholder/32/32'
    }
  ]);

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'bg-red-100 text-red-800';
      case 'manager':
        return 'bg-blue-100 text-blue-800';
      case 'member':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <UserCheck className="h-4 w-4" />;
      case 'inactive':
        return <UserX className="h-4 w-4" />;
      default:
        return <Mail className="h-4 w-4" />;
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Team Management
        </CardTitle>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Invite Member
        </Button>
      </CardHeader>
      <CardContent>
        {/* Team Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{teamMembers.length}</div>
            <p className="text-xs text-muted-foreground">Total Members</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {teamMembers.filter(m => m.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {teamMembers.filter(m => m.status === 'pending').length}
            </div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
        </div>

        {/* Team Members List */}
        <div className="space-y-4">
          {teamMembers.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-3 border rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={member.avatar} alt={member.name} />
                  <AvatarFallback>
                    {member.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium">{member.name}</h4>
                    {getStatusIcon(member.status)}
                  </div>
                  <p className="text-sm text-muted-foreground">{member.email}</p>
                  <p className="text-xs text-muted-foreground">Last active: {member.lastActive}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge className={`text-xs ${getRoleColor(member.role)}`}>
                  {member.role}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(member.status)}`}>
                  {member.status}
                </Badge>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            Export Team Data
          </Button>
          <Button variant="outline" size="sm">
            Bulk Actions
          </Button>
          <Button variant="outline" size="sm">
            Permissions
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default TeamManagement;
