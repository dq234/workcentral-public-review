import React, { useEffect, useRef, useState, useCallback } from "react";
import { Canvas as FabricCanvas, IText, Rect, Circle, Line } from "fabric";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  Type, Square, Circle as CircleIcon, Minus, Image, 
  Save, Eye, Undo, Redo, Download, Upload, Layers,
  AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline
} from 'lucide-react';
import { toast } from "sonner";

export const AdvancedTemplateBuilder: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [activeTool, setActiveTool] = useState<"select" | "text" | "rectangle" | "circle" | "line" | "image">("select");
  const [selectedObject, setSelectedObject] = useState<any>(null);
  const [templateName, setTemplateName] = useState("Untitled Template");
  const [canvasHistory, setCanvasHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Initialize Fabric.js canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: 800,
      height: 1000,
      backgroundColor: "#ffffff",
    });

    // Add selection event listeners
    canvas.on('selection:created', (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on('selection:updated', (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });

    canvas.on('selection:cleared', () => {
      setSelectedObject(null);
    });

    // Add history tracking
    canvas.on('object:added', () => saveToHistory(canvas));
    canvas.on('object:removed', () => saveToHistory(canvas));
    canvas.on('object:modified', () => saveToHistory(canvas));

    setFabricCanvas(canvas);
    toast("Template builder ready!");

    return () => {
      canvas.dispose();
    };
  }, []);

  const saveToHistory = useCallback((canvas: FabricCanvas) => {
    const state = JSON.stringify(canvas.toJSON());
    setCanvasHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(state);
      return newHistory.slice(-20); // Keep last 20 states
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const handleToolClick = (tool: typeof activeTool) => {
    setActiveTool(tool);

    if (!fabricCanvas) return;

    // Disable drawing mode for all tools except select
    fabricCanvas.isDrawingMode = false;

    switch (tool) {
      case "text":
        const text = new IText('Click to edit text', {
          left: 100,
          top: 100,
          fontFamily: 'Arial',
          fontSize: 16,
          fill: '#000000',
        });
        fabricCanvas.add(text);
        fabricCanvas.setActiveObject(text);
        break;

      case "rectangle":
        const rect = new Rect({
          left: 100,
          top: 100,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          width: 100,
          height: 100,
        });
        fabricCanvas.add(rect);
        break;

      case "circle":
        const circle = new Circle({
          left: 100,
          top: 100,
          fill: 'transparent',
          stroke: '#000000',
          strokeWidth: 2,
          radius: 50,
        });
        fabricCanvas.add(circle);
        break;

      case "line":
        const line = new Line([50, 100, 200, 100], {
          stroke: '#000000',
          strokeWidth: 2,
        });
        fabricCanvas.add(line);
        break;
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0 && fabricCanvas) {
      const prevState = canvasHistory[historyIndex - 1];
      fabricCanvas.loadFromJSON(prevState, () => {
        fabricCanvas.renderAll();
        setHistoryIndex(prev => prev - 1);
      });
    }
  };

  const handleRedo = () => {
    if (historyIndex < canvasHistory.length - 1 && fabricCanvas) {
      const nextState = canvasHistory[historyIndex + 1];
      fabricCanvas.loadFromJSON(nextState, () => {
        fabricCanvas.renderAll();
        setHistoryIndex(prev => prev + 1);
      });
    }
  };

  const handleSave = () => {
    if (!fabricCanvas) return;
    
    const templateData = {
      name: templateName,
      canvas: fabricCanvas.toJSON(),
      preview: fabricCanvas.toDataURL({ 
        format: 'png', 
        quality: 0.8,
        multiplier: 1
      }),
      created: new Date().toISOString(),
    };
    
    // Save to localStorage for demo
    const savedTemplates = JSON.parse(localStorage.getItem('templates') || '[]');
    savedTemplates.push(templateData);
    localStorage.setItem('templates', JSON.stringify(savedTemplates));
    
    toast("Template saved successfully!");
  };

  const handleExport = () => {
    if (!fabricCanvas) return;
    
    const dataURL = fabricCanvas.toDataURL({
      format: 'png',
      quality: 1.0,
      multiplier: 2,
    });
    
    const link = document.createElement('a');
    link.download = `${templateName}.png`;
    link.href = dataURL;
    link.click();
    
    toast("Template exported as PNG!");
  };

  const updateTextProperty = (property: string, value: any) => {
    if (selectedObject && selectedObject.type === 'i-text') {
      selectedObject.set(property, value);
      fabricCanvas?.renderAll();
    }
  };

  const updateObjectProperty = (property: string, value: any) => {
    if (selectedObject) {
      selectedObject.set(property, value);
      fabricCanvas?.renderAll();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Toolbar */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-lg">Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template Info */}
          <div className="space-y-2">
            <Label htmlFor="templateName">Template Name</Label>
            <Input
              id="templateName"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Enter template name"
            />
          </div>

          <Separator />

          {/* Drawing Tools */}
          <div className="space-y-2">
            <Label>Drawing Tools</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={activeTool === "select" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("select")}
                className="flex items-center gap-1"
              >
                <Layers className="h-3 w-3" />
                Select
              </Button>
              <Button
                variant={activeTool === "text" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("text")}
                className="flex items-center gap-1"
              >
                <Type className="h-3 w-3" />
                Text
              </Button>
              <Button
                variant={activeTool === "rectangle" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("rectangle")}
                className="flex items-center gap-1"
              >
                <Square className="h-3 w-3" />
                Box
              </Button>
              <Button
                variant={activeTool === "circle" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("circle")}
                className="flex items-center gap-1"
              >
                <CircleIcon className="h-3 w-3" />
                Circle
              </Button>
              <Button
                variant={activeTool === "line" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("line")}
                className="flex items-center gap-1"
              >
                <Minus className="h-3 w-3" />
                Line
              </Button>
              <Button
                variant={activeTool === "image" ? "default" : "outline"}
                size="sm"
                onClick={() => handleToolClick("image")}
                className="flex items-center gap-1"
              >
                <Image className="h-3 w-3" />
                Image
              </Button>
            </div>
          </div>

          <Separator />

          {/* History Controls */}
          <div className="space-y-2">
            <Label>History</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
                className="flex items-center gap-1"
              >
                <Undo className="h-3 w-3" />
                Undo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRedo}
                disabled={historyIndex >= canvasHistory.length - 1}
                className="flex items-center gap-1"
              >
                <Redo className="h-3 w-3" />
                Redo
              </Button>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="space-y-2">
            <Label>Actions</Label>
            <div className="space-y-2">
              <Button onClick={handleSave} className="w-full flex items-center gap-2">
                <Save className="h-4 w-4" />
                Save Template
              </Button>
              <Button variant="outline" onClick={handleExport} className="w-full flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export PNG
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Canvas */}
      <Card className="lg:col-span-2">
        <CardContent className="p-6">
          <div className="border border-gray-200 rounded-lg shadow-lg overflow-hidden bg-white">
            <canvas ref={canvasRef} className="max-w-full" />
          </div>
        </CardContent>
      </Card>

      {/* Properties Panel */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="text-lg">Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {selectedObject ? (
            <Tabs defaultValue="style" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="style">Style</TabsTrigger>
                <TabsTrigger value="layout">Layout</TabsTrigger>
              </TabsList>
              
              <TabsContent value="style" className="space-y-4">
                {selectedObject.type === 'i-text' && (
                  <>
                    <div className="space-y-2">
                      <Label>Font Size</Label>
                      <Input
                        type="number"
                        value={selectedObject.fontSize || 16}
                        onChange={(e) => updateTextProperty('fontSize', parseInt(e.target.value))}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Font Family</Label>
                      <Select
                        value={selectedObject.fontFamily || 'Arial'}
                        onValueChange={(value) => updateTextProperty('fontFamily', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arial">Arial</SelectItem>
                          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                          <SelectItem value="Helvetica">Helvetica</SelectItem>
                          <SelectItem value="Georgia">Georgia</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Text Style</Label>
                      <div className="flex gap-1">
                        <Button
                          variant={selectedObject.fontWeight === 'bold' ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('fontWeight', selectedObject.fontWeight === 'bold' ? 'normal' : 'bold')}
                        >
                          <Bold className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={selectedObject.fontStyle === 'italic' ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('fontStyle', selectedObject.fontStyle === 'italic' ? 'normal' : 'italic')}
                        >
                          <Italic className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={selectedObject.underline ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('underline', !selectedObject.underline)}
                        >
                          <Underline className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Text Align</Label>
                      <div className="flex gap-1">
                        <Button
                          variant={selectedObject.textAlign === 'left' ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('textAlign', 'left')}
                        >
                          <AlignLeft className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={selectedObject.textAlign === 'center' ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('textAlign', 'center')}
                        >
                          <AlignCenter className="h-3 w-3" />
                        </Button>
                        <Button
                          variant={selectedObject.textAlign === 'right' ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateTextProperty('textAlign', 'right')}
                        >
                          <AlignRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label>Fill Color</Label>
                  <Input
                    type="color"
                    value={selectedObject.fill || '#000000'}
                    onChange={(e) => updateObjectProperty('fill', e.target.value)}
                  />
                </div>

                {selectedObject.stroke !== undefined && (
                  <>
                    <div className="space-y-2">
                      <Label>Stroke Color</Label>
                      <Input
                        type="color"
                        value={selectedObject.stroke || '#000000'}
                        onChange={(e) => updateObjectProperty('stroke', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Stroke Width</Label>
                      <Input
                        type="number"
                        value={selectedObject.strokeWidth || 1}
                        onChange={(e) => updateObjectProperty('strokeWidth', parseInt(e.target.value))}
                      />
                    </div>
                  </>
                )}
              </TabsContent>
              
              <TabsContent value="layout" className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label>X Position</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedObject.left || 0)}
                      onChange={(e) => updateObjectProperty('left', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Y Position</Label>
                    <Input
                      type="number"
                      value={Math.round(selectedObject.top || 0)}
                      onChange={(e) => updateObjectProperty('top', parseInt(e.target.value))}
                    />
                  </div>
                </div>

                {selectedObject.width !== undefined && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <Label>Width</Label>
                      <Input
                        type="number"
                        value={Math.round(selectedObject.width * selectedObject.scaleX || 0)}
                        onChange={(e) => updateObjectProperty('width', parseInt(e.target.value) / selectedObject.scaleX)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Height</Label>
                      <Input
                        type="number"
                        value={Math.round(selectedObject.height * selectedObject.scaleY || 0)}
                        onChange={(e) => updateObjectProperty('height', parseInt(e.target.value) / selectedObject.scaleY)}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Rotation</Label>
                  <Input
                    type="number"
                    value={Math.round(selectedObject.angle || 0)}
                    onChange={(e) => updateObjectProperty('angle', parseInt(e.target.value))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Opacity</Label>
                  <Input
                    type="number"
                    min="0"
                    max="1"
                    step="0.1"
                    value={selectedObject.opacity || 1}
                    onChange={(e) => updateObjectProperty('opacity', parseFloat(e.target.value))}
                  />
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Layers className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Select an object to edit properties</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};