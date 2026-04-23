import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RotateCcw, Grid, Move, Smartphone, Monitor } from 'lucide-react';
import { VisualElement, CanvasSettings, ElementTemplate } from '../../types/visual-editor';
import { generateId } from '../../utils/editor-utils';
import DraggableElement from './DraggableElement';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DragCanvasProps {
  elements: VisualElement[];
  selectedElementIds: string[];
  canvasSettings: CanvasSettings;
  onElementsChange: (elements: VisualElement[]) => void;
  onElementSelect: (elementIds: string[]) => void;
  onCanvasSettingsChange: (settings: Partial<CanvasSettings>) => void;
}

const DragCanvas: React.FC<DragCanvasProps> = ({
  elements,
  selectedElementIds,
  canvasSettings,
  onElementsChange,
  onElementSelect,
  onCanvasSettingsChange
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile': return 375;
      case 'tablet': return 768;
      default: return 1200;
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left) / canvasSettings.zoom;
    const y = (e.clientY - rect.top) / canvasSettings.zoom;

    try {
      const templateData = JSON.parse(e.dataTransfer.getData('application/json')) as ElementTemplate;
      
      const newElement: VisualElement = {
        id: generateId(),
        type: templateData.defaultData.type!,
        data: templateData.defaultData.data || {},
        styles: templateData.defaultData.styles || {},
        position: { x, y, width: 200, height: 100 },
        isVisible: true,
        isLocked: false,
        sortOrder: elements.length
      };

      onElementsChange([...elements, newElement]);
      onElementSelect([newElement.id]);
    } catch (error) {
      console.error('Failed to parse dropped element:', error);
    }
  }, [elements, canvasSettings.zoom, onElementsChange, onElementSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const handleElementUpdate = useCallback((elementId: string, updates: Partial<VisualElement>) => {
    const updatedElements = elements.map(el => 
      el.id === elementId ? { ...el, ...updates } : el
    );
    onElementsChange(updatedElements);
  }, [elements, onElementsChange]);

  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    if (isMultiSelect) {
      const newSelection = selectedElementIds.includes(elementId)
        ? selectedElementIds.filter(id => id !== elementId)
        : [...selectedElementIds, elementId];
      onElementSelect(newSelection);
    } else {
      onElementSelect([elementId]);
    }
  }, [selectedElementIds, onElementSelect]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onElementSelect([]);
    }
  }, [onElementSelect]);

  const handleZoomIn = () => {
    onCanvasSettingsChange({ zoom: Math.min(canvasSettings.zoom + 0.1, 2) });
  };

  const handleZoomOut = () => {
    onCanvasSettingsChange({ zoom: Math.max(canvasSettings.zoom - 0.1, 0.1) });
  };

  const handleResetZoom = () => {
    onCanvasSettingsChange({ zoom: 1 });
  };

  const toggleGrid = () => {
    onCanvasSettingsChange({ showGrid: !canvasSettings.showGrid });
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target !== document.body) return;
      
      switch (e.key) {
        case 'Delete':
        case 'Backspace':
          if (selectedElementIds.length > 0) {
            const filteredElements = elements.filter(el => !selectedElementIds.includes(el.id));
            onElementsChange(filteredElements);
            onElementSelect([]);
          }
          break;
        case 'Escape':
          onElementSelect([]);
          break;
        case '=':
        case '+':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleZoomIn();
          }
          break;
        case '-':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleZoomOut();
          }
          break;
        case '0':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleResetZoom();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementIds, elements, onElementsChange, onElementSelect, canvasSettings.zoom, onCanvasSettingsChange]);

  return (
    <div className="flex flex-col h-full">
      {/* Canvas Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Tabs value={viewport} onValueChange={(value) => setViewport(value as any)}>
            <TabsList className="h-8">
              <TabsTrigger value="desktop" className="h-6 px-2">
                <Monitor className="h-3 w-3" />
              </TabsTrigger>
              <TabsTrigger value="tablet" className="h-6 px-2">
                <div className="w-3 h-3 border border-current rounded-sm" />
              </TabsTrigger>
              <TabsTrigger value="mobile" className="h-6 px-2">
                <Smartphone className="h-3 w-3" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <span className="text-sm text-muted-foreground ml-2">
            {getViewportWidth()}px
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm min-w-[60px] text-center">
            {Math.round(canvasSettings.zoom * 100)}%
          </span>
          <Button variant="ghost" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleResetZoom}>
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button 
            variant={canvasSettings.showGrid ? "default" : "ghost"} 
            size="sm" 
            onClick={toggleGrid}
          >
            <Grid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 overflow-auto bg-slate-100 p-8">
        <div className="flex justify-center">
          <Card 
            className="relative bg-white shadow-lg overflow-hidden"
            style={{ 
              width: getViewportWidth(),
              minHeight: '800px',
              transform: `scale(${canvasSettings.zoom})`,
              transformOrigin: 'top center'
            }}
          >
            <div
              ref={canvasRef}
              className="relative w-full h-full min-h-[800px] cursor-pointer"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={handleCanvasClick}
              style={{
                backgroundImage: canvasSettings.showGrid 
                  ? 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)'
                  : 'none',
                backgroundSize: canvasSettings.showGrid ? '20px 20px' : 'auto'
              }}
            >
              {elements.map((element) => (
                <DraggableElement
                  key={element.id}
                  element={element}
                  isSelected={selectedElementIds.includes(element.id)}
                  onUpdate={(updates) => handleElementUpdate(element.id, updates)}
                  onSelect={(isMultiSelect) => handleElementSelect(element.id, isMultiSelect)}
                  canvasZoom={canvasSettings.zoom}
                />
              ))}
              
              {/* Drop Zone Indicator */}
              <div className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-200 border-2 border-dashed border-primary/50 bg-primary/5" />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DragCanvas;