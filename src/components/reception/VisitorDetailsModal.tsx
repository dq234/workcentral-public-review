import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  User,
  Mail,
  Phone,
  Building,
  Clock,
  Calendar,
  MapPin,
  FileText,
  Bell,
  CheckCircle,
  XCircle,
  Loader2,
} from 'lucide-react';
import { format } from 'date-fns';

interface VisitorDetailsModalProps {
  visitor: {
    id: string;
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
    company?: string;
    visitor_type?: string;
    purpose_of_visit?: string;
    host_name?: string;
    check_in_time: string;
    check_out_time?: string;
    status?: string;
    badge_number?: string;
    metadata?: Record<string, unknown>;
    notification_status?: string;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export const VisitorDetailsModal: React.FC<VisitorDetailsModalProps> = ({
  visitor,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState('details');

  if (!visitor) return null;

  const statusColor = {
    checked_in: 'bg-green-100 text-green-800',
    checked_out: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  }[visitor.status || 'checked_in'] || 'bg-gray-100 text-gray-800';

  const notificationStatusIcon = {
    pending: <Clock className="h-4 w-4 text-amber-500" />,
    sent: <CheckCircle className="h-4 w-4 text-green-500" />,
    delivered: <CheckCircle className="h-4 w-4 text-green-600" />,
    failed: <XCircle className="h-4 w-4 text-red-500" />,
    skipped: <Bell className="h-4 w-4 text-gray-400" />,
  }[visitor.notification_status || 'skipped'] || <Bell className="h-4 w-4 text-gray-400" />;

  const calculateDuration = () => {
    const start = new Date(visitor.check_in_time);
    const end = visitor.check_out_time ? new Date(visitor.check_out_time) : new Date();
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <span className="text-xl">
                {visitor.first_name} {visitor.last_name}
              </span>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={statusColor}>
                  {visitor.status?.replace('_', ' ') || 'Checked In'}
                </Badge>
                <Badge variant="outline">
                  {visitor.visitor_type?.replace('_', ' ') || 'Business'}
                </Badge>
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Visitor ID: {visitor.id.slice(0, 8)}...
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="metadata">Raw Data</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-4 space-y-4">
            {/* Contact Information */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Contact Information</h4>
              <div className="grid grid-cols-2 gap-4">
                {visitor.email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{visitor.email}</span>
                  </div>
                )}
                {visitor.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{visitor.phone}</span>
                  </div>
                )}
                {visitor.company && (
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{visitor.company}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Visit Information */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Visit Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Host: {visitor.host_name || 'Not specified'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{visitor.purpose_of_visit || 'General visit'}</span>
                </div>
                {visitor.badge_number && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Badge: {visitor.badge_number}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">Duration: {calculateDuration()}</span>
                </div>
              </div>
            </div>

            <Separator />

            {/* Notification Status */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm text-muted-foreground">Notification Status</h4>
              <div className="flex items-center gap-2">
                {notificationStatusIcon}
                <span className="text-sm capitalize">
                  {visitor.notification_status || 'No notification'} 
                </span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="timeline" className="mt-4">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Checked In</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(visitor.check_in_time), 'PPpp')}
                  </p>
                </div>
              </div>

              {visitor.check_out_time && (
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                    <Clock className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium">Checked Out</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(visitor.check_out_time), 'PPpp')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="metadata" className="mt-4">
            <ScrollArea className="h-[200px]">
              <pre className="text-xs bg-muted p-3 rounded-lg overflow-auto">
                {JSON.stringify(visitor.metadata || {}, null, 2)}
              </pre>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default VisitorDetailsModal;
