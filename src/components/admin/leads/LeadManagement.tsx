
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Users, Mail, Phone, Calendar } from 'lucide-react';

const LeadManagement: React.FC = () => {
  const { toast } = useToast();

  const handleAction = (action: string) => {
    toast({
      title: "Lead Action",
      description: `${action} functionality is being processed.`,
    });
  };

  const handleError = () => {
    toast({
      title: "Error",
      description: "Failed to process lead action.",
      variant: "destructive",
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Lead Management</h1>
        <p className="text-muted-foreground">
          Manage and track your sales leads effectively
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">847</div>
            <p className="text-xs text-green-600">+15% from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Email Campaigns
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={() => handleAction("Email Campaign")}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Launch Email Campaign
            </button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Call Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <button 
              onClick={handleError}
              className="w-full p-4 border rounded-lg hover:bg-gray-50"
            >
              Test Error Handling
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LeadManagement;
