import { useState } from 'react';
import { toast } from 'sonner';

export type ImportFormat = 'csv' | 'excel' | 'json';
export type ExportFormat = 'csv' | 'excel' | 'pdf';

interface UseImportExportOptions {
  onImportComplete?: (data: any[]) => void;
  validateData?: (data: any[]) => boolean;
}

export const useImportExport = ({ onImportComplete, validateData }: UseImportExportOptions = {}) => {
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleImport = async (format: ImportFormat) => {
    setImporting(true);
    
    try {
      // Create file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = getAcceptTypes(format);
      
      return new Promise<void>((resolve, reject) => {
        input.onchange = async (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (!file) {
            reject(new Error('No file selected'));
            return;
          }

          try {
            const data = await parseFile(file, format);
            
            if (validateData && !validateData(data)) {
              throw new Error('Invalid data format');
            }

            onImportComplete?.(data);
            toast.success(`Successfully imported ${data.length} records`);
            resolve();
          } catch (error) {
            console.error('Import error:', error);
            toast.error(`Failed to import file: ${error instanceof Error ? error.message : 'Unknown error'}`);
            reject(error);
          }
        };
        
        input.click();
      });
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Failed to import file');
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async (data: any[], filename: string, format: ExportFormat) => {
    setExporting(true);
    
    try {
      let blob: Blob;
      let mimeType: string;
      let extension: string;

      switch (format) {
        case 'csv':
          blob = createCSVBlob(data);
          mimeType = 'text/csv';
          extension = 'csv';
          break;
        case 'excel':
          blob = await createExcelBlob(data);
          mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
          extension = 'xlsx';
          break;
        case 'pdf':
          blob = await createPDFBlob(data);
          mimeType = 'application/pdf';
          extension = 'pdf';
          break;
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

      // Download the file
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${extension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Successfully exported ${data.length} records as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error(`Failed to export as ${format.toUpperCase()}`);
    } finally {
      setExporting(false);
    }
  };

  return {
    importing,
    exporting,
    handleImport,
    handleExport
  };
};

// Helper functions
const getAcceptTypes = (format: ImportFormat): string => {
  switch (format) {
    case 'csv':
      return '.csv,text/csv';
    case 'excel':
      return '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel';
    case 'json':
      return '.json,application/json';
    default:
      return '';
  }
};

const parseFile = async (file: File, format: ImportFormat): Promise<any[]> => {
  const text = await file.text();
  
  switch (format) {
    case 'csv':
      return parseCSV(text);
    case 'json':
      return JSON.parse(text);
    case 'excel':
      // For Excel, we'd need a library like xlsx
      throw new Error('Excel import requires additional dependencies');
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
};

const parseCSV = (text: string): any[] => {
  const lines = text.split('\n').filter(line => line.trim());
  if (lines.length === 0) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const data = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    const row: any = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    data.push(row);
  }
  
  return data;
};

const createCSVBlob = (data: any[]): Blob => {
  if (data.length === 0) return new Blob([''], { type: 'text/csv' });
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
  ].join('\n');
  
  return new Blob([csvContent], { type: 'text/csv' });
};

const createExcelBlob = async (data: any[]): Promise<Blob> => {
  // Placeholder for Excel export - would need xlsx library
  throw new Error('Excel export requires additional dependencies');
};

const createPDFBlob = async (data: any[]): Promise<Blob> => {
  // Placeholder for PDF export - would need jsPDF or similar
  throw new Error('PDF export requires additional dependencies');
};