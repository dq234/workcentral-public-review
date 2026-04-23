import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Search, 
  MoreHorizontal, 
  MessageSquare, 
  UserCheck, 
  PhoneOff,
  Clock,
  User,
  Globe
} from 'lucide-react';
import { useComprehensiveSupport } from '@/hooks/support/useComprehensiveSupport';

export const LiveChatSessions: React.FC = () => {
  const { chatSessions, loading, error, assignChatSession, endChatSession } = useComprehensiveSupport();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Filter chat sessions
  const filteredSessions = chatSessions.filter(session => {
    const matchesSearch = 
      session.visitor_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (session.human_agent_notes && session.human_agent_notes.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      active: 'default',
      waiting: 'destructive',
      ended: 'secondary'
    } as const;
    
    return variants[status as keyof typeof variants] || 'secondary';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <MessageSquare className="h-4 w-4 text-green-500" />;
      case 'waiting':
        return <Clock className="h-4 w-4 text-orange-500" />;
      case 'ended':
        return <PhoneOff className="h-4 w-4 text-gray-500" />;
      default:
        return <MessageSquare className="h-4 w-4 text-gray-500" />;
    }
  };

  const handleAssignSession = async (sessionId: string) => {
    try {
      await assignChatSession(sessionId, 'current-agent-id');
    } catch (error) {
      console.error('Failed to assign chat session:', error);
    }
  };

  const handleEndSession = async (sessionId: string) => {
    try {
      await endChatSession(sessionId);
    } catch (error) {
      console.error('Failed to end chat session:', error);
    }
  };

  const calculateDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diffMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
    
    if (diffMinutes < 60) {
      return `${diffMinutes}m`;
    } else {
      const hours = Math.floor(diffMinutes / 60);
      const minutes = diffMinutes % 60;
      return `${hours}h ${minutes}m`;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            <p>Failed to load chat sessions: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Live Chat Sessions</CardTitle>
          <Badge variant="outline">
            {filteredSessions.filter(s => s.status === 'active').length} Active
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search chat sessions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-input rounded-md bg-background"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="waiting">Waiting</option>
            <option value="ended">Ended</option>
          </select>
        </div>

        {/* Chat Sessions Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Visitor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Agent</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={`https://api.dicebear.com/6/initials/svg?seed=${session.visitor_id}`} />
                          <AvatarFallback>
                            <User className="h-4 w-4" />
                          </AvatarFallback>
                        </Avatar>
                        {session.status === 'active' && (
                          <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <div className="font-medium">Visitor {session.visitor_id.slice(-6)}</div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Globe className="h-3 w-3 mr-1" />
                          {session.metadata?.location || 'Unknown'}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(session.status)}
                      <Badge variant={getStatusBadge(session.status)}>
                        {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    {session.assigned_agent_id ? (
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="text-xs">AG</AvatarFallback>
                        </Avatar>
                        <span className="text-sm">Agent</span>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Clock className="h-3 w-3 mr-1" />
                      {calculateDuration(session.started_at, session.ended_at)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {new Date(session.started_at).toLocaleTimeString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    {session.needs_human_agent ? (
                      <Badge variant="destructive">High</Badge>
                    ) : (
                      <Badge variant="outline">Normal</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          View Chat
                        </DropdownMenuItem>
                        {!session.assigned_agent_id && session.status === 'waiting' && (
                          <DropdownMenuItem onClick={() => handleAssignSession(session.id)}>
                            <UserCheck className="h-4 w-4 mr-2" />
                            Take Chat
                          </DropdownMenuItem>
                        )}
                        {session.status === 'active' && (
                          <DropdownMenuItem 
                            onClick={() => handleEndSession(session.id)}
                            className="text-red-600"
                          >
                            <PhoneOff className="h-4 w-4 mr-2" />
                            End Chat
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {filteredSessions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No chat sessions found matching your criteria.
          </div>
        )}
      </CardContent>
    </Card>
  );
};