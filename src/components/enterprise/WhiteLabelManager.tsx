import React, { useState, useEffect } from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Palette, 
  Upload, 
  Monitor, 
  Smartphone, 
  Save,
  Eye,
  RefreshCw,
  Globe,
  Mail,
  FileText,
  Settings,
  Brush
} from 'lucide-react';
import { toast } from 'sonner';

interface BrandingConfig {
  id: string;
  tenantId: string;
  tenantName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl: string;
  faviconUrl: string;
  companyName: string;
  tagline: string;
  customDomain: string;
  emailDomain: string;
  supportEmail: string;
  customCss: string;
  footerText: string;
  privacyPolicyUrl: string;
  termsOfServiceUrl: string;
  socialMedia: {
    website: string;
    linkedin: string;
    twitter: string;
  };
  features: {
    hideWorkCentralBranding: boolean;
    customLoginPage: boolean;
    customEmailTemplates: boolean;
    customReports: boolean;
  };
}

const WhiteLabelManager: React.FC = () => {
  const [configs, setConfigs] = useState<BrandingConfig[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<BrandingConfig | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Empty state — populated when tenant configurations are loaded from API
    setConfigs([]);
    setSelectedConfig(null);
  }, []);

  const updateConfig = (updates: Partial<BrandingConfig>) => {
    if (!selectedConfig) return;

    const updatedConfig = { ...selectedConfig, ...updates };
    setSelectedConfig(updatedConfig);
    setConfigs(prev => 
      prev.map(config => 
        config.id === selectedConfig.id ? updatedConfig : config
      )
    );
  };

  const saveConfiguration = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Branding configuration saved successfully');
    } catch (error) {
      toast.error('Failed to save configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (type: 'logo' | 'favicon') => {
    // Simulate file upload
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = type === 'logo' ? 'image/png,image/jpeg,image/svg+xml' : 'image/x-icon,image/png';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const uploadPath = `/uploads/${type}_${Date.now()}.${file.name.split('.').pop()}`;
        updateConfig({ 
          [type === 'logo' ? 'logoUrl' : 'faviconUrl']: uploadPath 
        });
        toast.success(`${type} uploaded successfully`);
      }
    };
    input.click();
  };

  if (!selectedConfig) {
    return <div>Loading...</div>;
  }

  // White label sections with enhanced organization
  const labelSections = [
    { 
      value: "branding", 
      label: "Branding", 
      icon: Upload, 
      category: "Core",
      description: "Brand assets, logos, and domain configuration"
    },
    { 
      value: "colors", 
      label: "Colors", 
      icon: Palette, 
      category: "Design",
      description: "Color schemes and custom CSS styling"
    },
    { 
      value: "content", 
      label: "Content", 
      icon: FileText, 
      category: "Legal",
      description: "Content, legal pages, and social media"
    },
    { 
      value: "features", 
      label: "Features", 
      icon: Settings, 
      category: "Configuration",
      description: "White-label features and customizations"
    }
  ];

  const categories = [
    { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
    { name: "Design", color: "bg-secondary/10 text-secondary border-secondary/20" },
    { name: "Legal", color: "bg-destructive/10 text-destructive border-destructive/20" },
    { name: "Configuration", color: "bg-accent/10 text-accent-foreground border-accent/20" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>White Label Manager | Super Admin</title>
        <meta name="description" content="Enterprise white-label branding configuration and management" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-purple-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <Palette className="h-8 w-8 text-purple-600" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    White Label Manager
                  </CardTitle>
                  <CardDescription className="text-lg mt-2">
                    Enterprise branding configuration, customization, and white-label management
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-purple-500/10 text-purple-600 border-purple-500/20">
                    ● Live Preview
                  </Badge>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                    White Label Ready
                  </Badge>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setPreviewMode(previewMode === 'desktop' ? 'mobile' : 'desktop')}>
                    {previewMode === 'desktop' ? <Smartphone className="h-4 w-4 mr-2" /> : <Monitor className="h-4 w-4 mr-2" />}
                    {previewMode === 'desktop' ? 'Mobile Preview' : 'Desktop Preview'}
                  </Button>
                  <Button onClick={saveConfiguration} disabled={isLoading} className="bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90">
                    {isLoading ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                    Save Configuration
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Tenant Selector */}
      <Card className="border-0 bg-card/50 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Brush className="h-5 w-5 text-purple-600" />
            Select Tenant Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select 
            value={selectedConfig.id} 
            onValueChange={(value) => {
              const config = configs.find(c => c.id === value);
              if (config) setSelectedConfig(config);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {configs.map((config) => (
                <SelectItem key={config.id} value={config.id}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.primaryColor }} />
                    {config.tenantName}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Enhanced White Label Tabs */}
      <Tabs defaultValue="branding" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 gap-1 bg-transparent h-auto p-1">
                {labelSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {labelSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.value} value={section.value} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Configuration Panel */}
                    <div className="space-y-6">
                      {section.value === "branding" && (
                        <div className="space-y-6">
                          <Card>
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <Upload className="h-5 w-5" />
                                Brand Assets
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div>
                                <Label htmlFor="company-name">Company Name</Label>
                                <Input
                                  id="company-name"
                                  value={selectedConfig.companyName}
                                  onChange={(e) => updateConfig({ companyName: e.target.value })}
                                />
                              </div>
                              
                              <div>
                                <Label htmlFor="tagline">Tagline</Label>
                                <Input
                                  id="tagline"
                                  value={selectedConfig.tagline}
                                  onChange={(e) => updateConfig({ tagline: e.target.value })}
                                  placeholder="Your company's tagline"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Logo</Label>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleFileUpload('logo')}
                                    >
                                      <Upload className="h-4 w-4 mr-1" />
                                      Upload
                                    </Button>
                                    {selectedConfig.logoUrl && (
                                      <img 
                                        src={selectedConfig.logoUrl} 
                                        alt="Logo" 
                                        className="h-8 w-8 object-contain"
                                      />
                                    )}
                                  </div>
                                </div>
                                
                                <div>
                                  <Label>Favicon</Label>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleFileUpload('favicon')}
                                    >
                                      <Upload className="h-4 w-4 mr-1" />
                                      Upload
                                    </Button>
                                    {selectedConfig.faviconUrl && (
                                      <img 
                                        src={selectedConfig.faviconUrl} 
                                        alt="Favicon" 
                                        className="h-4 w-4"
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card>
                            <CardHeader>
                              <CardTitle className="flex items-center gap-2">
                                <Globe className="h-5 w-5" />
                                Domain Configuration
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div>
                                <Label htmlFor="custom-domain">Custom Domain</Label>
                                <Input
                                  id="custom-domain"
                                  value={selectedConfig.customDomain}
                                  onChange={(e) => updateConfig({ customDomain: e.target.value })}
                                  placeholder="workspace.yourcompany.com"
                                />
                              </div>
                              
                              <div>
                                <Label htmlFor="email-domain">Email Domain</Label>
                                <Input
                                  id="email-domain"
                                  value={selectedConfig.emailDomain}
                                  onChange={(e) => updateConfig({ emailDomain: e.target.value })}
                                  placeholder="yourcompany.com"
                                />
                              </div>

                              <div>
                                <Label htmlFor="support-email">Support Email</Label>
                                <Input
                                  id="support-email"
                                  type="email"
                                  value={selectedConfig.supportEmail}
                                  onChange={(e) => updateConfig({ supportEmail: e.target.value })}
                                  placeholder="support@yourcompany.com"
                                />
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      )}

                      {section.value === "colors" && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Palette className="h-5 w-5" />
                              Color Scheme
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                              <div>
                                <Label htmlFor="primary-color">Primary Color</Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <input
                                    type="color"
                                    id="primary-color"
                                    value={selectedConfig.primaryColor}
                                    onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                                    className="w-12 h-8 rounded border"
                                  />
                                  <Input
                                    value={selectedConfig.primaryColor}
                                    onChange={(e) => updateConfig({ primaryColor: e.target.value })}
                                    className="flex-1"
                                  />
                                </div>
                              </div>
                              
                              <div>
                                <Label htmlFor="secondary-color">Secondary Color</Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <input
                                    type="color"
                                    id="secondary-color"
                                    value={selectedConfig.secondaryColor}
                                    onChange={(e) => updateConfig({ secondaryColor: e.target.value })}
                                    className="w-12 h-8 rounded border"
                                  />
                                  <Input
                                    value={selectedConfig.secondaryColor}
                                    onChange={(e) => updateConfig({ secondaryColor: e.target.value })}
                                    className="flex-1"
                                  />
                                </div>
                              </div>
                              
                              <div>
                                <Label htmlFor="accent-color">Accent Color</Label>
                                <div className="flex items-center gap-2 mt-1">
                                  <input
                                    type="color"
                                    id="accent-color"
                                    value={selectedConfig.accentColor}
                                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                                    className="w-12 h-8 rounded border"
                                  />
                                  <Input
                                    value={selectedConfig.accentColor}
                                    onChange={(e) => updateConfig({ accentColor: e.target.value })}
                                    className="flex-1"
                                  />
                                </div>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="custom-css">Custom CSS</Label>
                              <Textarea
                                id="custom-css"
                                value={selectedConfig.customCss}
                                onChange={(e) => updateConfig({ customCss: e.target.value })}
                                placeholder="/* Custom CSS for advanced styling */"
                                rows={8}
                                className="font-mono text-sm"
                              />
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {section.value === "content" && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <FileText className="h-5 w-5" />
                              Content & Legal
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div>
                              <Label htmlFor="footer-text">Footer Text</Label>
                              <Input
                                id="footer-text"
                                value={selectedConfig.footerText}
                                onChange={(e) => updateConfig({ footerText: e.target.value })}
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="privacy-url">Privacy Policy URL</Label>
                                <Input
                                  id="privacy-url"
                                  value={selectedConfig.privacyPolicyUrl}
                                  onChange={(e) => updateConfig({ privacyPolicyUrl: e.target.value })}
                                  placeholder="https://yourcompany.com/privacy"
                                />
                              </div>
                              
                              <div>
                                <Label htmlFor="terms-url">Terms of Service URL</Label>
                                <Input
                                  id="terms-url"
                                  value={selectedConfig.termsOfServiceUrl}
                                  onChange={(e) => updateConfig({ termsOfServiceUrl: e.target.value })}
                                  placeholder="https://yourcompany.com/terms"
                                />
                              </div>
                            </div>

                            <div className="space-y-3">
                              <Label>Social Media Links</Label>
                              <div className="grid grid-cols-1 gap-2">
                                <Input
                                  value={selectedConfig.socialMedia.website}
                                  onChange={(e) => updateConfig({ 
                                    socialMedia: { ...selectedConfig.socialMedia, website: e.target.value }
                                  })}
                                  placeholder="Website URL"
                                />
                                <Input
                                  value={selectedConfig.socialMedia.linkedin}
                                  onChange={(e) => updateConfig({ 
                                    socialMedia: { ...selectedConfig.socialMedia, linkedin: e.target.value }
                                  })}
                                  placeholder="LinkedIn URL"
                                />
                                <Input
                                  value={selectedConfig.socialMedia.twitter}
                                  onChange={(e) => updateConfig({ 
                                    socialMedia: { ...selectedConfig.socialMedia, twitter: e.target.value }
                                  })}
                                  placeholder="Twitter URL"
                                />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {section.value === "features" && (
                        <Card>
                          <CardHeader>
                            <CardTitle>White Label Features</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-medium">Hide WorkCentral Branding</span>
                                <p className="text-sm text-muted-foreground">Remove all WorkCentral references</p>
                              </div>
                              <Switch
                                checked={selectedConfig.features.hideWorkCentralBranding}
                                onCheckedChange={(checked) => updateConfig({
                                  features: { ...selectedConfig.features, hideWorkCentralBranding: checked }
                                })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-medium">Custom Login Page</span>
                                <p className="text-sm text-muted-foreground">Use custom branding on login page</p>
                              </div>
                              <Switch
                                checked={selectedConfig.features.customLoginPage}
                                onCheckedChange={(checked) => updateConfig({
                                  features: { ...selectedConfig.features, customLoginPage: checked }
                                })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-medium">Custom Email Templates</span>
                                <p className="text-sm text-muted-foreground">Brand system emails with custom templates</p>
                              </div>
                              <Switch
                                checked={selectedConfig.features.customEmailTemplates}
                                onCheckedChange={(checked) => updateConfig({
                                  features: { ...selectedConfig.features, customEmailTemplates: checked }
                                })}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <span className="font-medium">Custom Reports</span>
                                <p className="text-sm text-muted-foreground">Apply branding to generated reports</p>
                              </div>
                              <Switch
                                checked={selectedConfig.features.customReports}
                                onCheckedChange={(checked) => updateConfig({
                                  features: { ...selectedConfig.features, customReports: checked }
                                })}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>

                    {/* Live Preview */}
                    <div className="space-y-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Live Preview
                            <span className="text-sm font-normal text-muted-foreground">
                              ({previewMode})
                            </span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div 
                            className={`border rounded-lg overflow-hidden ${
                              previewMode === 'mobile' ? 'max-w-sm mx-auto' : ''
                            }`}
                            style={{
                              '--primary': selectedConfig.primaryColor,
                              '--secondary': selectedConfig.secondaryColor,
                              '--accent': selectedConfig.accentColor,
                            } as React.CSSProperties}
                          >
                            {/* Mock Preview Interface */}
                            <div 
                              className="p-4"
                              style={{ backgroundColor: selectedConfig.primaryColor, color: 'white' }}
                            >
                              <div className="flex items-center gap-3">
                                {selectedConfig.logoUrl && (
                                  <img 
                                    src={selectedConfig.logoUrl} 
                                    alt="Logo" 
                                    className="h-8 w-8 object-contain bg-white rounded p-1"
                                  />
                                )}
                                <div>
                                  <h3 className="font-bold">{selectedConfig.companyName}</h3>
                                  {selectedConfig.tagline && (
                                    <p className="text-sm opacity-90">{selectedConfig.tagline}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="p-4 bg-white">
                              <div className="space-y-3">
                                <div 
                                  className="h-8 rounded"
                                  style={{ backgroundColor: selectedConfig.accentColor + '20' }}
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <div 
                                    className="h-16 rounded"
                                    style={{ backgroundColor: selectedConfig.secondaryColor + '30' }}
                                  />
                                  <div 
                                    className="h-16 rounded"
                                    style={{ backgroundColor: selectedConfig.accentColor + '30' }}
                                  />
                                </div>
                                <div 
                                  className="h-4 rounded w-3/4"
                                  style={{ backgroundColor: selectedConfig.secondaryColor + '40' }}
                                />
                              </div>
                            </div>
                            
                            <div className="p-3 bg-gray-50 text-center">
                              <p className="text-xs text-gray-600">{selectedConfig.footerText}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default WhiteLabelManager;