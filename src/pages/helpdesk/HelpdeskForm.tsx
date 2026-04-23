
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MessageSquare, Plus, ArrowRight } from 'lucide-react';

export const HelpdeskForm: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="text-center py-8">
        <Plus className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Ticket Creation Moved</h3>
        <p className="text-muted-foreground mb-6">
          Ticket creation has been moved to the internal support module with enhanced forms and better workflow integration.
        </p>
        <div className="space-y-2">
          <Button size="lg" className="w-full" onClick={() => navigate('/internal/support')}>
            <ArrowRight className="h-4 w-4 mr-2" />
            Create Ticket in Support Hub
          </Button>
          <p className="text-sm text-muted-foreground">
            Use the new ticket creation interface with improved features and better tracking.
          </p>
        </div>
      </div>
    </div>
  );
};
