import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Palette,
  Building,
  Settings,
  Download,
  Eye,
  Copy,
  CheckCircle
} from 'lucide-react';

export const ClientCustomizerPanel = () => {
  const [clientConfig, setClientConfig] = useState({
    companyName: 'Your Company',
    primaryColor: '#3b82f6',
    logo: null,
    features: {
      qrCheckin: true,
      photoCapture: true,
      badgePrinting: true,
      hostNotifications: true,
      securityScreening: false,
      multiLocation: false
    },
    branding: {
      welcomeMessage: 'Welcome to our office',
      backgroundColor: '#ffffff',
      accentColor: '#f1f5f9'
    }
  });

  const [copied, setCopied] = useState(false);

  const updateConfig = (path: string, value: any) => {
    setClientConfig(prev => {
      const keys = path.split('.');
      const updated = { ...prev };
      let current = updated;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return updated;
    });
  };

  const generateQuote = () => {
    const basePrice = 99;
    const featureCount = Object.values(clientConfig.features).filter(Boolean).length;
    const monthlyPrice = basePrice + (featureCount * 15);
    
    return {
      monthly: monthlyPrice,
      annual: monthlyPrice * 12 * 0.85, // 15% annual discount
      setup: 199
    };
  };

  const quote = generateQuote();

  const copyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(clientConfig, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          Client Customization Studio
        </h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyConfig}>
            {copied ? <CheckCircle className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copied ? 'Copied!' : 'Export Config'}
          </Button>
          <Button size="sm">
            <Download className="h-4 w-4 mr-2" />
            Generate Proposal
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building className="mr-2 h-5 w-5" />
                Company Branding
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={clientConfig.companyName}
                    onChange={(e) => updateConfig('companyName', e.target.value)}
                    placeholder="Enter company name"
                  />
                </div>
                <div>
                  <Label htmlFor="welcomeMessage">Welcome Message</Label>
                  <Input
                    id="welcomeMessage"
                    value={clientConfig.branding.welcomeMessage}
                    onChange={(e) => updateConfig('branding.welcomeMessage', e.target.value)}
                    placeholder="Welcome message"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      id="primaryColor"
                      value={clientConfig.primaryColor}
                      onChange={(e) => updateConfig('primaryColor', e.target.value)}
                      className="w-12 h-10 rounded border"
                    />
                    <Input
                      value={clientConfig.primaryColor}
                      onChange={(e) => updateConfig('primaryColor', e.target.value)}
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="backgroundColor">Background</Label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      id="backgroundColor"
                      value={clientConfig.branding.backgroundColor}
                      onChange={(e) => updateConfig('branding.backgroundColor', e.target.value)}
                      className="w-12 h-10 rounded border"
                    />
                    <Input
                      value={clientConfig.branding.backgroundColor}
                      onChange={(e) => updateConfig('branding.backgroundColor', e.target.value)}
                      placeholder="#ffffff"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="accentColor">Accent Color</Label>
                  <div className="flex gap-2 mt-1">
                    <input
                      type="color"
                      id="accentColor"
                      value={clientConfig.branding.accentColor}
                      onChange={(e) => updateConfig('branding.accentColor', e.target.value)}
                      className="w-12 h-10 rounded border"
                    />
                    <Input
                      value={clientConfig.branding.accentColor}
                      onChange={(e) => updateConfig('branding.accentColor', e.target.value)}
                      placeholder="#f1f5f9"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="mr-2 h-5 w-5" />
                Feature Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(clientConfig.features).map(([key, enabled]) => (
                  <div key={key} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <div className="font-medium">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {getFeatureDescription(key)}
                      </div>
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => updateConfig(`features.${key}`, checked)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="mr-2 h-5 w-5" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="p-6 rounded-lg border-2 border-dashed min-h-[200px] flex flex-col items-center justify-center"
                style={{ 
                  backgroundColor: clientConfig.branding.backgroundColor,
                  borderColor: clientConfig.primaryColor + '40'
                }}
              >
                <div 
                  className="text-2xl font-bold mb-2"
                  style={{ color: clientConfig.primaryColor }}
                >
                  {clientConfig.companyName}
                </div>
                <div className="text-muted-foreground mb-4">
                  {clientConfig.branding.welcomeMessage}
                </div>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(clientConfig.features)
                    .filter(([_, enabled]) => enabled)
                    .map(([feature, _]) => (
                      <Badge 
                        key={feature} 
                        variant="secondary"
                        style={{ backgroundColor: clientConfig.primaryColor + '20', color: clientConfig.primaryColor }}
                      >
                        {feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Badge>
                    ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="mr-2 h-5 w-5" />
                Pricing Calculator
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100/50">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-900">${quote.monthly}</div>
                    <div className="text-sm text-blue-700">per month</div>
                  </div>
                </div>
                
                <div className="p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100/50">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-900">${Math.round(quote.annual)}</div>
                    <div className="text-sm text-green-700">annual (15% savings)</div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100/50">
                  <div className="text-center">
                    <div className="text-lg font-bold text-purple-900">${quote.setup}</div>
                    <div className="text-sm text-purple-700">one-time setup</div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t">
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span>Base Platform:</span>
                    <span>$99</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Features ({Object.values(clientConfig.features).filter(Boolean).length}):</span>
                    <span>+${Object.values(clientConfig.features).filter(Boolean).length * 15}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Deployment Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between items-center p-2 rounded bg-muted/30">
                  <span className="text-sm font-medium">Cloud Hosted</span>
                  <Badge variant="outline" className="text-xs">Recommended</Badge>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-muted/30">
                  <span className="text-sm font-medium">On-Premise</span>
                  <Badge variant="outline" className="text-xs">Enterprise</Badge>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-muted/30">
                  <span className="text-sm font-medium">Hybrid</span>
                  <Badge variant="outline" className="text-xs">Custom</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" size="sm">
                Schedule Demo Call
              </Button>
              <Button variant="outline" className="w-full" size="sm">
                Request Trial Access
              </Button>
              <Button variant="outline" className="w-full" size="sm">
                Download Proposal
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

function getFeatureDescription(key: string): string {
  const descriptions: Record<string, string> = {
    qrCheckin: 'Contactless QR code check-in',
    photoCapture: 'Visitor photo capture and storage',
    badgePrinting: 'Automatic visitor badge printing',
    hostNotifications: 'Real-time host notifications',
    securityScreening: 'Advanced security screening',
    multiLocation: 'Multi-location support'
  };
  return descriptions[key] || 'Feature description';
}