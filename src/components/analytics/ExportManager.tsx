
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Table, FileSpreadsheet, Loader2 } from 'lucide-react';
import { ExportLog } from '@/types/analytics';

interface ExportManagerProps {
  exports: ExportLog[];
  onExport: (reportId: string, exportType: 'pdf' | 'excel' | 'csv') => Promise<any>;
}

const ExportManager: React.FC<ExportManagerProps> = ({
  exports,
  onExport
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'completed':
        return <Download className="h-4 w-4 text-green-500" />;
      case 'failed':
        return <FileText className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getExportIcon = (exportType: string) => {
    switch (exportType) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'excel':
        return <FileSpreadsheet className="h-4 w-4" />;
      case 'csv':
        return <Table className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Quick Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Export</CardTitle>
          <CardDescription>
            Export current dashboard data in different formats
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => onExport('dashboard', 'pdf')}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Export PDF
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onExport('dashboard', 'excel')}
              className="flex items-center gap-2"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export Excel
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onExport('dashboard', 'csv')}
              className="flex items-center gap-2"
            >
              <Table className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Export History */}
      <Card>
        <CardHeader>
          <CardTitle>Export History</CardTitle>
          <CardDescription>
            Recent export requests and downloads
          </CardDescription>
        </CardHeader>
        <CardContent>
          {exports.length === 0 ? (
            <div className="text-center py-8">
              <Download className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No exports yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {exports.map((exportItem) => (
                <div 
                  key={exportItem.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    {getExportIcon(exportItem.export_type)}
                    <div>
                      <p className="font-medium text-sm">
                        {exportItem.export_type.toUpperCase()} Export
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(exportItem.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(exportItem.status)}>
                      <span className="flex items-center gap-1">
                        {getStatusIcon(exportItem.status)}
                        {exportItem.status}
                      </span>
                    </Badge>
                    
                    {exportItem.status === 'completed' && exportItem.file_url && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => window.open(exportItem.file_url, '_blank')}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ExportManager;
