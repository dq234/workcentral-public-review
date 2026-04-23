import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Palette, 
  Type, 
  Layout, 
  Image,
  Settings,
  Wand2
} from 'lucide-react';
import { WebsiteTemplate } from '../../types/templates';
import { toast } from 'sonner';

interface TemplateApplierProps {
  template: WebsiteTemplate;
  onApplyTemplate: (template: WebsiteTemplate, options: ApplyOptions) => void;
  onClose: () => void;
}

interface ApplyOptions {
  replaceContent: boolean;
  replaceColors: boolean;
  replaceFonts: boolean;
  replaceLayout: boolean;
  replaceImages: boolean;
  keepExistingData: boolean;
}

const TemplateApplier: React.FC<TemplateApplierProps> = ({ 
  template, 
  onApplyTemplate, 
  onClose 
}) => {
  const [options, setOptions] = React.useState<ApplyOptions>({
    replaceContent: true,
    replaceColors: true,
    replaceFonts: true,
    replaceLayout: true,
    replaceImages: false,
    keepExistingData: false
  });

  const handleApply = () => {
    onApplyTemplate(template, options);
    toast.success(`Applied ${template.name} template successfully!`);
    onClose();
  };

  const updateOption = (key: keyof ApplyOptions, value: boolean) => {
    setOptions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold">Apply Template</h3>
          <p className="text-muted-foreground">
            Customize how {template.name} will be applied to your website
          </p>
        </div>
        <Badge variant="secondary">{template.category}</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Image className="h-5 w-5" />
            Template Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <img 
            src={template.preview} 
            alt={template.name}
            className="w-full h-48 object-cover rounded-lg mb-3"
          />
          <p className="text-sm text-muted-foreground">
            {template.description}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Application Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layout className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="replace-layout">Replace Layout Structure</Label>
            </div>
            <Switch
              id="replace-layout"
              checked={options.replaceLayout}
              onCheckedChange={(checked) => updateOption('replaceLayout', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="replace-content">Replace Content & Text</Label>
            </div>
            <Switch
              id="replace-content"
              checked={options.replaceContent}
              onCheckedChange={(checked) => updateOption('replaceContent', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="replace-colors">Apply Color Scheme</Label>
            </div>
            <Switch
              id="replace-colors"
              checked={options.replaceColors}
              onCheckedChange={(checked) => updateOption('replaceColors', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="replace-fonts">Apply Typography</Label>
            </div>
            <Switch
              id="replace-fonts"
              checked={options.replaceFonts}
              onCheckedChange={(checked) => updateOption('replaceFonts', checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Image className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="replace-images">Replace Images</Label>
            </div>
            <Switch
              id="replace-images"
              checked={options.replaceImages}
              onCheckedChange={(checked) => updateOption('replaceImages', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="keep-data">Keep Existing Data</Label>
              <p className="text-xs text-muted-foreground">
                Preserve your current content when possible
              </p>
            </div>
            <Switch
              id="keep-data"
              checked={options.keepExistingData}
              onCheckedChange={(checked) => updateOption('keepExistingData', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Color Preview */}
      {options.replaceColors && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5" />
              Color Scheme Preview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-2">
              <div className="text-center">
                <div 
                  className="w-12 h-12 rounded-lg border mx-auto mb-1"
                  style={{ backgroundColor: template.colors.primary }}
                />
                <span className="text-xs text-muted-foreground">Primary</span>
              </div>
              <div className="text-center">
                <div 
                  className="w-12 h-12 rounded-lg border mx-auto mb-1"
                  style={{ backgroundColor: template.colors.secondary }}
                />
                <span className="text-xs text-muted-foreground">Secondary</span>
              </div>
              <div className="text-center">
                <div 
                  className="w-12 h-12 rounded-lg border mx-auto mb-1"
                  style={{ backgroundColor: template.colors.accent }}
                />
                <span className="text-xs text-muted-foreground">Accent</span>
              </div>
              <div className="text-center">
                <div 
                  className="w-12 h-12 rounded-lg border mx-auto mb-1"
                  style={{ backgroundColor: template.colors.background }}
                />
                <span className="text-xs text-muted-foreground">Background</span>
              </div>
              <div className="text-center">
                <div 
                  className="w-12 h-12 rounded-lg border mx-auto mb-1"
                  style={{ backgroundColor: template.colors.text }}
                />
                <span className="text-xs text-muted-foreground">Text</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Typography Preview */}
      {options.replaceFonts && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Type className="h-5 w-5" />
              Typography Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Heading Font</div>
              <div 
                className="text-xl font-semibold"
                style={{ fontFamily: template.fonts.heading }}
              >
                {template.fonts.heading}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Body Font</div>
              <div 
                className="text-base"
                style={{ fontFamily: template.fonts.body }}
              >
                {template.fonts.body}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2 pt-4">
        <Button onClick={handleApply} className="flex-1 gap-2">
          <Wand2 className="h-4 w-4" />
          Apply Template
        </Button>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default TemplateApplier;