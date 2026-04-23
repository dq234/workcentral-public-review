import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileEdit } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';

interface DocumentEditorProps {
  document?: any;
  onSave?: (data: any) => void;
  onTitleChange?: (title: string) => void;
  workspace_id?: string;
}

const DocumentEditor: React.FC<DocumentEditorProps> = ({ document, onSave, onTitleChange, workspace_id }) => {
  return (
    <div className="h-full p-6">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Document Editor</CardTitle>
        </CardHeader>
        <CardContent>
          <GovernedDisclosure icon={FileEdit} moduleName="Document Editor" variant="progressive" />
        </CardContent>
      </Card>
    </div>
  );
};

export default DocumentEditor;
