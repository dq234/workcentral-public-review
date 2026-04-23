import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Save,
  Share,
  Download,
  Users,
  History,
  FileSpreadsheet,
  Plus,
  Minus,
  BarChart3,
  Calculator,
  Filter,
  SortAsc,
  SortDesc,
  Palette,
  Bold,
  Italic,
  AlignLeft,
  AlignCenter,
  AlignRight
} from "lucide-react";
import { Document, ActiveCollaborator } from "@/types/office-suite";
import { cn } from "@/lib/utils";

interface SpreadsheetCell {
  value: string;
  formula?: string;
  style?: {
    fontWeight?: 'bold' | 'normal';
    fontStyle?: 'italic' | 'normal';
    textAlign?: 'left' | 'center' | 'right';
    backgroundColor?: string;
    color?: string;
    border?: string;
  };
}

interface SpreadsheetData {
  [key: string]: SpreadsheetCell;
}

interface SpreadsheetEditorProps {
  document: Document;
  onSave: (content: any) => void;
  onTitleChange: (title: string) => void;
}

export const SpreadsheetEditor = ({ document, onSave, onTitleChange }: SpreadsheetEditorProps) => {
  const [title, setTitle] = useState(document.title);
  const [data, setData] = useState<SpreadsheetData>({});
  const [selectedCell, setSelectedCell] = useState<string | null>(null);
  const [formulaBarValue, setFormulaBarValue] = useState('');
  const [activeCollaborators] = useState<ActiveCollaborator[]>(
    document.collaboration_data.active_collaborators
  );
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  const gridRef = useRef<HTMLDivElement>(null);

  const rows = 50;
  const cols = 26;

  // Generate column headers (A, B, C, ..., Z, AA, AB, etc.)
  const getColumnLabel = (index: number): string => {
    let result = '';
    while (index >= 0) {
      result = String.fromCharCode(65 + (index % 26)) + result;
      index = Math.floor(index / 26) - 1;
    }
    return result;
  };

  // Initialize with sample data
  useEffect(() => {
    const sampleData: SpreadsheetData = {
      'A1': { value: 'Product', style: { fontWeight: 'bold' } },
      'B1': { value: 'Q1 Sales', style: { fontWeight: 'bold' } },
      'C1': { value: 'Q2 Sales', style: { fontWeight: 'bold' } },
      'D1': { value: 'Total', style: { fontWeight: 'bold' } },
      'A2': { value: 'Widget A' },
      'B2': { value: '10000' },
      'C2': { value: '12000' },
      'D2': { value: '22000', formula: '=B2+C2' },
      'A3': { value: 'Widget B' },
      'B3': { value: '8500' },
      'C3': { value: '9200' },
      'D3': { value: '17700', formula: '=B3+C3' },
      'A4': { value: 'Widget C' },
      'B4': { value: '15000' },
      'C4': { value: '18000' },
      'D4': { value: '33000', formula: '=B4+C4' },
      'A5': { value: 'Total', style: { fontWeight: 'bold' } },
      'B5': { value: '33500', formula: '=SUM(B2:B4)', style: { fontWeight: 'bold' } },
      'C5': { value: '39200', formula: '=SUM(C2:C4)', style: { fontWeight: 'bold' } },
      'D5': { value: '72700', formula: '=SUM(D2:D4)', style: { fontWeight: 'bold' } }
    };
    setData(sampleData);
  }, []);

  // Auto-save functionality
  useEffect(() => {
    const timer = setTimeout(() => {
      setAutoSaveStatus('saving');
      try {
        onSave(data);
        setAutoSaveStatus('saved');
      } catch (error) {
        setAutoSaveStatus('error');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [data, onSave]);

  const handleCellClick = (cellId: string) => {
    setSelectedCell(cellId);
    const cell = data[cellId];
    setFormulaBarValue(cell?.formula || cell?.value || '');
  };

  const handleCellChange = (cellId: string, value: string) => {
    setData(prev => ({
      ...prev,
      [cellId]: {
        ...prev[cellId],
        value: value,
        formula: value.startsWith('=') ? value : undefined
      }
    }));
  };

  const handleFormulaBarChange = (value: string) => {
    setFormulaBarValue(value);
    if (selectedCell) {
      handleCellChange(selectedCell, value);
    }
  };

  const formatCell = (style: Partial<SpreadsheetCell['style']>) => {
    if (selectedCell) {
      setData(prev => ({
        ...prev,
        [selectedCell]: {
          ...prev[selectedCell],
          style: {
            ...prev[selectedCell]?.style,
            ...style
          }
        }
      }));
    }
  };

  const insertRowOrColumn = (type: 'row' | 'column', index: number) => {
    // In a real implementation, this would shift existing data
    console.log(`Insert ${type} at index ${index}`);
  };

  const getCellValue = (cellId: string): string => {
    const cell = data[cellId];
    if (!cell) return '';
    
    // Simple formula evaluation (in a real app, you'd use a proper formula engine)
    if (cell.formula) {
      if (cell.formula.startsWith('=SUM(')) {
        const range = cell.formula.match(/SUM\(([A-Z]+\d+):([A-Z]+\d+)\)/);
        if (range) {
          const [, start, end] = range;
          // Simple sum calculation
          let sum = 0;
          const startCol = start.match(/[A-Z]+/)?.[0];
          const startRow = parseInt(start.match(/\d+/)?.[0] || '0');
          const endRow = parseInt(end.match(/\d+/)?.[0] || '0');
          
          for (let i = startRow; i <= endRow; i++) {
            const val = data[`${startCol}${i}`]?.value;
            if (val && !isNaN(Number(val))) {
              sum += Number(val);
            }
          }
          return sum.toString();
        }
      } else if (cell.formula.includes('+')) {
        const parts = cell.formula.substring(1).split('+');
        let sum = 0;
        parts.forEach(part => {
          const val = data[part.trim()]?.value;
          if (val && !isNaN(Number(val))) {
            sum += Number(val);
          }
        });
        return sum.toString();
      }
    }
    
    return cell.value;
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-green-500 rounded">
                  <FileSpreadsheet className="h-4 w-4 text-white" />
                </div>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => onTitleChange(title)}
                  className="text-lg font-semibold border-none bg-transparent p-0 h-auto"
                />
              </div>
              
              <Badge variant={autoSaveStatus === 'saved' ? 'secondary' : 'outline'}>
                {autoSaveStatus === 'saving' && 'Saving...'}
                {autoSaveStatus === 'saved' && 'Saved'}
                {autoSaveStatus === 'error' && 'Error saving'}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {activeCollaborators.slice(0, 4).map((collaborator) => (
                  <Avatar key={collaborator.user_id} className="h-8 w-8 border-2 border-background">
                    <AvatarFallback className="text-xs">
                      {collaborator.user_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                ))}
              </div>
              
              <Separator orientation="vertical" className="h-6" />
              
              <Button variant="outline" size="sm">
                <History className="h-4 w-4 mr-2" />
                History
              </Button>
              
              <Button variant="outline" size="sm">
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>
              
              <Button size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-2 border-t">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => formatCell({ fontWeight: 'bold' })}>
              <Bold className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatCell({ fontStyle: 'italic' })}>
              <Italic className="h-4 w-4" />
            </Button>
            
            <Separator orientation="vertical" className="h-4 mx-1" />
            
            <Button variant="ghost" size="sm" onClick={() => formatCell({ textAlign: 'left' })}>
              <AlignLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatCell({ textAlign: 'center' })}>
              <AlignCenter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => formatCell({ textAlign: 'right' })}>
              <AlignRight className="h-4 w-4" />
            </Button>
            
            <Separator orientation="vertical" className="h-4 mx-1" />
            
            <Button variant="ghost" size="sm">
              <Calculator className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <BarChart3 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Filter className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <SortAsc className="h-4 w-4" />
            </Button>
            
            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <Plus className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Minus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Formula Bar */}
        <div className="px-6 py-2 border-t flex items-center gap-2">
          <div className="w-16 text-sm font-medium">{selectedCell || 'A1'}</div>
          <Input
            value={formulaBarValue}
            onChange={(e) => handleFormulaBarChange(e.target.value)}
            placeholder="Enter value or formula"
            className="flex-1"
          />
        </div>
      </div>

      {/* Spreadsheet Grid */}
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full">
          {/* Row Numbers */}
          <div className="w-12 bg-muted border-r">
            <div className="h-8 border-b"></div> {/* Empty corner */}
            {Array.from({ length: rows }, (_, i) => (
              <div key={i} className="h-8 border-b flex items-center justify-center text-sm text-muted-foreground">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Main Grid */}
          <div className="flex-1 overflow-auto" ref={gridRef}>
            <div>
              {/* Column Headers */}
              <div className="flex bg-muted border-b h-8">
                {Array.from({ length: cols }, (_, i) => (
                  <div key={i} className="w-24 border-r flex items-center justify-center text-sm font-medium">
                    {getColumnLabel(i)}
                  </div>
                ))}
              </div>

              {/* Data Rows */}
              {Array.from({ length: rows }, (_, rowIndex) => (
                <div key={rowIndex} className="flex h-8 border-b">
                  {Array.from({ length: cols }, (_, colIndex) => {
                    const cellId = `${getColumnLabel(colIndex)}${rowIndex + 1}`;
                    const cell = data[cellId];
                    const isSelected = selectedCell === cellId;
                    
                    return (
                      <div
                        key={cellId}
                        className={cn(
                          "w-24 border-r flex items-center px-2 cursor-cell",
                          isSelected && "bg-blue-100 dark:bg-blue-900/20 ring-2 ring-blue-500"
                        )}
                        onClick={() => handleCellClick(cellId)}
                        style={{
                          fontWeight: cell?.style?.fontWeight,
                          fontStyle: cell?.style?.fontStyle,
                          textAlign: cell?.style?.textAlign,
                          backgroundColor: cell?.style?.backgroundColor,
                          color: cell?.style?.color
                        }}
                      >
                        <Input
                          value={getCellValue(cellId)}
                          onChange={(e) => handleCellChange(cellId, e.target.value)}
                          className="border-none bg-transparent p-0 h-auto text-sm"
                          onFocus={() => handleCellClick(cellId)}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};