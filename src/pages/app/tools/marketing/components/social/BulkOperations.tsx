import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronDown,
  Calendar,
  Edit,
  Trash2,
  Copy,
  Share2,
  MoreHorizontal,
  Filter,
  Download,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  Eye
} from "lucide-react";
import { SocialPost } from '../../types';

interface BulkOperationsProps {
  posts: SocialPost[];
  onBulkAction: (action: string, postIds: string[], data?: any) => void;
}

const BulkOperations: React.FC<BulkOperationsProps> = ({ posts, onBulkAction }) => {
  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const filteredPosts = posts.filter(post => {
    const statusMatch = filterStatus === 'all' || post.status === filterStatus;
    const platformMatch = filterPlatform === 'all' || post.platforms.includes(filterPlatform);
    return statusMatch && platformMatch;
  });

  const handleSelectAll = () => {
    if (selectedPosts.length === filteredPosts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(filteredPosts.map(p => p.id));
    }
  };

  const handleSelectPost = (postId: string) => {
    setSelectedPosts(prev => 
      prev.includes(postId) 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const handleBulkAction = () => {
    if (bulkAction && selectedPosts.length > 0) {
      onBulkAction(bulkAction, selectedPosts);
      setSelectedPosts([]);
      setBulkAction('');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'scheduled':
        return <Clock className="h-4 w-4 text-blue-500" />;
      case 'draft':
        return <Edit className="h-4 w-4 text-gray-500" />;
      default:
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const bulkActions = [
    { value: 'publish', label: 'Publish Now', icon: CheckCircle },
    { value: 'schedule', label: 'Schedule Posts', icon: Calendar },
    { value: 'duplicate', label: 'Duplicate Posts', icon: Copy },
    { value: 'delete', label: 'Delete Posts', icon: Trash2 },
    { value: 'archive', label: 'Archive Posts', icon: Upload },
    { value: 'export', label: 'Export Data', icon: Download },
  ];

  return (
    <div className="space-y-6">
      {/* Bulk Actions Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Bulk Operations</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {selectedPosts.length} selected
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                <ChevronDown className={`h-4 w-4 ml-2 transition-transform ${showAdvancedFilters ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
              <div>
                <label className="text-sm font-medium mb-2 block">Status</label>
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Platform</label>
                <Select value={filterPlatform} onValueChange={setFilterPlatform}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Platforms</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="twitter">Twitter</SelectItem>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Date Range</label>
                <Input type="date" />
              </div>
            </div>
          )}

          {/* Bulk Actions */}
          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                checked={selectedPosts.length === filteredPosts.length && filteredPosts.length > 0}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-sm font-medium">Select All</span>
            </div>
            
            <Select value={bulkAction} onValueChange={setBulkAction}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Choose action..." />
              </SelectTrigger>
              <SelectContent>
                {bulkActions.map(action => (
                  <SelectItem key={action.value} value={action.value}>
                    <div className="flex items-center">
                      <action.icon className="h-4 w-4 mr-2" />
                      {action.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button 
              onClick={handleBulkAction}
              disabled={!bulkAction || selectedPosts.length === 0}
            >
              Apply Action
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Posts List */}
      <Card>
        <CardHeader>
          <CardTitle>Posts ({filteredPosts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredPosts.map(post => (
              <div 
                key={post.id} 
                className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                  selectedPosts.includes(post.id) ? 'border-primary bg-primary/5' : 'border-border'
                }`}
              >
                <Checkbox 
                  checked={selectedPosts.includes(post.id)}
                  onCheckedChange={() => handleSelectPost(post.id)}
                />
                
                <div className="flex-1 grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                  {/* Content Preview */}
                  <div className="md:col-span-2">
                    <p className="font-medium line-clamp-2">{post.content}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon(post.status)}
                      <span className="text-sm text-muted-foreground capitalize">
                        {post.status}
                      </span>
                    </div>
                  </div>
                  
                  {/* Platforms */}
                  <div className="flex gap-1">
                    {post.platforms.map(platform => (
                      <Badge key={platform} variant="outline" className="text-xs">
                        {platform}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Schedule/Published Date */}
                  <div className="text-sm text-muted-foreground">
                    {post.status === 'published' && post.publishedDate ? (
                      <div>
                        <p>Published</p>
                        <p>{new Date(post.publishedDate).toLocaleDateString()}</p>
                      </div>
                    ) : post.status === 'scheduled' && post.scheduledDate ? (
                      <div>
                        <p>Scheduled</p>
                        <p>{new Date(post.scheduledDate).toLocaleDateString()}</p>
                      </div>
                    ) : (
                      <p>Draft</p>
                    )}
                  </div>
                  
                  {/* Engagement */}
                  <div className="text-sm">
                    {post.metrics ? (
                      <div className="space-y-1">
                        <p>{post.metrics.likes} likes</p>
                        <p>{post.metrics.comments} comments</p>
                        <p>{post.metrics.shares} shares</p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No metrics</p>
                    )}
                  </div>
                  
                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {filteredPosts.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No posts match your filters</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bulk Operations Summary */}
      {selectedPosts.length > 0 && (
        <Card className="border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{selectedPosts.length} posts selected</p>
                <p className="text-sm text-muted-foreground">
                  Ready for bulk operations
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setSelectedPosts([])}>
                  Clear Selection
                </Button>
                <Button onClick={handleBulkAction} disabled={!bulkAction}>
                  Apply {bulkAction && bulkActions.find(a => a.value === bulkAction)?.label}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BulkOperations;