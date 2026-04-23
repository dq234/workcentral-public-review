import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useTemplateImages } from '../hooks/useTemplateImages';
import { ENHANCED_TEMPLATES } from '../data/templates';
import { Wand2, Image, RefreshCw } from 'lucide-react';

export const TemplateImageGenerator: React.FC = () => {
  const { 
    isGenerating, 
    progress, 
    generateBatchTemplateImages, 
    regenerateFailedImages 
  } = useTemplateImages();

  const handleGenerateAllImages = async () => {
    await generateBatchTemplateImages(ENHANCED_TEMPLATES);
  };

  const handleRegenerateFailedImages = async () => {
    await regenerateFailedImages(ENHANCED_TEMPLATES);
  };

  const templatesWithPlaceholders = ENHANCED_TEMPLATES.filter(template => 
    template.thumbnail.includes('placeholder') || 
    template.preview.includes('placeholder')
  ).length;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="h-5 w-5" />
          Template Image Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-muted-foreground">
          Generate AI-powered images for website templates using DALL-E 3.
          {templatesWithPlaceholders > 0 && (
            <span className="block mt-1 text-orange-600">
              {templatesWithPlaceholders} templates need images generated.
            </span>
          )}
        </div>

        {isGenerating && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Generating: {progress.current}</span>
              <span>{progress.completed}/{progress.total}</span>
            </div>
            <Progress 
              value={progress.total > 0 ? (progress.completed / progress.total) * 100 : 0} 
              className="w-full"
            />
          </div>
        )}

        <div className="flex gap-2">
          <Button
            onClick={handleGenerateAllImages}
            disabled={isGenerating}
            className="flex-1"
          >
            <Wand2 className="h-4 w-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Generate All Images'}
          </Button>

          {templatesWithPlaceholders > 0 && (
            <Button
              onClick={handleRegenerateFailedImages}
              disabled={isGenerating}
              variant="outline"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Fix Missing
            </Button>
          )}
        </div>

        <div className="text-xs text-muted-foreground">
          This will generate thumbnail and preview images for all templates using category-specific AI prompts.
          Each template gets 2 images (thumbnail and preview).
        </div>
      </CardContent>
    </Card>
  );
};