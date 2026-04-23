import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AdvancedTemplateBuilder } from "@/components/templates/AdvancedTemplateBuilder";
import { Edit3, Layers, Save, Eye } from 'lucide-react';

const TemplateBuilderPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Template Builder | WorkCentral</title>
        <meta name="description" content="Advanced visual template builder with drag-and-drop interface" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Edit3 className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Template Builder</h1>
              <p className="text-muted-foreground">
                Create professional document templates with our visual builder
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Layers className="h-3 w-3" />
              Visual Editor
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Save className="h-3 w-3" />
              Auto-save
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Eye className="h-3 w-3" />
              Live Preview
            </Badge>
          </div>
        </div>

        {/* Template Builder */}
        <AdvancedTemplateBuilder />
      </div>
    </>
  );
};

export default TemplateBuilderPage;