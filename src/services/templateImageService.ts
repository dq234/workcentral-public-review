import { supabase } from '@/integrations/supabase/client';
import { WebsiteTemplate } from '@/pages/app/tools/website-builder/types/templates';
import { toast } from 'sonner';

export interface ImageGenerationResult {
  templateId: string;
  templateName: string;
  category: string;
  images: {
    type: 'thumbnail' | 'preview';
    path: string;
    url: string;
  }[];
}

export class TemplateImageService {
  
  static async generateTemplateImages(
    templateId: string, 
    templateName: string, 
    category: string,
    type: 'both' | 'thumbnail' | 'preview' = 'both'
  ): Promise<ImageGenerationResult> {
    try {
      console.log(`Generating ${type} images for template: ${templateId}`);
      
      const { data, error } = await supabase.functions.invoke('generate-website-images', {
        body: {
          templateId,
          templateName,
          category,
          type
        }
      });

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error generating template images:', error);
      toast.error(`Failed to generate images for ${templateName}`);
      throw error;
    }
  }

  static async batchGenerateTemplateImages(
    templates: WebsiteTemplate[],
    onProgress?: (completed: number, total: number, current: string) => void
  ): Promise<ImageGenerationResult[]> {
    const results: ImageGenerationResult[] = [];
    const total = templates.length;

    for (let i = 0; i < templates.length; i++) {
      const template = templates[i];
      
      try {
        onProgress?.(i, total, template.name);
        
        const result = await this.generateTemplateImages(
          template.id,
          template.name,
          template.category
        );
        
        results.push(result);
        
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`Failed to generate images for template ${template.id}:`, error);
        // Continue with the next template even if one fails
      }
    }

    onProgress?.(total, total, 'Complete');
    return results;
  }

  static updateTemplateWithGeneratedImages(
    template: WebsiteTemplate,
    result: ImageGenerationResult
  ): WebsiteTemplate {
    const updatedTemplate = { ...template };
    
    result.images.forEach(image => {
      if (image.type === 'thumbnail') {
        updatedTemplate.thumbnail = image.url;
      } else if (image.type === 'preview') {
        updatedTemplate.preview = image.url;
      }
    });

    return updatedTemplate;
  }

  static getStorageUrl(path: string): string {
    const { data } = supabase.storage
      .from('website')
      .getPublicUrl(path);
    
    return data.publicUrl;
  }

  static async regenerateFailedImages(templates: WebsiteTemplate[]): Promise<WebsiteTemplate[]> {
    const templatesNeedingImages = templates.filter(template => 
      template.thumbnail.includes('placeholder') || 
      template.preview.includes('placeholder')
    );

    if (templatesNeedingImages.length === 0) {
      console.log('All templates already have images');
      return templates;
    }

    console.log(`Regenerating images for ${templatesNeedingImages.length} templates`);
    
    const results = await this.batchGenerateTemplateImages(
      templatesNeedingImages,
      (completed, total, current) => {
        console.log(`Generating images: ${completed}/${total} - ${current}`);
      }
    );

    // Update templates with new image URLs
    const updatedTemplates = templates.map(template => {
      const result = results.find(r => r.templateId === template.id);
      if (result) {
        return this.updateTemplateWithGeneratedImages(template, result);
      }
      return template;
    });

    return updatedTemplates;
  }
}