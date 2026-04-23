import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SpreadsheetEditorProps {
  document?: any;
  onSave?: (data: any) => void;
  onTitleChange?: (title: string) => void;
  workspace_id?: string;
}

const SpreadsheetEditor: React.FC<SpreadsheetEditorProps> = ({ document, onSave, onTitleChange, workspace_id }) => {
  return (
    <div className="h-full p-6">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Spreadsheet Editor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96">
            <p className="text-muted-foreground">Spreadsheet editor being developed...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SpreadsheetEditor;