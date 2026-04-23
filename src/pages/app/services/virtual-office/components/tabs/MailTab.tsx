
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Mail } from 'lucide-react';

const MailTab: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mail Management</CardTitle>
        <CardDescription>View and manage your incoming mail</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-10">
          <Mail className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-lg font-medium mb-2">No Mail Yet</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            You don't have any mail yet. When you receive mail, it will appear here for you to manage.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default MailTab;
