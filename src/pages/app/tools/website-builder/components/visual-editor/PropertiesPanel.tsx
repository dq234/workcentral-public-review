import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Settings, 
  Palette, 
  Layout, 
  Type, 
  Square,
  Eye,
  Code,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react';
import { VisualElement } from '../../types/visual-editor';
import ColorPicker from '../customizer/ColorPicker';

interface PropertiesPanelProps {
  selectedElements: VisualElement[];
  onElementUpdate: (elementId: string, updates: Partial<VisualElement>) => void;
  activeBreakpoint: 'desktop' | 'tablet' | 'mobile';
  onBreakpointChange: (breakpoint: 'desktop' | 'tablet' | 'mobile') => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedElements,
  onElementUpdate,
  activeBreakpoint,
  onBreakpointChange
}) => {
  const selectedElement = selectedElements[0];

  if (!selectedElement) {
    return (
      <Card className="h-full">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center text-muted-foreground">
            <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Select an element to edit its properties</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const updateElementData = (key: string, value: any) => {
    onElementUpdate(selectedElement.id, {
      data: { ...selectedElement.data, [key]: value }
    });
  };

  const updateElementStyle = (key: string, value: any) => {
    const breakpointKey = activeBreakpoint === 'desktop' ? key : `@media (max-width: ${activeBreakpoint === 'tablet' ? '768px' : '480px'})`;
    
    if (activeBreakpoint === 'desktop') {
      onElementUpdate(selectedElement.id, {
        styles: { ...selectedElement.styles, [key]: value }
      });
    } else {
      const responsiveStyles = selectedElement.styles[breakpointKey] || {};
      onElementUpdate(selectedElement.id, {
        styles: {
          ...selectedElement.styles,
          [breakpointKey]: { ...responsiveStyles, [key]: value }
        }
      });
    }
  };

  const getStyleValue = (key: string): any => {
    if (activeBreakpoint === 'desktop') {
      return selectedElement.styles[key] || '';
    }
    
    const breakpointKey = `@media (max-width: ${activeBreakpoint === 'tablet' ? '768px' : '480px'})`;
    const responsiveStyles = selectedElement.styles[breakpointKey] || {};
    return responsiveStyles[key] || selectedElement.styles[key] || '';
  };

  const renderContentTab = () => {
    switch (selectedElement.type) {
      case 'text':
      case 'heading':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={selectedElement.data.content || ''}
                onChange={(e) => updateElementData('content', e.target.value)}
                rows={3}
              />
            </div>
            {selectedElement.type === 'heading' && (
              <div>
                <Label htmlFor="level">Heading Level</Label>
                <Select 
                  value={selectedElement.data.level || 'h1'} 
                  onValueChange={(value) => updateElementData('level', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h1">H1</SelectItem>
                    <SelectItem value="h2">H2</SelectItem>
                    <SelectItem value="h3">H3</SelectItem>
                    <SelectItem value="h4">H4</SelectItem>
                    <SelectItem value="h5">H5</SelectItem>
                    <SelectItem value="h6">H6</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        );

      case 'button':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="buttonText">Button Text</Label>
              <Input
                id="buttonText"
                value={selectedElement.data.content || ''}
                onChange={(e) => updateElementData('content', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="buttonHref">Link URL</Label>
              <Input
                id="buttonHref"
                value={selectedElement.data.href || ''}
                onChange={(e) => updateElementData('href', e.target.value)}
                placeholder="https://example.com"
              />
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="imageSrc">Image URL</Label>
              <Input
                id="imageSrc"
                value={selectedElement.data.src || ''}
                onChange={(e) => updateElementData('src', e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <Label htmlFor="imageAlt">Alt Text</Label>
              <Input
                id="imageAlt"
                value={selectedElement.data.alt || ''}
                onChange={(e) => updateElementData('alt', e.target.value)}
                placeholder="Description of the image"
              />
            </div>
          </div>
        );

      case 'hero':
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="heroTitle">Title</Label>
              <Input
                id="heroTitle"
                value={selectedElement.data.title || ''}
                onChange={(e) => updateElementData('title', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="heroSubtitle">Subtitle</Label>
              <Textarea
                id="heroSubtitle"
                value={selectedElement.data.subtitle || ''}
                onChange={(e) => updateElementData('subtitle', e.target.value)}
                rows={2}
              />
            </div>
            <div>
              <Label htmlFor="heroButtonText">Button Text</Label>
              <Input
                id="heroButtonText"
                value={selectedElement.data.buttonText || ''}
                onChange={(e) => updateElementData('buttonText', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="heroButtonHref">Button Link</Label>
              <Input
                id="heroButtonHref"
                value={selectedElement.data.buttonHref || ''}
                onChange={(e) => updateElementData('buttonHref', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="heroBackground">Background Image</Label>
              <Input
                id="heroBackground"
                value={selectedElement.data.backgroundImage || ''}
                onChange={(e) => updateElementData('backgroundImage', e.target.value)}
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center text-muted-foreground py-8">
            <Type className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No content options for this element</p>
          </div>
        );
    }
  };

  const renderStyleTab = () => (
    <div className="space-y-6">
      {/* Responsive Controls */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Device Preview</Label>
        <div className="flex rounded-lg border p-1">
          <Button
            variant={activeBreakpoint === 'desktop' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onBreakpointChange('desktop')}
            className="flex-1"
          >
            <Monitor className="h-4 w-4" />
          </Button>
          <Button
            variant={activeBreakpoint === 'tablet' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onBreakpointChange('tablet')}
            className="flex-1"
          >
            <Tablet className="h-4 w-4" />
          </Button>
          <Button
            variant={activeBreakpoint === 'mobile' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => onBreakpointChange('mobile')}
            className="flex-1"
          >
            <Smartphone className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Typography */}
      {(selectedElement.type === 'text' || selectedElement.type === 'heading' || selectedElement.type === 'button') && (
        <div>
          <Label className="text-sm font-medium mb-3 block">Typography</Label>
          <div className="space-y-3">
            <div>
              <Label htmlFor="fontSize" className="text-xs">Font Size</Label>
              <Input
                id="fontSize"
                value={getStyleValue('fontSize')}
                onChange={(e) => updateElementStyle('fontSize', e.target.value)}
                placeholder="16px"
              />
            </div>
            <div>
              <Label htmlFor="fontWeight" className="text-xs">Font Weight</Label>
              <Select 
                value={getStyleValue('fontWeight')} 
                onValueChange={(value) => updateElementStyle('fontWeight', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select weight" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="300">Light (300)</SelectItem>
                  <SelectItem value="400">Normal (400)</SelectItem>
                  <SelectItem value="500">Medium (500)</SelectItem>
                  <SelectItem value="600">Semi Bold (600)</SelectItem>
                  <SelectItem value="700">Bold (700)</SelectItem>
                  <SelectItem value="800">Extra Bold (800)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="textAlign" className="text-xs">Text Align</Label>
              <Select 
                value={getStyleValue('textAlign')} 
                onValueChange={(value) => updateElementStyle('textAlign', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select alignment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="center">Center</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                  <SelectItem value="justify">Justify</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Text Color</Label>
              <ColorPicker
                color={getStyleValue('color') || '#000000'}
                onChange={(color) => updateElementStyle('color', color)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Layout */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Layout</Label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="width" className="text-xs">Width</Label>
            <Input
              id="width"
              value={getStyleValue('width')}
              onChange={(e) => updateElementStyle('width', e.target.value)}
              placeholder="auto"
            />
          </div>
          <div>
            <Label htmlFor="height" className="text-xs">Height</Label>
            <Input
              id="height"
              value={getStyleValue('height')}
              onChange={(e) => updateElementStyle('height', e.target.value)}
              placeholder="auto"
            />
          </div>
        </div>
      </div>

      {/* Colors */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Colors</Label>
        <div className="space-y-3">
          <div>
            <Label className="text-xs">Background Color</Label>
            <ColorPicker
              color={getStyleValue('backgroundColor') || '#ffffff'}
              onChange={(color) => updateElementStyle('backgroundColor', color)}
            />
          </div>
        </div>
      </div>

      {/* Spacing */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Spacing</Label>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="margin" className="text-xs">Margin</Label>
            <Input
              id="margin"
              value={getStyleValue('margin')}
              onChange={(e) => updateElementStyle('margin', e.target.value)}
              placeholder="0px"
            />
          </div>
          <div>
            <Label htmlFor="padding" className="text-xs">Padding</Label>
            <Input
              id="padding"
              value={getStyleValue('padding')}
              onChange={(e) => updateElementStyle('padding', e.target.value)}
              placeholder="0px"
            />
          </div>
        </div>
      </div>

      {/* Border */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Border</Label>
        <div className="space-y-3">
          <div>
            <Label htmlFor="borderRadius" className="text-xs">Border Radius</Label>
            <Input
              id="borderRadius"
              value={getStyleValue('borderRadius')}
              onChange={(e) => updateElementStyle('borderRadius', e.target.value)}
              placeholder="0px"
            />
          </div>
          <div>
            <Label htmlFor="border" className="text-xs">Border</Label>
            <Input
              id="border"
              value={getStyleValue('border')}
              onChange={(e) => updateElementStyle('border', e.target.value)}
              placeholder="1px solid #000"
            />
          </div>
        </div>
      </div>

      {/* Shadow */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Shadow</Label>
        <div>
          <Label htmlFor="boxShadow" className="text-xs">Box Shadow</Label>
          <Input
            id="boxShadow"
            value={getStyleValue('boxShadow')}
            onChange={(e) => updateElementStyle('boxShadow', e.target.value)}
            placeholder="0 2px 4px rgba(0,0,0,0.1)"
          />
        </div>
      </div>
    </div>
  );

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Settings className="h-4 w-4" />
          Properties
          {selectedElement && (
            <span className="text-xs text-muted-foreground ml-auto">
              {selectedElement.type}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="content" className="text-xs">
              <Type className="h-3 w-3 mr-1" />
              Content
            </TabsTrigger>
            <TabsTrigger value="style" className="text-xs">
              <Palette className="h-3 w-3 mr-1" />
              Style
            </TabsTrigger>
          </TabsList>
          
          <ScrollArea className="h-[600px]">
            <TabsContent value="content" className="p-4">
              {renderContentTab()}
            </TabsContent>
            
            <TabsContent value="style" className="p-4">
              {renderStyleTab()}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default PropertiesPanel;