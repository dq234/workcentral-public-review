import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Palette, Image, Type, Globe, Paintbrush, Layout } from 'lucide-react';
import { useUnifiedSettings } from '@/hooks/settings/useUnifiedSettings';

interface BrandingSettingsProps {
  workspaceId?: string;
}

export const BrandingSettings: React.FC<BrandingSettingsProps> = ({ workspaceId }) => {
  const { getSetting, updateSetting, isUpdating } = useUnifiedSettings('branding', workspaceId);

  const handleSettingChange = (key: string, value: any) => {
    updateSetting({ settingKey: key, value, scope: workspaceId ? 'workspace' : 'user' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Branding Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="identity" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="identity">Brand Identity</TabsTrigger>
              <TabsTrigger value="colors">Colors & Theme</TabsTrigger>
              <TabsTrigger value="typography">Typography</TabsTrigger>
              <TabsTrigger value="assets">Assets & Domain</TabsTrigger>
            </TabsList>

            <TabsContent value="identity" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Image className="h-5 w-5" />
                Brand Identity
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Brand Name</Label>
                  <Input
                    value={getSetting('brand_name', '')}
                    onChange={(e) => handleSettingChange('brand_name', e.target.value)}
                    placeholder="Your Brand Name"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Tagline</Label>
                  <Input
                    value={getSetting('brand_tagline', '')}
                    onChange={(e) => handleSettingChange('brand_tagline', e.target.value)}
                    placeholder="Your brand tagline"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Logo URL</Label>
                  <Input
                    value={getSetting('logo_url', '')}
                    onChange={(e) => handleSettingChange('logo_url', e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Logo (Dark Mode)</Label>
                  <Input
                    value={getSetting('logo_dark_url', '')}
                    onChange={(e) => handleSettingChange('logo_dark_url', e.target.value)}
                    placeholder="https://example.com/logo-dark.png"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Favicon URL</Label>
                  <Input
                    value={getSetting('favicon_url', '')}
                    onChange={(e) => handleSettingChange('favicon_url', e.target.value)}
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Logo Display Size</Label>
                  <Select
                    value={getSetting('logo_size', 'medium')}
                    onValueChange={(value) => handleSettingChange('logo_size', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small (24px)</SelectItem>
                      <SelectItem value="medium">Medium (32px)</SelectItem>
                      <SelectItem value="large">Large (48px)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Brand Description</Label>
                <Textarea
                  value={getSetting('brand_description', '')}
                  onChange={(e) => handleSettingChange('brand_description', e.target.value)}
                  placeholder="Brief description of your brand for meta tags and SEO..."
                  rows={3}
                />
              </div>
            </TabsContent>

            <TabsContent value="colors" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Paintbrush className="h-5 w-5" />
                Colors & Theme
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={getSetting('primary_color', '#3b82f6')}
                      onChange={(e) => handleSettingChange('primary_color', e.target.value)}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={getSetting('primary_color', '#3b82f6')}
                      onChange={(e) => handleSettingChange('primary_color', e.target.value)}
                      placeholder="#3b82f6"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Secondary Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={getSetting('secondary_color', '#64748b')}
                      onChange={(e) => handleSettingChange('secondary_color', e.target.value)}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={getSetting('secondary_color', '#64748b')}
                      onChange={(e) => handleSettingChange('secondary_color', e.target.value)}
                      placeholder="#64748b"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={getSetting('accent_color', '#f59e0b')}
                      onChange={(e) => handleSettingChange('accent_color', e.target.value)}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={getSetting('accent_color', '#f59e0b')}
                      onChange={(e) => handleSettingChange('accent_color', e.target.value)}
                      placeholder="#f59e0b"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Error / Danger Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={getSetting('error_color', '#ef4444')}
                      onChange={(e) => handleSettingChange('error_color', e.target.value)}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={getSetting('error_color', '#ef4444')}
                      onChange={(e) => handleSettingChange('error_color', e.target.value)}
                      placeholder="#ef4444"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Default Theme</Label>
                  <Select
                    value={getSetting('default_theme', 'system')}
                    onValueChange={(value) => handleSettingChange('default_theme', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="system">System Default</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Border Radius</Label>
                  <Select
                    value={getSetting('border_radius', 'medium')}
                    onValueChange={(value) => handleSettingChange('border_radius', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sharp (0px)</SelectItem>
                      <SelectItem value="small">Small (4px)</SelectItem>
                      <SelectItem value="medium">Medium (8px)</SelectItem>
                      <SelectItem value="large">Large (12px)</SelectItem>
                      <SelectItem value="full">Rounded (9999px)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Allow User Theme Override</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('allow_theme_override', true)}
                      onCheckedChange={(checked) => handleSettingChange('allow_theme_override', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Let users choose their own theme
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Custom CSS</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('custom_css_enabled', false)}
                      onCheckedChange={(checked) => handleSettingChange('custom_css_enabled', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Enable custom CSS overrides
                    </span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="typography" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Type className="h-5 w-5" />
                Typography
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Heading Font</Label>
                  <Select
                    value={getSetting('heading_font', 'system')}
                    onValueChange={(value) => handleSettingChange('heading_font', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System Default</SelectItem>
                      <SelectItem value="inter">Inter</SelectItem>
                      <SelectItem value="roboto">Roboto</SelectItem>
                      <SelectItem value="open_sans">Open Sans</SelectItem>
                      <SelectItem value="playfair">Playfair Display</SelectItem>
                      <SelectItem value="montserrat">Montserrat</SelectItem>
                      <SelectItem value="dm_sans">DM Sans</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Body Font</Label>
                  <Select
                    value={getSetting('body_font', 'system')}
                    onValueChange={(value) => handleSettingChange('body_font', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="system">System Default</SelectItem>
                      <SelectItem value="inter">Inter</SelectItem>
                      <SelectItem value="roboto">Roboto</SelectItem>
                      <SelectItem value="open_sans">Open Sans</SelectItem>
                      <SelectItem value="lato">Lato</SelectItem>
                      <SelectItem value="source_sans">Source Sans Pro</SelectItem>
                      <SelectItem value="dm_sans">DM Sans</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Base Font Size</Label>
                  <Select
                    value={getSetting('base_font_size', '16')}
                    onValueChange={(value) => handleSettingChange('base_font_size', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="14">14px (Compact)</SelectItem>
                      <SelectItem value="16">16px (Default)</SelectItem>
                      <SelectItem value="18">18px (Large)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Line Height</Label>
                  <Select
                    value={getSetting('line_height', 'normal')}
                    onValueChange={(value) => handleSettingChange('line_height', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tight">Tight (1.25)</SelectItem>
                      <SelectItem value="normal">Normal (1.5)</SelectItem>
                      <SelectItem value="relaxed">Relaxed (1.75)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Custom Font URL</Label>
                  <Input
                    value={getSetting('custom_font_url', '')}
                    onChange={(e) => handleSettingChange('custom_font_url', e.target.value)}
                    placeholder="https://fonts.googleapis.com/css2?family=..."
                  />
                </div>

                <div className="space-y-2">
                  <Label>Code Font</Label>
                  <Select
                    value={getSetting('code_font', 'monospace')}
                    onValueChange={(value) => handleSettingChange('code_font', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monospace">System Monospace</SelectItem>
                      <SelectItem value="fira_code">Fira Code</SelectItem>
                      <SelectItem value="jetbrains">JetBrains Mono</SelectItem>
                      <SelectItem value="source_code">Source Code Pro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="assets" className="space-y-4">
              <h3 className="text-lg font-medium flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Assets & Custom Domain
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Custom Domain</Label>
                  <Input
                    value={getSetting('custom_domain', '')}
                    onChange={(e) => handleSettingChange('custom_domain', e.target.value)}
                    placeholder="app.yourdomain.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Email Domain</Label>
                  <Input
                    value={getSetting('email_domain', '')}
                    onChange={(e) => handleSettingChange('email_domain', e.target.value)}
                    placeholder="yourdomain.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label>OG Image URL</Label>
                  <Input
                    value={getSetting('og_image_url', '')}
                    onChange={(e) => handleSettingChange('og_image_url', e.target.value)}
                    placeholder="https://example.com/og-image.png"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Login Background Image</Label>
                  <Input
                    value={getSetting('login_bg_url', '')}
                    onChange={(e) => handleSettingChange('login_bg_url', e.target.value)}
                    placeholder="https://example.com/login-bg.jpg"
                  />
                </div>

                <div className="space-y-2">
                  <Label>White-Label Mode</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('white_label', false)}
                      onCheckedChange={(checked) => handleSettingChange('white_label', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Remove platform branding entirely
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Custom Login Page</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('custom_login_page', false)}
                      onCheckedChange={(checked) => handleSettingChange('custom_login_page', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Use custom-branded login page
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Custom Email Templates</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('custom_email_templates', false)}
                      onCheckedChange={(checked) => handleSettingChange('custom_email_templates', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Use branded email templates
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Custom Error Pages</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={getSetting('custom_error_pages', false)}
                      onCheckedChange={(checked) => handleSettingChange('custom_error_pages', checked)}
                    />
                    <span className="text-sm text-muted-foreground">
                      Use branded 404 and error pages
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Custom CSS Override</Label>
                <Textarea
                  value={getSetting('custom_css', '')}
                  onChange={(e) => handleSettingChange('custom_css', e.target.value)}
                  placeholder="/* Custom CSS rules */"
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" disabled={isUpdating}>
          Reset to Defaults
        </Button>
        <Button disabled={isUpdating}>
          {isUpdating ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};
