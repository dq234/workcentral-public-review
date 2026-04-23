
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Smartphone, Monitor } from 'lucide-react';
import { WebsiteTemplate } from '../types/templates';
import { WebsiteSettings } from '../types';
import { convertWebsiteTemplateToLegacy } from '../utils/templateConverter';
import EcommerceTemplate from '../templates/EcommerceTemplate';
import LandingPageTemplate from '../templates/LandingPageTemplate';

interface WebsitePreviewProps {
  template: WebsiteTemplate;
  settings: WebsiteSettings;
  previewMode: boolean;
  activeElement: string | null;
  setActiveElement: (elementId: string | null) => void;
}

const WebsitePreview: React.FC<WebsitePreviewProps> = ({
  template,
  settings,
  previewMode,
  activeElement,
  setActiveElement
}) => {
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  const renderTemplate = () => {
    const legacyTemplate = convertWebsiteTemplateToLegacy(template);
    
    if (legacyTemplate.type === 'ecommerce') {
      return (
        <EcommerceTemplate 
          template={legacyTemplate} 
          settings={settings} 
          isEditMode={!previewMode}
          activeElement={activeElement}
          setActiveElement={setActiveElement}
        />
      );
    } else if (legacyTemplate.type === 'landing') {
      return (
        <LandingPageTemplate 
          template={legacyTemplate} 
          settings={settings} 
          isEditMode={!previewMode}
          activeElement={activeElement}
          setActiveElement={setActiveElement}
        />
      );
    }
    return <div>Template not supported</div>;
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex justify-between items-center border-b p-2">
        <h3 className="text-sm font-medium pl-2">Preview</h3>
        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as 'desktop' | 'mobile')}>
          <TabsList className="h-8">
            <TabsTrigger value="desktop" className="h-7 px-2">
              <Monitor className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="mobile" className="h-7 px-2">
              <Smartphone className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <CardContent className={`p-0 overflow-hidden bg-slate-50`}>
        <div className={`transition-all duration-300 ${viewMode === 'mobile' ? 'max-w-[375px] mx-auto border-x border-gray-200 h-[600px] overflow-y-auto' : 'w-full h-[600px] overflow-y-auto'}`}>
          {renderTemplate()}
        </div>
      </CardContent>
    </Card>
  );
};

export default WebsitePreview;
