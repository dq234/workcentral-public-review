import React, { useState, useCallback } from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Undo2, 
  Redo2, 
  Save, 
  Play, 
  Code, 
  Download,
  Layers,
  MousePointer,
  Settings,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { toast } from 'sonner';
import { useVisualEditor } from '../../hooks/useVisualEditor';
import ElementToolbox from './ElementToolbox';
import DragCanvas from './DragCanvas';
import PropertiesPanel from './PropertiesPanel';
import LayerManager from './LayerManager';
import { exportToHTML, exportToJSON } from '../../utils/editor-utils';
import { 
  ResizableHandle, 
  ResizablePanel, 
  ResizablePanelGroup 
} from '@/components/ui/resizable';

interface AdvancedVisualEditorProps {
  websiteId?: string;
  pageId?: string;
  onSave?: () => void;
  onPreview?: () => void;
}

const AdvancedVisualEditor: React.FC<AdvancedVisualEditorProps> = ({
  websiteId,
  pageId,
  onSave,
  onPreview
}) => {
  const {
    elements,
    selectedElementIds,
    selectedElements,
    canvasSettings,
    activeBreakpoint,
    setElements,
    setSelectedElementIds,
    setCanvasSettings,
    updateElement,
    deleteElements,
    undo,
    redo,
    canUndo,
    canRedo,
    isLoading,
    saveElements,
    setActiveBreakpoint
  } = useVisualEditor({ websiteId, pageId });

  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);

  const handleElementDrag = useCallback((elementType: any, template: any) => {
    // This will be handled by the DragCanvas component
  }, []);

  const handleSave = useCallback(async () => {
    try {
      await saveElements(elements);
      toast.success('Website saved successfully');
      onSave?.();
    } catch (error) {
      toast.error('Failed to save website');
    }
  }, [elements, saveElements, onSave]);

  const handlePreview = useCallback(() => {
    if (elements.length === 0) {
      toast.error('Add some elements before previewing');
      return;
    }
    onPreview?.();
  }, [elements.length, onPreview]);

  const handleExportHTML = useCallback(() => {
    const html = exportToHTML(elements);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('HTML exported successfully');
  }, [elements]);

  const handleExportJSON = useCallback(() => {
    const json = exportToJSON(elements);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website-data.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('JSON exported successfully');
  }, [elements]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedElementIds.length > 0) {
      deleteElements(selectedElementIds);
      toast.success(`Deleted ${selectedElementIds.length} element(s)`);
    }
  }, [selectedElementIds, deleteElements]);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Toolbar */}
      <Card className="rounded-none border-x-0 border-t-0">
        <CardHeader className="py-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <MousePointer className="h-5 w-5" />
              Advanced Visual Editor
            </CardTitle>
            
            <div className="flex items-center gap-2">
              {/* History Controls */}
              <div className="flex items-center gap-1 mr-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={undo}
                  disabled={!canUndo}
                  title="Undo (Ctrl+Z)"
                >
                  <Undo2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={redo}
                  disabled={!canRedo}
                  title="Redo (Ctrl+Y)"
                >
                  <Redo2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Panel Controls */}
              <div className="flex items-center gap-1 mr-4">
                <Button
                  variant={leftPanelCollapsed ? "outline" : "default"}
                  size="sm"
                  onClick={() => setLeftPanelCollapsed(!leftPanelCollapsed)}
                  title="Toggle Toolbox & Layers"
                >
                  <Layers className="h-4 w-4" />
                </Button>
                <Button
                  variant={rightPanelCollapsed ? "outline" : "default"}
                  size="sm"
                  onClick={() => setRightPanelCollapsed(!rightPanelCollapsed)}
                  title="Toggle Properties"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </div>

              {/* Export Controls */}
              <div className="flex items-center gap-1 mr-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExportHTML}
                  title="Export HTML"
                >
                  <Code className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleExportJSON}
                  title="Export JSON"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePreview}
                  className="gap-2"
                >
                  <Play className="h-4 w-4" />
                  Preview
                </Button>
                <Button
                  onClick={handleSave}
                  size="sm"
                  className="gap-2"
                  disabled={isLoading}
                >
                  <Save className="h-4 w-4" />
                  Save
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Main Editor Area */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left Panel - Toolbox & Layers */}
          {!leftPanelCollapsed && (
            <>
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
                <div className="h-full flex flex-col">
                  <div className="flex-1 p-4">
                    <ElementToolbox onElementDrag={handleElementDrag} />
                  </div>
                  <div className="flex-1 p-4 pt-0">
                    <LayerManager
                      elements={elements}
                      selectedElementIds={selectedElementIds}
                      onElementsChange={setElements}
                      onElementSelect={setSelectedElementIds}
                    />
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle />
            </>
          )}

          {/* Center Panel - Canvas */}
          <ResizablePanel defaultSize={leftPanelCollapsed && rightPanelCollapsed ? 100 : rightPanelCollapsed ? 80 : leftPanelCollapsed ? 75 : 60}>
            <DragCanvas
              elements={elements}
              selectedElementIds={selectedElementIds}
              canvasSettings={canvasSettings}
              onElementsChange={setElements}
              onElementSelect={setSelectedElementIds}
              onCanvasSettingsChange={(settings) => setCanvasSettings(prev => ({ ...prev, ...settings }))}
            />
          </ResizablePanel>

          {/* Right Panel - Properties */}
          {!rightPanelCollapsed && (
            <>
              <ResizableHandle />
              <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
                <div className="h-full p-4">
                  <PropertiesPanel
                    selectedElements={selectedElements}
                    onElementUpdate={updateElement}
                    activeBreakpoint={activeBreakpoint}
                    onBreakpointChange={setActiveBreakpoint}
                  />
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </div>

      {/* Status Bar */}
      <div className="border-t bg-muted/30 px-4 py-2 text-xs text-muted-foreground flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span>{elements.length} elements</span>
          <span>{selectedElementIds.length} selected</span>
          <span>Zoom: {Math.round(canvasSettings.zoom * 100)}%</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Breakpoint: {activeBreakpoint}</span>
          {isLoading && <span>Saving...</span>}
        </div>
      </div>
    </div>
  );
};

export default AdvancedVisualEditor;