import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Globe, 
  Settings, 
  Palette, 
  Eye, 
  Edit,
  Save,
  Upload,
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  customDomain: string;
  isPublished: boolean;
  seoTitle: string;
  seoDescription: string;
  socialImage: string;
}

const LMSSite: React.FC = () => {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: 'LMS Academy',
    siteDescription: 'Learn, Grow, Succeed with our comprehensive training programs',
    logoUrl: '',
    faviconUrl: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#6b7280',
    customDomain: 'academy.example.com',
    isPublished: true,
    seoTitle: 'LMS Academy - Professional Training & Development',
    seoDescription: 'Advance your skills with our expert-led courses and certifications',
    socialImage: ''
  });

  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const handleSettingChange = (field: keyof SiteSettings, value: string | boolean) => {
    setSiteSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    // Save settings to backend
    console.log('Saving site settings:', siteSettings);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Site Management</h1>
          <p className="text-muted-foreground">Customize your learning platform's appearance and settings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Eye className="h-4 w-4 mr-2" />
            Preview Site
          </Button>
          <Button variant="outline">
            <ExternalLink className="h-4 w-4 mr-2" />
            Visit Site
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Site Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Site Status
              </CardTitle>
              <CardDescription>Your learning platform is currently {siteSettings.isPublished ? 'live' : 'offline'}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={siteSettings.isPublished ? 'default' : 'secondary'}>
                {siteSettings.isPublished ? 'Published' : 'Draft'}
              </Badge>
              <Button
                variant={siteSettings.isPublished ? 'destructive' : 'default'}
                onClick={() => handleSettingChange('isPublished', !siteSettings.isPublished)}
              >
                {siteSettings.isPublished ? 'Take Offline' : 'Publish Site'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Site Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="general" orientation="vertical">
                <TabsList className="grid w-full grid-rows-4">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="branding">Branding</TabsTrigger>
                  <TabsTrigger value="seo">SEO</TabsTrigger>
                  <TabsTrigger value="domain">Domain</TabsTrigger>
                </TabsList>

                <TabsContent value="general" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Site Name</label>
                    <Input
                      value={siteSettings.siteName}
                      onChange={(e) => handleSettingChange('siteName', e.target.value)}
                      placeholder="Enter site name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={siteSettings.siteDescription}
                      onChange={(e) => handleSettingChange('siteDescription', e.target.value)}
                      placeholder="Enter site description"
                      rows={3}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="branding" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Logo</label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={siteSettings.logoUrl}
                        onChange={(e) => handleSettingChange('logoUrl', e.target.value)}
                        placeholder="Logo URL"
                      />
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Primary Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={siteSettings.primaryColor}
                        onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                        className="w-12 h-10 border rounded"
                      />
                      <Input
                        value={siteSettings.primaryColor}
                        onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                        placeholder="#3b82f6"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Secondary Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={siteSettings.secondaryColor}
                        onChange={(e) => handleSettingChange('secondaryColor', e.target.value)}
                        className="w-12 h-10 border rounded"
                      />
                      <Input
                        value={siteSettings.secondaryColor}
                        onChange={(e) => handleSettingChange('secondaryColor', e.target.value)}
                        placeholder="#6b7280"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="seo" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">SEO Title</label>
                    <Input
                      value={siteSettings.seoTitle}
                      onChange={(e) => handleSettingChange('seoTitle', e.target.value)}
                      placeholder="Enter SEO title"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">SEO Description</label>
                    <Textarea
                      value={siteSettings.seoDescription}
                      onChange={(e) => handleSettingChange('seoDescription', e.target.value)}
                      placeholder="Enter SEO description"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Social Media Image</label>
                    <div className="flex items-center gap-2">
                      <Input
                        value={siteSettings.socialImage}
                        onChange={(e) => handleSettingChange('socialImage', e.target.value)}
                        placeholder="Social image URL"
                      />
                      <Button variant="outline" size="sm">
                        <Upload className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="domain" className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Custom Domain</label>
                    <Input
                      value={siteSettings.customDomain}
                      onChange={(e) => handleSettingChange('customDomain', e.target.value)}
                      placeholder="your-domain.com"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Configure your custom domain to brand your learning platform
                    </p>
                  </div>
                  <Button variant="outline" className="w-full">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure DNS
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Site Preview</CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant={previewMode === 'desktop' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('desktop')}
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewMode === 'tablet' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('tablet')}
                  >
                    <Tablet className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewMode === 'mobile' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewMode('mobile')}
                  >
                    <Smartphone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className={`mx-auto border rounded-lg overflow-hidden ${
                previewMode === 'desktop' ? 'w-full h-96' :
                previewMode === 'tablet' ? 'w-3/4 h-80' :
                'w-1/2 h-96'
              }`}>
                <div 
                  className="h-full"
                  style={{ 
                    backgroundColor: '#f8fafc',
                    backgroundImage: `linear-gradient(135deg, ${siteSettings.primaryColor}10, ${siteSettings.secondaryColor}10)`
                  }}
                >
                  {/* Mock site preview */}
                  <div 
                    className="h-16 px-6 flex items-center justify-between border-b"
                    style={{ backgroundColor: siteSettings.primaryColor }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded flex items-center justify-center">
                        <span className="text-sm font-bold" style={{ color: siteSettings.primaryColor }}>
                          {siteSettings.siteName.charAt(0)}
                        </span>
                      </div>
                      <span className="text-white font-semibold">{siteSettings.siteName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-white text-sm">
                      <span>Courses</span>
                      <span>About</span>
                      <span>Contact</span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h1 className="text-2xl font-bold mb-2">{siteSettings.siteName}</h1>
                    <p className="text-muted-foreground mb-6">{siteSettings.siteDescription}</p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-white rounded border">
                        <h3 className="font-semibold">Featured Course</h3>
                        <p className="text-sm text-muted-foreground">Advanced React Development</p>
                      </div>
                      <div className="p-4 bg-white rounded border">
                        <h3 className="font-semibold">Live Workshop</h3>
                        <p className="text-sm text-muted-foreground">TypeScript Masterclass</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default LMSSite;