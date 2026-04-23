
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { FileText } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface DocumentsTabProps {
  documents: Record<string, boolean> | null;
}

const DocumentsTab: React.FC<DocumentsTabProps> = ({ documents }) => {
  return (
    <Card>
      <CardContent className="pt-6">
        <h2 className="text-xl font-semibold mb-4">Registration Documents</h2>
        
        {!documents ? (
          <p className="text-muted-foreground">No documents available yet. Complete your business registration process to generate documents.</p>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4 border border-dashed">
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <FileText className={`h-8 w-8 mb-2 ${documents["ein-form"] ? "text-green-500" : "text-muted-foreground"}`} />
                  <h3 className="font-medium">EIN Form</h3>
                  <p className="text-sm text-muted-foreground mb-2">Tax ID Form</p>
                  {documents["ein-form"] ? (
                    <Badge className="bg-green-100 text-green-800">Available</Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                </div>
              </Card>
              
              <Card className="p-4 border border-dashed">
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <FileText className={`h-8 w-8 mb-2 ${documents["articles"] ? "text-green-500" : "text-muted-foreground"}`} />
                  <h3 className="font-medium">Articles of Organization</h3>
                  <p className="text-sm text-muted-foreground mb-2">Formation Document</p>
                  {documents["articles"] ? (
                    <Badge className="bg-green-100 text-green-800">Available</Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                </div>
              </Card>
              
              <Card className="p-4 border border-dashed">
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <FileText className={`h-8 w-8 mb-2 ${documents["operating-agreement"] ? "text-green-500" : "text-muted-foreground"}`} />
                  <h3 className="font-medium">Operating Agreement</h3>
                  <p className="text-sm text-muted-foreground mb-2">Internal Document</p>
                  {documents["operating-agreement"] ? (
                    <Badge className="bg-green-100 text-green-800">Available</Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentsTab;
