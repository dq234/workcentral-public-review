import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Globe, 
  Languages, 
  MapPin,
  Clock,
  Calendar,
  Download,
  Upload,
  Settings,
  Users,
  Flag,
  FileText,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface Language {
  code: string;
  name: string;
  nativeName: string;
  completion: number;
  isActive: boolean;
  lastUpdated: string;
}

interface Region {
  code: string;
  name: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  timezone: string;
  legalFramework: string;
  signatureRequirements: string[];
  isActive: boolean;
}

interface ComplianceRegion {
  region: string;
  regulations: string[];
  documentRetention: string;
  electronicSignatureStatus: 'full' | 'limited' | 'restricted';
  certificationRequired: boolean;
}

const GlobalizationManager: React.FC = () => {
  const [activeTab, setActiveTab] = useState('languages');

  const languages: Language[] = [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      completion: 100,
      isActive: true,
      lastUpdated: '2024-01-15'
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      completion: 98,
      isActive: true,
      lastUpdated: '2024-01-14'
    },
    {
      code: 'fr',
      name: 'French',
      nativeName: 'Français',
      completion: 95,
      isActive: true,
      lastUpdated: '2024-01-12'
    },
    {
      code: 'de',
      name: 'German',
      nativeName: 'Deutsch',
      completion: 92,
      isActive: true,
      lastUpdated: '2024-01-10'
    },
    {
      code: 'pt',
      name: 'Portuguese',
      nativeName: 'Português',
      completion: 88,
      isActive: false,
      lastUpdated: '2024-01-08'
    },
    {
      code: 'zh',
      name: 'Chinese',
      nativeName: '中文',
      completion: 85,
      isActive: false,
      lastUpdated: '2024-01-05'
    },
    {
      code: 'ja',
      name: 'Japanese',
      nativeName: '日本語',
      completion: 80,
      isActive: false,
      lastUpdated: '2024-01-03'
    }
  ];

  const regions: Region[] = [
    {
      code: 'US',
      name: 'United States',
      currency: 'USD',
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12-hour',
      timezone: 'America/New_York',
      legalFramework: 'ESIGN Act, UETA',
      signatureRequirements: ['Digital signature', 'Intent to sign', 'Record retention'],
      isActive: true
    },
    {
      code: 'EU',
      name: 'European Union',
      currency: 'EUR',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24-hour',
      timezone: 'Europe/Brussels',
      legalFramework: 'eIDAS Regulation',
      signatureRequirements: ['Qualified signature', 'Advanced signature', 'Identity verification'],
      isActive: true
    },
    {
      code: 'UK',
      name: 'United Kingdom',
      currency: 'GBP',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24-hour',
      timezone: 'Europe/London',
      legalFramework: 'Electronic Communications Act',
      signatureRequirements: ['Digital signature', 'Authentication', 'Non-repudiation'],
      isActive: true
    },
    {
      code: 'CA',
      name: 'Canada',
      currency: 'CAD',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12-hour',
      timezone: 'America/Toronto',
      legalFramework: 'Electronic Transactions Act',
      signatureRequirements: ['Electronic signature', 'Consent', 'Record keeping'],
      isActive: false
    }
  ];

  const complianceRegions: ComplianceRegion[] = [
    {
      region: 'United States',
      regulations: ['ESIGN Act', 'UETA', 'HIPAA (Healthcare)', 'SOX (Financial)'],
      documentRetention: '7 years',
      electronicSignatureStatus: 'full',
      certificationRequired: false
    },
    {
      region: 'European Union',
      regulations: ['eIDAS', 'GDPR', 'MiFID II (Financial)', 'MDR (Medical)'],
      documentRetention: '10 years',
      electronicSignatureStatus: 'full',
      certificationRequired: true
    },
    {
      region: 'United Kingdom',
      regulations: ['Electronic Communications Act', 'UK GDPR', 'FCA Rules'],
      documentRetention: '6 years',
      electronicSignatureStatus: 'full',
      certificationRequired: false
    },
    {
      region: 'Asia-Pacific',
      regulations: ['Varies by country', 'Electronic Transactions Acts'],
      documentRetention: '5-10 years',
      electronicSignatureStatus: 'limited',
      certificationRequired: true
    }
  ];

  const toggleLanguage = (langCode: string) => {
    toast.success(`${languages.find(l => l.code === langCode)?.name} language updated`);
  };

  const toggleRegion = (regionCode: string) => {
    toast.success(`${regions.find(r => r.code === regionCode)?.name} region updated`);
  };

  const exportTranslations = () => {
    const translations = {
      metadata: {
        version: '1.0.0',
        exportDate: new Date().toISOString(),
        totalLanguages: languages.filter(l => l.isActive).length
      },
      languages: languages.filter(l => l.isActive).reduce((acc, lang) => {
        acc[lang.code] = {
          name: lang.name,
          nativeName: lang.nativeName,
          completion: lang.completion,
          // Mock translation data
          translations: {
            'document.title': 'Document Title',
            'sign.button': 'Sign Document',
            'status.pending': 'Pending Signature',
            'status.completed': 'Completed'
          }
        };
        return acc;
      }, {} as any)
    };

    const blob = new Blob([JSON.stringify(translations, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'translations.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Translation files exported successfully');
  };

  const getCompletionColor = (completion: number) => {
    if (completion >= 95) return 'text-green-600';
    if (completion >= 80) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSignatureStatusColor = (status: string) => {
    switch (status) {
      case 'full':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'limited':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'restricted':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Globalization Manager</h2>
          <p className="text-muted-foreground">Multi-language support and regional compliance</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportTranslations}>
            <Download className="h-4 w-4 mr-2" />
            Export Translations
          </Button>
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Import Translations
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="languages">Languages</TabsTrigger>
          <TabsTrigger value="regions">Regional Settings</TabsTrigger>
          <TabsTrigger value="compliance">Legal Compliance</TabsTrigger>
          <TabsTrigger value="localization">Content Localization</TabsTrigger>
        </TabsList>

        <TabsContent value="languages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Languages className="h-5 w-5" />
                Language Management
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage supported languages and translation completion
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {languages.map((language) => (
                  <div key={language.code} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Flag className="h-4 w-4" />
                        <span className="font-mono text-sm bg-muted px-2 py-1 rounded">
                          {language.code.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium">{language.name}</h4>
                        <p className="text-sm text-muted-foreground">{language.nativeName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className={`font-medium ${getCompletionColor(language.completion)}`}>
                          {language.completion}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Updated: {language.lastUpdated}
                        </div>
                      </div>
                      <Switch
                        checked={language.isActive}
                        onCheckedChange={() => toggleLanguage(language.code)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="regions" className="space-y-4">
          <div className="grid gap-4">
            {regions.map((region) => (
              <Card key={region.code}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <CardTitle className="text-lg">{region.name}</CardTitle>
                      <Badge variant={region.isActive ? "default" : "secondary"}>
                        {region.code}
                      </Badge>
                    </div>
                    <Switch
                      checked={region.isActive}
                      onCheckedChange={() => toggleRegion(region.code)}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">Currency & Format</Label>
                      <div className="space-y-1">
                        <div className="text-sm">{region.currency}</div>
                        <div className="text-xs text-muted-foreground">{region.dateFormat}</div>
                        <div className="text-xs text-muted-foreground">{region.timeFormat}</div>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Timezone</Label>
                      <div className="text-sm">{region.timezone}</div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Legal Framework</Label>
                      <div className="text-sm">{region.legalFramework}</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Label className="text-xs text-muted-foreground">Signature Requirements</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {region.signatureRequirements.map((req, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {req}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Regional Compliance Matrix</CardTitle>
              <p className="text-sm text-muted-foreground">
                Legal requirements and electronic signature status by region
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceRegions.map((compliance, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{compliance.region}</h4>
                        <div className="flex items-center gap-2">
                          <Badge className={getSignatureStatusColor(compliance.electronicSignatureStatus)}>
                            {compliance.electronicSignatureStatus.toUpperCase()}
                          </Badge>
                          {compliance.certificationRequired && (
                            <Badge variant="outline">Certification Required</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <Label className="text-xs text-muted-foreground">Regulations</Label>
                          <div className="space-y-1">
                            {compliance.regulations.map((reg, regIndex) => (
                              <div key={regIndex} className="text-xs">{reg}</div>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <Label className="text-xs text-muted-foreground">Document Retention</Label>
                          <div className="font-medium">{compliance.documentRetention}</div>
                        </div>
                        
                        <div>
                          <Label className="text-xs text-muted-foreground">E-Signature Status</Label>
                          <div className="capitalize font-medium">
                            {compliance.electronicSignatureStatus} Legal Recognition
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="localization" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Content Localization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.filter(l => l.isActive).map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          {lang.name} ({lang.nativeName})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Fallback Language</Label>
                  <Select defaultValue="en">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languages.filter(l => l.isActive).map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Auto-detect User Language</Label>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Right-to-Left Languages</Label>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Document Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Standard Contract</div>
                      <div className="text-xs text-muted-foreground">
                        Available in: EN, ES, FR, DE
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <FileText className="h-3 w-3 mr-1" />
                      Manage
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Privacy Policy</div>
                      <div className="text-xs text-muted-foreground">
                        Available in: EN, ES, FR
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <FileText className="h-3 w-3 mr-1" />
                      Manage
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-sm">Terms of Service</div>
                      <div className="text-xs text-muted-foreground">
                        Available in: EN, ES
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <FileText className="h-3 w-3 mr-1" />
                      Manage
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GlobalizationManager;