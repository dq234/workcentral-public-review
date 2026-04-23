import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, Package, Scan, Forward, MapPin, Clock } from 'lucide-react';

export const MailHandlingPanel: React.FC = () => {
  const [selectedMail, setSelectedMail] = useState<string | null>(null);

  // Mock mail data
  const mailItems = [
    {
      id: '1',
      type: 'package',
      sender: 'DHL Express',
      subject: 'Business Documents Package',
      receivedDate: '2024-02-18T10:30:00',
      status: 'ready_for_pickup',
      size: 'Medium',
      tracking: 'DHL12345678',
      urgent: true
    },
    {
      id: '2',
      type: 'letter',
      sender: 'Lagos State Government',
      subject: 'Tax Assessment Notice',
      receivedDate: '2024-02-17T14:15:00',
      status: 'delivered',
      size: 'Standard',
      tracking: null,
      urgent: false
    },
    {
      id: '3',
      type: 'package',
      sender: 'FedEx',
      subject: 'Contract Documents',
      receivedDate: '2024-02-16T09:45:00',
      status: 'scanned',
      size: 'Small',
      tracking: 'FX987654321',
      urgent: false
    },
    {
      id: '4',
      type: 'letter',
      sender: 'Nigerian Banking Association',
      subject: 'Membership Information',
      receivedDate: '2024-02-15T16:20:00',
      status: 'forwarded',
      size: 'Standard',
      tracking: null,
      urgent: false
    },
    {
      id: '5',
      type: 'package',
      sender: 'Courier Plus',
      subject: 'Legal Documents',
      receivedDate: '2024-02-18T08:00:00',
      status: 'processing',
      size: 'Large',
      tracking: 'CP123456789',
      urgent: true
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ready_for_pickup':
        return <Badge variant="destructive">Ready for Pickup</Badge>;
      case 'delivered':
        return <Badge variant="default">Delivered</Badge>;
      case 'scanned':
        return <Badge variant="secondary">Scanned</Badge>;
      case 'forwarded':
        return <Badge variant="outline">Forwarded</Badge>;
      case 'processing':
        return <Badge variant="secondary">Processing</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getMailIcon = (type: string) => {
    return type === 'package' ? Package : Mail;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const handleAction = (action: string, mailId: string) => {
    console.log(`${action} action for mail ${mailId}`);
  };

  // Filter for pending items that need attention
  const pendingItems = mailItems.filter(item => 
    item.status === 'ready_for_pickup' || item.status === 'processing'
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Mail & Package Handling
          </CardTitle>
          {pendingItems.length > 0 && (
            <Badge variant="destructive">
              {pendingItems.length} pending
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{mailItems.length}</p>
              <p className="text-xs text-blue-600">Total Items</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-red-50 border border-red-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{pendingItems.length}</p>
              <p className="text-xs text-red-600">Pending Pickup</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-green-50 border border-green-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {mailItems.filter(item => item.status === 'scanned').length}
              </p>
              <p className="text-xs text-green-600">Scanned</p>
            </div>
          </div>
          <div className="p-3 rounded-lg bg-purple-50 border border-purple-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {mailItems.filter(item => item.status === 'forwarded').length}
              </p>
              <p className="text-xs text-purple-600">Forwarded</p>
            </div>
          </div>
        </div>

        {/* Mail Items List */}
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Recent Mail & Packages</h4>
          {mailItems.map((item) => {
            const MailIcon = getMailIcon(item.type);
            return (
              <div
                key={item.id}
                className={`p-4 rounded-lg border transition-colors ${
                  item.urgent 
                    ? 'border-red-200 bg-red-50' 
                    : 'border-gray-200 bg-card hover:bg-accent/50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      item.urgent ? 'bg-red-100' : 'bg-primary/10'
                    }`}>
                      <MailIcon className={`h-5 w-5 ${
                        item.urgent ? 'text-red-600' : 'text-primary'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-sm">{item.subject}</h3>
                        {item.urgent && (
                          <Badge variant="destructive" className="text-xs">Urgent</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        From: {item.sender}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(item.receivedDate)}
                        </span>
                        <span>Size: {item.size}</span>
                        {item.tracking && (
                          <span>Tracking: {item.tracking}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getStatusBadge(item.status)}
                    <div className="flex gap-1">
                      {item.status === 'ready_for_pickup' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAction('pickup', item.id)}
                        >
                          <MapPin className="h-3 w-3 mr-1" />
                          Schedule Pickup
                        </Button>
                      )}
                      {item.status === 'delivered' && (
                        <>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleAction('scan', item.id)}
                          >
                            <Scan className="h-3 w-3 mr-1" />
                            Request Scan
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleAction('forward', item.id)}
                          >
                            <Forward className="h-3 w-3 mr-1" />
                            Forward
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="pt-4 border-t">
          <h4 className="font-medium text-sm mb-3">Mail Services</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            <Button variant="outline" size="sm" className="justify-start">
              <Scan className="h-4 w-4 mr-2" />
              Request Scan & Email
            </Button>
            <Button variant="outline" size="sm" className="justify-start">
              <Forward className="h-4 w-4 mr-2" />
              Forward Mail
            </Button>
            <Button variant="outline" size="sm" className="justify-start">
              <MapPin className="h-4 w-4 mr-2" />
              Schedule Pickup
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};