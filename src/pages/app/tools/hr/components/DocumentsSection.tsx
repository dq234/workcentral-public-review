import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, Upload, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';

interface DocumentsSectionProps {
  limit?: number;
}

interface HRDocument {
  id: string;
  name: string;
  type: string;
  updated_at: string;
}

const DocumentsSection: React.FC<DocumentsSectionProps> = ({ limit = 5 }) => {
  const { user } = useAuth();

  // Fetch HR documents from storage
  // Note: This queries storage.objects which may be available via RPC or direct bucket access
  const { data: documents, isLoading } = useQuery<HRDocument[]>({
    queryKey: ['hr-documents', limit],
    queryFn: async (): Promise<HRDocument[]> => {
      // Try to list files from HR documents bucket
      try {
        const { data, error } = await supabase.storage
          .from('documents')
          .list('hr', {
            limit: limit,
            sortBy: { column: 'updated_at', order: 'desc' },
          });

        if (error) {
          console.log('HR documents bucket not available:', error.message);
          return [];
        }

        return (data || []).map(file => ({
          id: file.id || file.name,
          name: file.name,
          type: file.metadata?.mimetype || 'document',
          updated_at: file.updated_at || new Date().toISOString(),
        }));
      } catch {
        return [];
      }
    },
    enabled: !!user,
  });

  // Default HR document types for empty state guidance
  const defaultDocumentTypes = [
    'Employee Handbook',
    'HR Policy',
    'Onboarding Checklist',
    'Performance Review Form',
    'Leave Application Form',
  ];

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-base font-medium">HR Documents</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const hasDocuments = documents && documents.length > 0;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium">HR Documents</CardTitle>
        <Button variant="outline" size="sm" className="gap-1">
          <Upload className="h-4 w-4" />
          Upload
        </Button>
      </CardHeader>
      <CardContent>
        {hasDocuments ? (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between py-2 border-b last:border-0"
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="font-medium">{doc.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Updated {format(new Date(doc.updated_at), 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-4">
              No HR documents uploaded yet
            </p>
            <p className="text-xs text-muted-foreground">
              Common documents include: {defaultDocumentTypes.slice(0, 3).join(', ')}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentsSection;
