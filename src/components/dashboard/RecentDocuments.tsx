
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, Eye } from 'lucide-react';

interface Document {
  id: string;
  name: string;
  type: string;
  date: string;
  size: string;
}

interface RecentDocumentsProps {
  documents?: Document[];
}

export const RecentDocuments: React.FC<RecentDocumentsProps> = ({ 
  documents = [] 
}) => {
  if (documents.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No recent documents</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {documents.slice(0, 5).map((doc) => (
        <Card key={doc.id} className="p-3">
          <CardContent className="p-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="font-medium text-sm">{doc.name}</div>
                  <div className="text-xs text-gray-500">
                    {doc.type} • {doc.size} • {new Date(doc.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
