import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Upload, Download, Eye, Trash2 } from 'lucide-react';

const ClientDocumentsTab: React.FC = () => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Document Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-2 text-sm font-semibold">KYC Document Management</h3>
            <p className="mt-1 text-sm text-muted-foreground mb-4">
              Upload and manage client documents including CAC docs, utility bills, company logos, and identification documents.
            </p>
            <Button className="gap-2">
              <Upload className="h-4 w-4" />
              Upload Documents
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientDocumentsTab;