import React from 'react';
import { Button } from '@/components/ui/button';
import { ImportExportToolbar } from './ImportExportToolbar';
import { useToolAccess } from '@/hooks/useToolAccess';
import { ToolId } from '@/config/customerApp';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ToolPageLayoutProps {
  toolId: ToolId;
  title: string;
  description: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  onImport?: (format: 'csv' | 'excel' | 'json') => void;
  onExport?: (format: 'csv' | 'excel' | 'pdf') => void;
  importFormats?: ('csv' | 'excel' | 'json')[];
  exportFormats?: ('csv' | 'excel' | 'pdf')[];
}

export const ToolPageLayout: React.FC<ToolPageLayoutProps> = ({
  toolId,
  title,
  description,
  children,
  actions,
  onImport,
  onExport,
  importFormats,
  exportFormats
}) => {
  const { planTier, getToolLimits } = useToolAccess();
  const limits = getToolLimits(toolId);

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{title}</h1>
            <Badge variant={planTier === 'premium' ? 'default' : 'secondary'}>
              {planTier}
            </Badge>
          </div>
          <p className="text-muted-foreground">{description}</p>
          
          {/* Plan Limits Display */}
          {Object.keys(limits).length > 0 && (
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              {Object.entries(limits).map(([key, value]) => (
                <span key={key} className="px-2 py-1 bg-muted rounded-md">
                  {key}: {value === 'unlimited' ? '∞' : String(value)}
                </span>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex gap-2 items-center">
          {/* Import/Export Toolbar */}
          {(onImport || onExport) && (
            <ImportExportToolbar
              onImport={onImport || (() => {})}
              onExport={onExport || (() => {})}
              importFormats={importFormats}
              exportFormats={exportFormats}
            />
          )}
          
          {/* Custom Actions */}
          {actions}
        </div>
      </div>
      
      <Separator />
      
      {/* Main Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  );
};