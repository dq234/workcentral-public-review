import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlusCircle, FileText, Import } from 'lucide-react';

interface ToolEmptyStateProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  onImport?: () => void;
  icon?: React.ComponentType<{ className?: string }>;
  showImport?: boolean;
}

export const ToolEmptyState: React.FC<ToolEmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  onImport,
  icon: Icon = FileText,
  showImport = true
}) => {
  return (
    <Card className="border-dashed border-2">
      <CardContent className="flex flex-col items-center justify-center py-12">
        <Icon className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-muted-foreground text-center mb-6 max-w-sm">
          {description}
        </p>
        <div className="flex gap-3">
          <Button onClick={onAction}>
            <PlusCircle className="h-4 w-4 mr-2" />
            {actionLabel}
          </Button>
          {showImport && onImport && (
            <Button variant="outline" onClick={onImport}>
              <Import className="h-4 w-4 mr-2" />
              Import Data
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};