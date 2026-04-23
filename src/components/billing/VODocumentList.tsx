import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Download, File, Award, MapPin } from 'lucide-react';
import { VODocument } from '@/hooks/billing/useVOSubscription';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface VODocumentListProps {
  documents: VODocument[];
  loading?: boolean;
}

const documentIcons: Record<string, React.ReactNode> = {
  'address_confirmation': <MapPin className="h-5 w-5 text-blue-600" />,
  'subscription_certificate': <Award className="h-5 w-5 text-amber-600" />,
  'welcome_letter': <FileText className="h-5 w-5 text-green-600" />,
  'receipt': <File className="h-5 w-5 text-purple-600" />,
  'invoice': <FileText className="h-5 w-5 text-primary" />
};

const documentLabels: Record<string, string> = {
  'address_confirmation': 'Address Confirmation Letter',
  'subscription_certificate': 'Virtual Office Certificate',
  'welcome_letter': 'Welcome Letter',
  'receipt': 'Payment Receipt',
  'invoice': 'Invoice'
};

export const VODocumentList: React.FC<VODocumentListProps> = ({ documents, loading }) => {
  const handleDownload = async (doc: VODocument) => {
    try {
      const { data, error } = await supabase.storage
        .from('vo-documents')
        .download(doc.storagePath);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = doc.name || `${doc.type}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      toast.error('Failed to download document');
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2].map(i => (
              <div key={i} className="h-14 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (documents.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Documents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-6">
            Your documents will appear here after subscription activation.
          </p>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>Documents you'll receive:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Address Confirmation Letter</li>
              <li>Virtual Office Certificate</li>
              <li>Welcome Package</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Documents
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between py-3 px-4 border rounded-lg hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  {documentIcons[doc.type] || <File className="h-5 w-5" />}
                </div>
                <div>
                  <p className="font-medium">
                    {documentLabels[doc.type] || doc.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(doc.createdAt), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(doc)}
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default VODocumentList;
