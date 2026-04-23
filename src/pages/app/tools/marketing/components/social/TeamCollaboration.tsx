import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users,
  MessageSquare,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Send,
  ThumbsUp,
  ThumbsDown,
  Edit,
  Plus,
  Bell
} from "lucide-react";

interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
  type: 'comment' | 'approval' | 'rejection' | 'suggestion';
}

interface ApprovalWorkflow {
  id: string;
  postId: string;
  status: 'pending' | 'approved' | 'rejected' | 'revision_requested';
  assignedTo: string[];
  createdBy: string;
  createdAt: string;
  requiredApprovals: number;
  currentApprovals: number;
  deadline?: string;
}

interface TeamCollaborationProps {
  postId: string;
  onApprovalUpdate: (workflow: ApprovalWorkflow) => void;
}

const TeamCollaboration: React.FC<TeamCollaborationProps> = ({ postId, onApprovalUpdate }) => {
  const [comments, setComments] = useState<Comment[]>([
    {
      id: '1',
      userId: 'user1',
      userName: 'Sarah Johnson',
      userAvatar: '/avatars/sarah.jpg',
      content: 'Great post! I think we should add more hashtags to increase visibility.',
      timestamp: '2024-01-17T10:30:00Z',
      type: 'comment'
    },
    {
      id: '2',
      userId: 'user2',
      userName: 'Mike Chen',
      userAvatar: '/avatars/mike.jpg',
      content: 'Approved! This aligns perfectly with our brand voice.',
      timestamp: '2024-01-17T11:15:00Z',
      type: 'approval'
    }
  ]);

  const [newComment, setNewComment] = useState('');
  const [workflow, setWorkflow] = useState<ApprovalWorkflow>({
    id: 'workflow1',
    postId,
    status: 'pending',
    assignedTo: ['user1', 'user2', 'user3'],
    createdBy: 'current_user',
    createdAt: '2024-01-17T09:00:00Z',
    requiredApprovals: 2,
    currentApprovals: 1,
    deadline: '2024-01-18T17:00:00Z'
  });

  const teamMembers = [
    { id: 'user1', name: 'Sarah Johnson', role: 'Content Manager', avatar: '/avatars/sarah.jpg' },
    { id: 'user2', name: 'Mike Chen', role: 'Brand Manager', avatar: '/avatars/mike.jpg' },
    { id: 'user3', name: 'Lisa Rodriguez', role: 'Marketing Director', avatar: '/avatars/lisa.jpg' },
    { id: 'user4', name: 'David Kim', role: 'Social Media Specialist', avatar: '/avatars/david.jpg' }
  ];

  const addComment = () => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        userId: 'current_user',
        userName: 'You',
        content: newComment,
        timestamp: new Date().toISOString(),
        type: 'comment'
      };
      setComments(prev => [...prev, comment]);
      setNewComment('');
    }
  };

  const handleApproval = (action: 'approve' | 'reject' | 'request_revision') => {
    const updatedWorkflow = { ...workflow };
    
    if (action === 'approve') {
      updatedWorkflow.currentApprovals += 1;
      if (updatedWorkflow.currentApprovals >= updatedWorkflow.requiredApprovals) {
        updatedWorkflow.status = 'approved';
      }
    } else if (action === 'reject') {
      updatedWorkflow.status = 'rejected';
    } else if (action === 'request_revision') {
      updatedWorkflow.status = 'revision_requested';
    }
    
    setWorkflow(updatedWorkflow);
    onApprovalUpdate(updatedWorkflow);

    // Add system comment
    const systemComment: Comment = {
      id: Date.now().toString(),
      userId: 'system',
      userName: 'System',
      content: `Post ${action.replace('_', ' ')}`,
      timestamp: new Date().toISOString(),
      type: action === 'approve' ? 'approval' : 'rejection'
    };
    setComments(prev => [...prev, systemComment]);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'revision_requested':
        return <Edit className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-blue-500" />;
    }
  };

  const getCommentIcon = (type: string) => {
    switch (type) {
      case 'approval':
        return <ThumbsUp className="h-4 w-4 text-green-500" />;
      case 'rejection':
        return <ThumbsDown className="h-4 w-4 text-red-500" />;
      case 'suggestion':
        return <Edit className="h-4 w-4 text-yellow-500" />;
      default:
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Workflow Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getStatusIcon(workflow.status)}
            Approval Workflow
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium capitalize">{workflow.status.replace('_', ' ')}</p>
                <p className="text-sm text-muted-foreground">
                  {workflow.currentApprovals} of {workflow.requiredApprovals} approvals received
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">
                  Deadline: {workflow.deadline ? new Date(workflow.deadline).toLocaleDateString() : 'No deadline'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Created by {workflow.createdBy}
                </p>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-500"
                style={{
                  width: `${(workflow.currentApprovals / workflow.requiredApprovals) * 100}%`
                }}
              ></div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Assigned to:</span>
              <div className="flex -space-x-2">
                {workflow.assignedTo.map(userId => {
                  const member = teamMembers.find(m => m.id === userId);
                  return (
                    <Avatar key={userId} className="h-8 w-8 border-2 border-background">
                      <AvatarImage src={member?.avatar} />
                      <AvatarFallback>{member?.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                  );
                })}
              </div>
            </div>

            {workflow.status === 'pending' && (
              <div className="flex gap-2">
                <Button onClick={() => handleApproval('approve')} size="sm">
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button onClick={() => handleApproval('request_revision')} variant="outline" size="sm">
                  <Edit className="h-4 w-4 mr-1" />
                  Request Revision
                </Button>
                <Button onClick={() => handleApproval('reject')} variant="destructive" size="sm">
                  <ThumbsDown className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Team Assignment */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Assignment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label>Assign to team members</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select team member" />
                </SelectTrigger>
                <SelectContent>
                  {teamMembers.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage src={member.avatar} />
                          <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.role}</p>
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Required approvals</Label>
              <Input 
                type="number" 
                min="1" 
                max={teamMembers.length}
                value={workflow.requiredApprovals}
                onChange={(e) => setWorkflow(prev => ({
                  ...prev,
                  requiredApprovals: parseInt(e.target.value)
                }))}
              />
            </div>

            <div>
              <Label>Deadline (optional)</Label>
              <Input 
                type="datetime-local"
                value={workflow.deadline ? new Date(workflow.deadline).toISOString().slice(0, 16) : ''}
                onChange={(e) => setWorkflow(prev => ({
                  ...prev,
                  deadline: e.target.value ? new Date(e.target.value).toISOString() : undefined
                }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comments & Feedback */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Comments & Feedback
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Comments List */}
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {comments.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={comment.userAvatar} />
                    <AvatarFallback>
                      {comment.userName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{comment.userName}</span>
                      {getCommentIcon(comment.type)}
                      <span className="text-xs text-muted-foreground">
                        {new Date(comment.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm">{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="flex gap-2">
              <Textarea
                placeholder="Add a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-20"
              />
              <Button onClick={addComment} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Notify on comments</span>
              <input type="checkbox" className="toggle" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Notify on approvals</span>
              <input type="checkbox" className="toggle" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Notify on deadline approach</span>
              <input type="checkbox" className="toggle" defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TeamCollaboration;