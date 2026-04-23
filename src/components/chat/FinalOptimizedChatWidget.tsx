
import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FinalOptimizedChatWidgetProps {
  enableEnterpriseFeatures?: boolean;
}

const FinalOptimizedChatWidget: React.FC<FinalOptimizedChatWidgetProps> = ({
  enableEnterpriseFeatures = false
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isOpen ? (
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-full w-14 h-14 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          size="icon"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      ) : (
        <div className="bg-background border rounded-lg shadow-xl w-80 h-96">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="font-semibold">Chat Support</h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="p-4">
            <p className="text-sm text-muted-foreground">
              Hello! How can we help you today?
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinalOptimizedChatWidget;
