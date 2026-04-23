import React from 'react';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Download, Upload, FileSpreadsheet, FileText } from 'lucide-react';

interface ImportExportToolbarProps {
  onImport: (format: 'csv' | 'excel' | 'json') => void;
  onExport: (format: 'csv' | 'excel' | 'pdf') => void;
  importFormats?: ('csv' | 'excel' | 'json')[];
  exportFormats?: ('csv' | 'excel' | 'pdf')[];
  disabled?: boolean;
}

export const ImportExportToolbar: React.FC<ImportExportToolbarProps> = ({
  onImport,
  onExport,
  importFormats = ['csv', 'excel', 'json'],
  exportFormats = ['csv', 'excel', 'pdf'],
  disabled = false
}) => {
  const formatIcons = {
    csv: FileSpreadsheet,
    excel: FileSpreadsheet,
    json: FileText,
    pdf: FileText
  };

  return (
    <div className="flex gap-2">
      {/* Import Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={disabled}>
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {importFormats.map((format) => {
            const Icon = formatIcons[format];
            return (
              <DropdownMenuItem 
                key={format} 
                onClick={() => onImport(format)}
              >
                <Icon className="h-4 w-4 mr-2" />
                Import {format.toUpperCase()}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Export Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={disabled}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {exportFormats.map((format) => {
            const Icon = formatIcons[format];
            return (
              <DropdownMenuItem 
                key={format} 
                onClick={() => onExport(format)}
              >
                <Icon className="h-4 w-4 mr-2" />
                Export {format.toUpperCase()}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};