
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save, Palette, Type, Image, Layout } from 'lucide-react';
import { WebsiteSettings } from '../types';
import SectionEdit from './customizer/SectionEdit';
import ColorPicker from './customizer/ColorPicker';
import FontSelector from './customizer/FontSelector';

interface WebsiteCustomizerProps {
  settings: WebsiteSettings;
  onSettingsChange: (settings: Partial<WebsiteSettings>) => void;
  activeElement: string | null;
  onSave: () => void;
}

const WebsiteCustomizer: React.FC<WebsiteCustomizerProps> = ({
  settings,
  onSettingsChange,
  activeElement,
  onSave
}) => {
  const handleChange = (key: keyof WebsiteSettings, value: any) => {
    onSettingsChange({ [key]: value });
  };

  const updateHeaderSettings = (key: keyof WebsiteSettings['header'], value: any) => {
    onSettingsChange({
      header: {
        ...settings.header,
        [key]: value
      }
    });
  };

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="px-4 py-3 border-b">
        <CardTitle className="text-base">Customize Website</CardTitle>
      </CardHeader>
      <ScrollArea className="flex-1">
        <CardContent className="p-4">
          <Tabs defaultValue="general" className="w-full">
            <TabsList className="grid grid-cols-3 mb-4">
              <TabsTrigger value="general" className="text-xs py-1">
                <Layout className="h-3 w-3 mr-1" /> General
              </TabsTrigger>
              <TabsTrigger value="styles" className="text-xs py-1">
                <Palette className="h-3 w-3 mr-1" /> Style
              </TabsTrigger>
              <TabsTrigger value="content" className="text-xs py-1">
                <Type className="h-3 w-3 mr-1" /> Content
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="general" className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="siteName">Website Name</Label>
                  <Input 
                    id="siteName" 
                    value={settings.siteName} 
                    onChange={(e) => handleChange('siteName', e.target.value)} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input 
                    id="tagline" 
                    value={settings.tagline} 
                    onChange={(e) => handleChange('tagline', e.target.value)} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="domain">Domain</Label>
                  <Input 
                    id="domain" 
                    value={settings.domain} 
                    onChange={(e) => handleChange('domain', e.target.value)} 
                    placeholder="yourbusiness.com"
                  />
                </div>
                
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="header">
                    <AccordionTrigger className="text-sm py-2">Header Settings</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label htmlFor="headerLogo">Logo URL</Label>
                          <Input 
                            id="headerLogo" 
                            value={settings.header.logo} 
                            onChange={(e) => updateHeaderSettings('logo', e.target.value)} 
                            placeholder="https://example.com/logo.png"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="headerStyle">Header Style</Label>
                          <Select 
                            value={settings.header.style} 
                            onValueChange={(value) => updateHeaderSettings('style', value)}
                          >
                            <SelectTrigger id="headerStyle">
                              <SelectValue placeholder="Select style" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="centered">Centered</SelectItem>
                              <SelectItem value="split">Split</SelectItem>
                              <SelectItem value="minimal">Minimal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                  
                  <AccordionItem value="footer">
                    <AccordionTrigger className="text-sm py-2">Footer Settings</AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <Label htmlFor="footerText">Footer Text</Label>
                          <Input 
                            id="footerText" 
                            value={settings.footer.text} 
                            onChange={(e) => onSettingsChange({
                              footer: { ...settings.footer, text: e.target.value }
                            })} 
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="footerColumns">Footer Columns</Label>
                          <Select 
                            value={settings.footer.columns.toString()} 
                            onValueChange={(value) => onSettingsChange({
                              footer: { ...settings.footer, columns: parseInt(value) }
                            })}
                          >
                            <SelectTrigger id="footerColumns">
                              <SelectValue placeholder="Select columns" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1 Column</SelectItem>
                              <SelectItem value="2">2 Columns</SelectItem>
                              <SelectItem value="3">3 Columns</SelectItem>
                              <SelectItem value="4">4 Columns</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </TabsContent>
            
            <TabsContent value="styles" className="space-y-4">
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <ColorPicker 
                    color={settings.colors.primary} 
                    onChange={(color) => onSettingsChange({
                      colors: { ...settings.colors, primary: color }
                    })} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Secondary Color</Label>
                  <ColorPicker 
                    color={settings.colors.secondary} 
                    onChange={(color) => onSettingsChange({
                      colors: { ...settings.colors, secondary: color }
                    })} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Text Color</Label>
                  <ColorPicker 
                    color={settings.colors.text} 
                    onChange={(color) => onSettingsChange({
                      colors: { ...settings.colors, text: color }
                    })} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Background Color</Label>
                  <ColorPicker 
                    color={settings.colors.background} 
                    onChange={(color) => onSettingsChange({
                      colors: { ...settings.colors, background: color }
                    })} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Font Family</Label>
                  <FontSelector 
                    value={settings.typography.fontFamily} 
                    onChange={(font) => onSettingsChange({
                      typography: { ...settings.typography, fontFamily: font }
                    })} 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="buttonStyle">Button Style</Label>
                  <Select 
                    value={settings.buttonStyle} 
                    onValueChange={(value) => handleChange('buttonStyle', value)}
                  >
                    <SelectTrigger id="buttonStyle">
                      <SelectValue placeholder="Select style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rounded">Rounded</SelectItem>
                      <SelectItem value="square">Square</SelectItem>
                      <SelectItem value="pill">Pill</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="content" className="space-y-4">
              {activeElement ? (
                <SectionEdit 
                  elementId={activeElement} 
                  settings={settings} 
                  onSettingsChange={onSettingsChange} 
                />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Image className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Click on any section in the preview to edit its content</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </ScrollArea>
      <CardFooter className="border-t p-3">
        <Button onClick={onSave} className="w-full gap-2">
          <Save className="h-4 w-4" />
          Save Website
        </Button>
      </CardFooter>
    </Card>
  );
};

export default WebsiteCustomizer;
