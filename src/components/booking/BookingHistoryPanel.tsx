
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { History, RefreshCw } from 'lucide-react';
import { useBookingHistory } from '@/hooks/useBookingHistory';

interface BookingHistoryPanelProps {
  onRebook: (bookingData: any) => void;
}

export const BookingHistoryPanel: React.FC<BookingHistoryPanelProps> = ({
  onRebook
}) => {
  const { history, loading, rebookFromHistory } = useBookingHistory();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <History className="w-5 h-5 mr-2" />
            Loading History...
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (history.length === 0) {
    return null;
  }

  const handleRebook = (historyItem: any) => {
    const rebookData = rebookFromHistory(historyItem);
    onRebook(rebookData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <History className="w-5 h-5 mr-2" />
          Recent Bookings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {history.slice(0, 3).map((item) => (
          <div
            key={item.id}
            className="p-3 border rounded-lg space-y-2"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-sm">{item.serviceName}</h4>
                <p className="text-xs text-muted-foreground">
                  {item.date} at {item.time}
                </p>
              </div>
              <Badge 
                variant={item.status === 'confirmed' ? 'default' : 'secondary'}
              >
                {item.status}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                ₦{item.amount.toLocaleString()}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRebook(item)}
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Rebook
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
