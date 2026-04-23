import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RefreshCw, Users, FileText, Calendar, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBulkStatusUpdates } from '@/hooks/bulk/useBulkStatusUpdates';

interface BulkItem {
  id: string;
  name: string;
  currentStatus: string;
  type: 'contact' | 'document' | 'task' | 'booking';
  lastUpdated: string;
  metadata?: any;
}

const BulkStatusUpdates: React.FC = () => {
  const { toast } = useToast();
  const { 
    updateBulkStatuses, 
    isLoading, 
    progress,
    batchStatus 
  } = useBulkStatusUpdates();

  const [selectedItems, setSelectedItems] = useState<BulkItem[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Items populated from selected records
  const items: BulkItem[] = [];

  const statusOptions = {
    contact: ['active', 'inactive', 'pending', 'archived'],
    document: ['draft', 'pending', 'approved', 'rejected', 'completed'],
    task: ['todo', 'in_progress', 'completed', 'cancelled'],
    booking: ['pending', 'confirmed', 'cancelled', 'completed']
  };

  const filteredItems = filterType === 'all' 
    ? items 
    : items.filter(item => item.type === filterType);

  const handleItemToggle = (item: BulkItem, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, item]);
    } else {
      setSelectedItems(prev => prev.filter(i => i.id !== item.id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(filteredItems);
    } else {
      setSelectedItems([]);
    }
  };

  const handleBulkUpdate = async () => {
    if (!newStatus || selectedItems.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please select items and a new status",
        variant: "destructive"
      });
      return;
    }

    try {
      await updateBulkStatuses({
        items: selectedItems.map(item => ({
          id: item.id,
          type: item.type,
          currentStatus: item.currentStatus,
          newStatus
        }))
      });

      toast({
        title: "Bulk Update Started",
        description: `Status update initiated for ${selectedItems.length} items`
      });

      // Reset selection
      setSelectedItems([]);
      setNewStatus('');
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Failed to initiate bulk status update",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      active: 'bg-green-500',
      inactive: 'bg-gray-500',
      pending: 'bg-yellow-500',
      completed: 'bg-blue-500',
      cancelled: 'bg-red-500',
      approved: 'bg-green-500',
      rejected: 'bg-red-500',
      draft: 'bg-gray-500',
      confirmed: 'bg-green-500',
      in_progress: 'bg-blue-500',
      todo: 'bg-orange-500',
      archived: 'bg-gray-400'
    };
    return colors[status] || 'bg-gray-500';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'contact': return <Users className="h-4 w-4" />;
      case 'document': return <FileText className="h-4 w-4" />;
      case 'task': return <CheckCircle className="h-4 w-4" />;
      case 'booking': return <Calendar className="h-4 w-4" />;
      default: return <RefreshCw className="h-4 w-4" />;
    }
  };

  const getAllStatusOptions = () => {
    const selectedTypes = [...new Set(selectedItems.map(item => item.type))];
    if (selectedTypes.length === 1) {
      return statusOptions[selectedTypes[0] as keyof typeof statusOptions] || [];
    }
    return Object.values(statusOptions).flat().filter((value, index, self) => self.indexOf(value) === index);
  };

  return (
    <div className="space-y-6">
      {/* Filter and Selection Controls */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Filter by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="contact">Contacts</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
                <SelectItem value="task">Tasks</SelectItem>
                <SelectItem value="booking">Bookings</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">New Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {getAllStatusOptions().map(status => (
                  <SelectItem key={status} value={status}>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(status)}`} />
                      {status.replace('_', ' ')}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Selection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                onCheckedChange={handleSelectAll}
              />
              <span className="text-sm">
                Select All ({selectedItems.length}/{filteredItems.length})
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Items List */}
      <Card>
        <CardHeader>
          <CardTitle>Items for Bulk Update</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50">
                <Checkbox
                  checked={selectedItems.some(i => i.id === item.id)}
                  onCheckedChange={(checked) => handleItemToggle(item, checked as boolean)}
                />
                
                <div className="flex items-center gap-2">
                  {getTypeIcon(item.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{item.name}</span>
                    <Badge variant="outline" className="capitalize">
                      {item.type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(item.currentStatus)}`} />
                      {item.currentStatus.replace('_', ' ')}
                    </div>
                    <span>•</span>
                    <span>Updated {item.lastUpdated}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Progress */}
      {isLoading && (
        <Card>
          <CardHeader>
            <CardTitle>Update Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progress} className="w-full" />
            <div className="text-sm text-muted-foreground">
              {batchStatus} - {progress}% complete
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleBulkUpdate} 
          disabled={isLoading || selectedItems.length === 0 || !newStatus}
          className="flex items-center gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Update {selectedItems.length} Items
        </Button>
      </div>
    </div>
  );
};

export default BulkStatusUpdates;