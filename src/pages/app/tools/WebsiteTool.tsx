
import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Globe, Bot, Store, Layout, BrainCircuit, Smartphone, PenTool, Eye, EyeOff, ArrowRight, Image } from 'lucide-react';
import AIToolsAssistant from './components/AIToolsAssistant';
import AIInsightsPanel from './components/AIInsightsPanel';
import useToolsAI from './hooks/useToolsAI';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import TemplateGallery from './website-builder/components/templates/TemplateGallery';
import WebsitePreview from './website-builder/components/WebsitePreview';
import WebsiteCustomizer from './website-builder/components/WebsiteCustomizer';
import { TemplateImageGenerator } from './website-builder/components/TemplateImageGenerator';
import { useWebsiteBuilder } from './website-builder/hooks/useWebsiteBuilder';

const WebsiteTool: React.FC = () => {
  const [showAIChat, setShowAIChat] = React.useState(false);
  const { aiState, generateAIInsight, dismissInsight } = useToolsAI();
  const { 
    selectedTemplate, 
    setSelectedTemplate, 
    websiteSettings, 
    updateWebsiteSettings,
    activeElement,
    setActiveElement,
    previewMode,
    togglePreviewMode,
    saveWebsite
  } = useWebsiteBuilder();
  
  // Function to navigate to templates tab
  const navigateToTemplatesTab = () => {
    const templatesTabTrigger = document.querySelector('[data-value="templates"]');
    if (templatesTabTrigger && 'click' in templatesTabTrigger) {
      (templatesTabTrigger as HTMLElement).click();
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold mb-2">Website Builder</h1>
          <p className="text-muted-foreground">Build and manage your business website</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={previewMode ? "default" : "outline"} 
            className="gap-2"
            onClick={togglePreviewMode}
          >
            {previewMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {previewMode ? 'Edit Mode' : 'Preview'}
          </Button>
          <Button 
            variant="outline" 
            className="gap-2 border-blue-200 hover:bg-blue-50 text-blue-700"
            onClick={() => setShowAIChat(!showAIChat)}
          >
            <Bot className="h-4 w-4" />
            {showAIChat ? 'Hide AI Assistant' : 'AI Assistant'}
          </Button>
        </div>
      </div>
      
      <div className="flex gap-6">
        <div className={`${showAIChat ? 'w-2/3' : 'w-full'}`}>
          <Tabs defaultValue="templates" className="w-full">
            <TabsList className="grid grid-cols-4 mb-6">
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Layout className="h-4 w-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="editor" className="flex items-center gap-2">
                <PenTool className="h-4 w-4" />
                Customize
              </TabsTrigger>
              <TabsTrigger value="images" className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                Images
              </TabsTrigger>
              <TabsTrigger value="insights" className="flex items-center gap-2">
                <BrainCircuit className="h-4 w-4" />
                AI Insights
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="templates" className="space-y-4">
              <TemplateGallery 
                onSelectTemplate={setSelectedTemplate} 
              />
            </TabsContent>
            
            <TabsContent value="editor" className="space-y-4">
              {selectedTemplate ? (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-1">
                    <WebsiteCustomizer 
                      settings={websiteSettings}
                      onSettingsChange={updateWebsiteSettings}
                      activeElement={activeElement}
                      onSave={saveWebsite}
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <WebsitePreview 
                      template={selectedTemplate}
                      settings={websiteSettings}
                      previewMode={previewMode}
                      activeElement={activeElement}
                      setActiveElement={setActiveElement}
                    />
                  </div>
                </div>
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Layout className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-xl font-medium mb-2">Select a Template First</h3>
                    <p className="text-muted-foreground mb-6 max-w-md text-center">
                      Choose a template from the Templates tab to start customizing your website.
                    </p>
                    <Button variant="outline" className="gap-2" onClick={navigateToTemplatesTab}>
                      Browse Templates <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
            
            <TabsContent value="images" className="space-y-4">
              <div className="flex justify-center">
                <TemplateImageGenerator />
              </div>
            </TabsContent>
            
            <TabsContent value="insights" className="space-y-4">
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>AI-Powered Website Insights</CardTitle>
                  <CardDescription>
                    Get AI-powered recommendations to improve your website's conversion and engagement
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AIInsightsPanel 
                    insights={aiState.aiInsights.filter(insight => insight.tool === 'Website')}
                    onDismiss={dismissInsight}
                    onRefresh={() => generateAIInsight('Website')}
                    isLoading={aiState.isAIProcessing}
                  />
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full gap-2" onClick={() => generateAIInsight('Website')}>
                    <BrainCircuit className="h-4 w-4" />
                    Generate New Insights
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        
        {showAIChat && (
          <div className="w-1/3">
            <AIToolsAssistant toolContext="Website Builder" />
          </div>
        )}
      </div>
    </div>
  );
};

export default WebsiteTool;
