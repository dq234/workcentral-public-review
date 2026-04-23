import { useState, useCallback } from 'react';
import { TemplateImageService, ImageGenerationResult } from '@/services/templateImageService';
import { WebsiteTemplate } from '../types/templates';
import { toast } from 'sonner';

export const useTemplateImages = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0, current: '' });

  const generateSingleTemplateImages = useCallback(async (
    templateId: string,
    templateName: string,
    category: string,
    type: 'both' | 'thumbnail' | 'preview' = 'both'
  ): Promise<ImageGenerationResult | null> => {
    setIsGenerating(true);
    try {
      const result = await TemplateImageService.generateTemplateImages(
        templateId,
        templateName,
        category,
        type
      );
      
      toast.success(`Generated images for ${templateName}`);
      return result;
    } catch (error) {
      console.error('Failed to generate template images:', error);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const generateBatchTemplateImages = useCallback(async (
    templates: WebsiteTemplate[]
  ): Promise<ImageGenerationResult[]> => {
    setIsGenerating(true);
    setProgress({ completed: 0, total: templates.length, current: '' });

    try {
      const results = await TemplateImageService.batchGenerateTemplateImages(
        templates,
        (completed, total, current) => {
          setProgress({ completed, total, current });
        }
      );

      toast.success(`Generated images for ${results.length} templates`);
      return results;
    } catch (error) {
      console.error('Failed to generate batch template images:', error);
      toast.error('Failed to generate template images');
      return [];
    } finally {
      setIsGenerating(false);
      setProgress({ completed: 0, total: 0, current: '' });
    }
  }, []);

  const regenerateFailedImages = useCallback(async (
    templates: WebsiteTemplate[]
  ): Promise<WebsiteTemplate[]> => {
    setIsGenerating(true);
    
    try {
      const updatedTemplates = await TemplateImageService.regenerateFailedImages(templates);
      toast.success('Successfully regenerated missing template images');
      return updatedTemplates;
    } catch (error) {
      console.error('Failed to regenerate template images:', error);
      toast.error('Failed to regenerate template images');
      return templates;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return {
    isGenerating,
    progress,
    generateSingleTemplateImages,
    generateBatchTemplateImages,
    regenerateFailedImages
  };
};