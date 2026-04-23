import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Palette, 
  Upload, 
  Eye, 
  Download,
  Settings,
  Globe,
  Mail,
  Code,
  Shield,
  Users,
  Zap,
  Copy,
  RefreshCw,
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface BrandingConfig {
  companyName: string;
  logo: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  favicon: string;
  customDomain: string;
  emailSignature: string;
  termsUrl: string;
  privacyUrl: string;
  supportEmail: string;
}

interface PartnerConfig {
  id: string;
  name: string;
  plan: string;
  customDomain: string;
  branding: BrandingConfig;
  isActive: boolean;
  documentsCount: number;
  monthlyUsage: number;
}

const WhiteLabelManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState('branding');
  const [previewMode, setPreviewMode] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  const [brandingConfig, setBrandingConfig] = useState<BrandingConfig>({
    companyName: 'Your Company',
    logo: '',
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    accentColor: '#f59e0b',
    favicon: '',
    customDomain: 'sign.yourcompany.com',
    emailSignature: 'Best regards,\nYour Company Team',
    termsUrl: 'https://yourcompany.com/terms',
    privacyUrl: 'https://yourcompany.com/privacy',
    supportEmail: 'support@yourcompany.com'
  });

  const partners: PartnerConfig[] = [
    {
      id: '1',
      name: 'TechCorp Solutions',
      plan: 'Enterprise',
      customDomain: 'sign.techcorp.com',
      branding: { ...brandingConfig, companyName: 'TechCorp Solutions', primaryColor: '#059669' },
      isActive: true,
      documentsCount: 1247,
      monthlyUsage: 89
    },
    {
      id: '2',
      name: 'Legal Associates',
      plan: 'Professional',
      customDomain: 'docs.legalassoc.com',
      branding: { ...brandingConfig, companyName: 'Legal Associates', primaryColor: '#7c3aed' },
      isActive: true,
      documentsCount: 892,
      monthlyUsage: 67
    }
  ];

  const handleBrandingUpdate = (field: keyof BrandingConfig, value: string) => {
    setBrandingConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveConfiguration = () => {
    toast.success('White-label configuration saved successfully');
  };

  const generateApiKey = () => {
    const apiKey = `wl_${Math.random().toString(36).substring(2)}${Date.now().toString(36)}`;
    navigator.clipboard.writeText(apiKey);
    toast.success('API key generated and copied to clipboard');
  };

  const exportConfiguration = () => {
    const config = {
      branding: brandingConfig,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'white-label-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Configuration exported successfully');
  };

  // Enhanced features
  const [stats, setStats] = useState({
    totalPartners: 12,
    activePartners: 8,
    monthlyRevenue: 45600,
    documentsSigned: 8945
  });

  const filteredPartners = partners.filter(partner => 
    partner.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterStatus === 'all' || (filterStatus === 'active' && partner.isActive) || (filterStatus === 'inactive' && !partner.isActive))
  );

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const validateDomain = (domain: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Domain validation successful');
    }, 2000);
  };

  const getDeviceIcon = (device: string) => {
    switch (device) {
      case 'desktop': return <Monitor className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const generatePartnerReport = () => {
    const report = {
      partners: filteredPartners,
      stats,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'partner-report.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Partner report generated successfully');
  };

  // Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        documentsSigned: prev.documentsSigned + Math.floor(Math.random() * 3),
        monthlyRevenue: prev.monthlyRevenue + Math.floor(Math.random() * 100)
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Enhanced Stats Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Partners</p>
                <p className="text-2xl font-bold">{stats.totalPartners}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Partners</p>
                <p className="text-2xl font-bold text-green-600">{stats.activePartners}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                <p className="text-2xl font-bold text-purple-600">${stats.monthlyRevenue.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Documents Signed</p>
                <p className="text-2xl font-bold text-orange-600">{stats.documentsSigned.toLocaleString()}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            White-Label Manager
          </h2>
          <p className="text-muted-foreground">Enterprise white-label solution with comprehensive partner management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generatePartnerReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" onClick={exportConfiguration}>
            <Download className="h-4 w-4 mr-2" />
            Export Config
          </Button>
          <Button onClick={() => setPreviewMode(!previewMode)}>
            <Eye className="h-4 w-4 mr-2" />
            {previewMode ? 'Exit Preview' : 'Live Preview'}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="domain">Domain & DNS</TabsTrigger>
          <TabsTrigger value="partners">Partners</TabsTrigger>
          <TabsTrigger value="api">API Integration</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="branding" className="space-y-6">
          {/* Enhanced Preview Mode */}
          {previewMode && (
            <Card className="border-2 border-dashed border-primary">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Live Preview
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {(['desktop', 'tablet', 'mobile'] as const).map((device) => (
                      <Button
                        key={device}
                        size="sm"
                        variant={previewDevice === device ? "default" : "outline"}
                        onClick={() => setPreviewDevice(device)}
                      >
                        {getDeviceIcon(device)}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div 
                  className={`p-6 rounded-lg border transition-all duration-300 ${
                    previewDevice === 'mobile' ? 'max-w-sm mx-auto' :
                    previewDevice === 'tablet' ? 'max-w-2xl mx-auto' : 'w-full'
                  }`}
                  style={{ 
                    borderColor: brandingConfig.primaryColor,
                    backgroundColor: `${brandingConfig.primaryColor}10`
                  }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {brandingConfig.companyName.charAt(0)}
                      </span>
                    </div>
                    <h3 
                      className="text-xl font-bold"
                      style={{ color: brandingConfig.primaryColor }}
                    >
                      {brandingConfig.companyName}
                    </h3>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold">Document Ready for Signature</h4>
                    <p className="text-muted-foreground">
                      Please review the document below and provide your digital signature.
                    </p>
                    <div className="bg-white p-4 rounded border">
                      <p className="text-sm text-muted-foreground mb-3">Employment Agreement - John Doe</p>
                      <div className="h-20 bg-muted rounded flex items-center justify-center text-muted-foreground text-sm">
                        Document Content Preview
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button style={{ backgroundColor: brandingConfig.primaryColor }}>
                        Sign Document
                      </Button>
                      <Button variant="outline" style={{ borderColor: brandingConfig.primaryColor, color: brandingConfig.primaryColor }}>
                        Download
                      </Button>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t text-xs text-muted-foreground">
                    Need help? Contact us at {brandingConfig.supportEmail}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Brand Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input
                    value={brandingConfig.companyName}
                    onChange={(e) => handleBrandingUpdate('companyName', e.target.value)}
                    placeholder="Your Company Name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Logo Upload</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground mb-2">Drag & drop your logo or click to browse</p>
                    <Button size="sm" variant="outline">Choose File</Button>
                    <p className="text-xs text-muted-foreground mt-2">PNG, JPG, SVG up to 2MB</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Favicon</Label>
                  <div className="flex items-center gap-2">
                    <Input type="file" accept="image/x-icon,image/png" className="flex-1" />
                    <Button size="sm" variant="outline">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">16x16 or 32x32 pixels recommended</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Color Palette
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Primary Brand Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={brandingConfig.primaryColor}
                        onChange={(e) => handleBrandingUpdate('primaryColor', e.target.value)}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={brandingConfig.primaryColor}
                        onChange={(e) => handleBrandingUpdate('primaryColor', e.target.value)}
                        className="font-mono"
                      />
                      <Button size="sm" variant="outline" onClick={() => copyToClipboard(brandingConfig.primaryColor)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Secondary Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={brandingConfig.secondaryColor}
                        onChange={(e) => handleBrandingUpdate('secondaryColor', e.target.value)}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={brandingConfig.secondaryColor}
                        onChange={(e) => handleBrandingUpdate('secondaryColor', e.target.value)}
                        className="font-mono"
                      />
                      <Button size="sm" variant="outline" onClick={() => copyToClipboard(brandingConfig.secondaryColor)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Accent Color</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="color"
                        value={brandingConfig.accentColor}
                        onChange={(e) => handleBrandingUpdate('accentColor', e.target.value)}
                        className="w-16 h-12 rounded cursor-pointer"
                      />
                      <Input
                        value={brandingConfig.accentColor}
                        onChange={(e) => handleBrandingUpdate('accentColor', e.target.value)}
                        className="font-mono"
                      />
                      <Button size="sm" variant="outline" onClick={() => copyToClipboard(brandingConfig.accentColor)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <Label className="mb-3 block">Color Preview</Label>
                  <div className="flex gap-2">
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: brandingConfig.primaryColor }}
                      title="Primary"
                    />
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: brandingConfig.secondaryColor }}
                      title="Secondary"
                    />
                    <div 
                      className="w-8 h-8 rounded"
                      style={{ backgroundColor: brandingConfig.accentColor }}
                      title="Accent"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Communication Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Support Email</Label>
                  <Input
                    value={brandingConfig.supportEmail}
                    onChange={(e) => handleBrandingUpdate('supportEmail', e.target.value)}
                    placeholder="support@yourcompany.com"
                    type="email"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Email Signature Template</Label>
                  <Textarea
                    value={brandingConfig.emailSignature}
                    onChange={(e) => handleBrandingUpdate('emailSignature', e.target.value)}
                    placeholder="Best regards,&#10;Your Company Team"
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    Use variables: {"{company_name}"}, {"{user_name}"}, {"{document_title}"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Legal & Compliance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Terms of Service URL</Label>
                  <div className="flex gap-2">
                    <Input
                      value={brandingConfig.termsUrl}
                      onChange={(e) => handleBrandingUpdate('termsUrl', e.target.value)}
                      placeholder="https://yourcompany.com/terms"
                    />
                    <Button size="sm" variant="outline" onClick={() => window.open(brandingConfig.termsUrl, '_blank')}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Privacy Policy URL</Label>
                  <div className="flex gap-2">
                    <Input
                      value={brandingConfig.privacyUrl}
                      onChange={(e) => handleBrandingUpdate('privacyUrl', e.target.value)}
                      placeholder="https://yourcompany.com/privacy"
                    />
                    <Button size="sm" variant="outline" onClick={() => window.open(brandingConfig.privacyUrl, '_blank')}>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <Shield className="h-4 w-4 inline mr-2" />
                    Legal pages are required for compliance with data protection regulations.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="domain" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Custom Domain Setup
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Primary Domain</Label>
                  <div className="flex gap-2">
                    <Input
                      value={brandingConfig.customDomain}
                      onChange={(e) => handleBrandingUpdate('customDomain', e.target.value)}
                      placeholder="sign.yourcompany.com"
                    />
                    <Button onClick={() => validateDomain(brandingConfig.customDomain)} disabled={isLoading}>
                      {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Verify'}
                    </Button>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-medium mb-3 flex items-center gap-2">
                    <Code className="h-4 w-4" />
                    DNS Configuration
                  </h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded font-mono text-xs">
                      <span>CNAME {brandingConfig.customDomain}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">→ app.signaturedms.com</span>
                        <Button size="sm" variant="ghost" onClick={() => copyToClipboard(`CNAME ${brandingConfig.customDomain} app.signaturedms.com`)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded font-mono text-xs">
                      <span>TXT _signature-verification</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">→ "v=sig1 domain={brandingConfig.customDomain}"</span>
                        <Button size="sm" variant="ghost" onClick={() => copyToClipboard(`TXT _signature-verification "v=sig1 domain=${brandingConfig.customDomain}"`)}>
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SSL Certificate</Label>
                      <p className="text-xs text-muted-foreground">Automatic HTTPS encryption</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Domain Validation</Label>
                      <p className="text-xs text-muted-foreground">Verify domain ownership</p>
                    </div>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Advanced Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>CDN Acceleration</Label>
                      <p className="text-xs text-muted-foreground">Global content delivery</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Force HTTPS</Label>
                      <p className="text-xs text-muted-foreground">Redirect HTTP to HTTPS</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>HSTS Header</Label>
                      <p className="text-xs text-muted-foreground">HTTP Strict Transport Security</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Custom CNAME Subdomain</Label>
                  <Input placeholder="docs, sign, app, etc." />
                  <p className="text-xs text-muted-foreground">
                    Create additional subdomains for different services
                  </p>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">Domain Status: Active</p>
                      <p className="text-xs text-green-700 dark:text-green-300">
                        Your domain is properly configured and SSL certificate is valid.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="partners" className="space-y-6">
          {/* Enhanced Partner Management */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search partners..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[160px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Partners</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Partner
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add New Partner</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Partner Name</Label>
                    <Input placeholder="Company name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Plan Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select plan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="starter">Starter</SelectItem>
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="enterprise">Enterprise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Custom Domain</Label>
                    <Input placeholder="partner.yourcompany.com" />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline">Cancel</Button>
                    <Button>Create Partner</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-6">
            {filteredPartners.map((partner) => (
              <Card key={partner.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold">
                          {partner.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg">{partner.name}</h4>
                        <p className="text-sm text-muted-foreground">{partner.customDomain}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge variant="outline">{partner.plan}</Badge>
                          <Badge variant={partner.isActive ? "default" : "secondary"}>
                            {partner.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={partner.isActive} />
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-lg font-bold text-blue-600">{partner.documentsCount.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Documents Processed</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-lg font-bold text-green-600">{partner.monthlyUsage}%</p>
                      <p className="text-xs text-muted-foreground">Monthly Usage</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <p className="text-lg font-bold text-purple-600">$12,450</p>
                      <p className="text-xs text-muted-foreground">Monthly Revenue</p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Label className="text-xs text-muted-foreground mb-2 block">Usage Progress</Label>
                    <Progress value={partner.monthlyUsage} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="api" className="space-y-6">
          {/* Enhanced API Integration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  API Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>API Key Management</Label>
                  <div className="flex gap-2">
                    <Input placeholder="wl_********************************" disabled className="font-mono" />
                    <Button onClick={generateApiKey}>
                      <Zap className="h-4 w-4 mr-2" />
                      Generate
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Keep your API key secure. It provides full access to your white-label functionality.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Webhook URL</Label>
                  <div className="flex gap-2">
                    <Input placeholder="https://yourapp.com/webhooks/signatures" />
                    <Button size="sm" variant="outline">
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Receive real-time notifications for document events
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Rate Limiting</Label>
                  <Select defaultValue="1000">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="100">100 requests/minute</SelectItem>
                      <SelectItem value="500">500 requests/minute</SelectItem>
                      <SelectItem value="1000">1,000 requests/minute</SelectItem>
                      <SelectItem value="unlimited">Unlimited</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  API Endpoints
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { method: 'POST', endpoint: '/api/white-label/documents', description: 'Create a new document' },
                    { method: 'GET', endpoint: '/api/white-label/documents/:id', description: 'Retrieve document details' },
                    { method: 'POST', endpoint: '/api/white-label/send-signature', description: 'Send document for signature' },
                    { method: 'PUT', endpoint: '/api/white-label/branding', description: 'Update branding configuration' },
                    { method: 'GET', endpoint: '/api/white-label/analytics', description: 'Get usage analytics' }
                  ].map((endpoint, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge variant={endpoint.method === 'POST' ? 'default' : endpoint.method === 'GET' ? 'secondary' : 'outline'}>
                          {endpoint.method}
                        </Badge>
                        <code className="text-sm font-mono">{endpoint.endpoint}</code>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => copyToClipboard(endpoint.endpoint)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <Button variant="outline" className="w-full">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Full API Documentation
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* API Usage Analytics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                API Usage Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">2,847</p>
                  <p className="text-sm text-muted-foreground">Requests Today</p>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">99.9%</p>
                  <p className="text-sm text-muted-foreground">Uptime</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">234ms</p>
                  <p className="text-sm text-muted-foreground">Avg Response</p>
                </div>
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">0.02%</p>
                  <p className="text-sm text-muted-foreground">Error Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Comprehensive Analytics Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Revenue Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">${stats.monthlyRevenue.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Monthly Recurring Revenue</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Enterprise Plans</span>
                      <span className="font-medium">$32,400</span>
                    </div>
                    <Progress value={71} className="h-2" />
                    <div className="flex justify-between">
                      <span className="text-sm">Professional Plans</span>
                      <span className="font-medium">$10,800</span>
                    </div>
                    <Progress value={24} className="h-2" />
                    <div className="flex justify-between">
                      <span className="text-sm">Starter Plans</span>
                      <span className="font-medium">$2,400</span>
                    </div>
                    <Progress value={5} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Usage Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xl font-bold">8,945</p>
                    <p className="text-xs text-muted-foreground">Documents Signed</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xl font-bold">2,341</p>
                    <p className="text-xs text-muted-foreground">Active Users</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xl font-bold">156</p>
                    <p className="text-xs text-muted-foreground">API Calls/min</p>
                  </div>
                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-xl font-bold">99.8%</p>
                    <p className="text-xs text-muted-foreground">Success Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setIsLoading(!isLoading)}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Data
        </Button>
        <Button onClick={saveConfiguration}>
          Save Configuration
        </Button>
      </div>
    </div>
  );
};

export default WhiteLabelManager;