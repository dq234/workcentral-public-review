import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, User, Building, Clock, CheckCircle2, Zap, Loader2 } from 'lucide-react';
import { useReceptionData } from '@/hooks/useReceptionData';
import { useToast } from '@/hooks/use-toast';

interface VisitorSearchProps {
  open: boolean;
  onClose: () => void;
  onVisitorSelect?: (visitor: any) => void;
}

export const VisitorSearch: React.FC<VisitorSearchProps> = ({ open, onClose, onVisitorSelect }) => {
  const { toast } = useToast();
  const { visitors, isLoading, checkInVisitor, isCheckingIn } = useReceptionData();
  const [searchQuery, setSearchQuery] = useState('');
  const [quickCheckInId, setQuickCheckInId] = useState<string | null>(null);

  const filteredVisitors = visitors?.filter(visitor => {
    const query = searchQuery.toLowerCase();
    return (
      visitor.first_name?.toLowerCase().includes(query) ||
      visitor.last_name?.toLowerCase().includes(query) ||
      visitor.company?.toLowerCase().includes(query) ||
      visitor.email?.toLowerCase().includes(query) ||
      visitor.phone?.includes(query)
    );
  }) || [];

  const handleSelectVisitor = (visitor: any) => {
    onVisitorSelect?.(visitor);
    toast({
      title: "Visitor Selected",
      description: `${visitor.first_name} ${visitor.last_name} selected`
    });
    onClose();
  };

  const handleQuickCheckIn = async (visitor: any, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    setQuickCheckInId(visitor.id);
    
    try {
      await new Promise<void>((resolve, reject) => {
        checkInVisitor({
          first_name: visitor.first_name,
          last_name: visitor.last_name,
          email: visitor.email || '',
          phone: visitor.phone || '',
          company: visitor.company || '',
          visitor_type: visitor.visitor_type || 'business',
          purpose_of_visit: visitor.purpose_of_visit || 'Return visit',
          host_name: visitor.host_name || '',
          host_email: visitor.host_email || '',
          expected_duration: visitor.expected_duration || 60,
        }, {
          onSuccess: () => {
            toast({
              title: "Quick Check-In Complete",
              description: `${visitor.first_name} ${visitor.last_name} has been checked in successfully.`,
            });
            onClose();
            resolve();
          },
          onError: (error: Error) => {
            toast({
              title: "Check-In Failed",
              description: error.message || "Failed to check in visitor. Please try again.",
              variant: "destructive",
            });
            reject(error);
          }
        });
      });
    } catch (error) {
      console.error('Quick check-in error:', error);
    } finally {
      setQuickCheckInId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'checked_in':
        return <Badge className="bg-green-100 text-green-800">Checked In</Badge>;
      case 'checked_out':
        return <Badge variant="secondary">Checked Out</Badge>;
      case 'expected':
        return <Badge className="bg-blue-100 text-blue-800">Expected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Check if visitor can use quick check-in (not currently checked in)
  const canQuickCheckIn = (visitor: any) => {
    return visitor.status !== 'checked_in';
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search Visitors
          </DialogTitle>
          <DialogDescription>
            Find returning visitors for quick re-check-in or select to populate form
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, company, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
          </div>

          {/* Quick Check-In Hint */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-md">
            <Zap className="h-4 w-4 text-primary" />
            <span>Use <strong>Quick Re-Check-In</strong> to instantly check in returning visitors</span>
          </div>

          {/* Results */}
          <div className="border rounded-lg divide-y max-h-[400px] overflow-y-auto">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">
                Loading visitors...
              </div>
            ) : filteredVisitors.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                {searchQuery ? 'No visitors found matching your search' : 'No visitors registered yet'}
              </div>
            ) : (
              filteredVisitors.map((visitor) => (
                <div
                  key={visitor.id}
                  className="p-4 hover:bg-muted/50 cursor-pointer transition-colors"
                  onClick={() => handleSelectVisitor(visitor)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">
                          {visitor.first_name} {visitor.last_name}
                        </h4>
                        {getStatusBadge(visitor.status)}
                      </div>
                      
                      {visitor.company && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Building className="h-3 w-3" />
                          {visitor.company}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {visitor.email && (
                          <span>{visitor.email}</span>
                        )}
                        {visitor.phone && (
                          <span>{visitor.phone}</span>
                        )}
                      </div>

                      {visitor.purpose_of_visit && (
                        <p className="text-sm text-muted-foreground">
                          Purpose: {visitor.purpose_of_visit}
                        </p>
                      )}

                      {visitor.check_in_time && (
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          Last visit: {new Date(visitor.check_in_time).toLocaleString()}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2">
                      {canQuickCheckIn(visitor) && (
                        <Button 
                          variant="default" 
                          size="sm"
                          className="gap-1"
                          onClick={(e) => handleQuickCheckIn(visitor, e)}
                          disabled={quickCheckInId === visitor.id || isCheckingIn}
                        >
                          {quickCheckInId === visitor.id ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              Checking In...
                            </>
                          ) : (
                            <>
                              <Zap className="h-3 w-3" />
                              Quick Re-Check-In
                            </>
                          )}
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        Select to Edit
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
