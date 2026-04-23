import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Plus, Download } from 'lucide-react';

const ContractTemplateLibrary: React.FC = () => {
  const templates = [
    { id: '1', name: 'Service Agreement Template', category: 'Commercial', downloads: 45 },
    { id: '2', name: 'NDA Template', category: 'Legal', downloads: 123 },
    { id: '3', name: 'Employment Contract', category: 'HR', downloads: 67 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Contract Template Library</h3>
        <Button size="sm"><Plus className="h-4 w-4 mr-2" />New Template</Button>
      </div>
      <div className="grid gap-4">
        {templates.map((template) => (
          <Card key={template.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5" />
                <div>
                  <h4 className="font-medium">{template.name}</h4>
                  <Badge variant="outline">{template.category}</Badge>
                </div>
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4" />
              </Button>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ContractTemplateLibrary;