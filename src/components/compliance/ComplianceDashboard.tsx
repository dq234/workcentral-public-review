// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Building, 
  Calculator, 
  Users, 
  FileText,
  Globe,
  Clock
} from 'lucide-react';
import { 
  RegionalComplianceService, 
  COMPLIANCE_FRAMEWORKS, 
  ComplianceRegion 
} from '@/lib/compliance';
import { useLanguage } from '@/lib/i18n';

interface ComplianceDashboardProps {
  selectedRegion?: ComplianceRegion;
  businessType?: 'general' | 'financial' | 'healthcare' | 'tech';
  onRegionChange?: (region: ComplianceRegion) => void;
  className?: string;
}

export function ComplianceDashboard({
  selectedRegion,
  businessType = 'general',
  onRegionChange,
  className = ''
}: ComplianceDashboardProps) {
  const { t } = useLanguage();
  const [region, setRegion] = useState<ComplianceRegion>(
    selectedRegion || 'US'
  );
  const [selectedBusinessType, setSelectedBusinessType] = useState(businessType);
  const [complianceData, setComplianceData] = useState<any>(null);

  useEffect(() => {
    if (selectedRegion && selectedRegion !== region) {
      setRegion(selectedRegion);
    }
  }, [selectedRegion, region]);

  useEffect(() => {
    const checklist = RegionalComplianceService.generateComplianceChecklist(region, selectedBusinessType);
    setComplianceData(checklist);
  }, [region, selectedBusinessType]);

  const handleRegionChange = (newRegion: ComplianceRegion) => {
    setRegion(newRegion);
    if (onRegionChange) {
      onRegionChange(newRegion);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <Shield className="w-4 h-4" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  if (!complianceData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading compliance data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-6xl space-y-6 ${className}`}>
      {/* Header Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            {t('compliance.dashboard.title', 'Regional Compliance Dashboard')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Region Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('compliance.dashboard.region', 'Region')}
              </label>
              <Select value={region} onValueChange={handleRegionChange}>
                <SelectTrigger>
                  <SelectValue>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      {COMPLIANCE_FRAMEWORKS[region].region}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(COMPLIANCE_FRAMEWORKS).map(([code, info]) => (
                    <SelectItem key={code} value={code}>
                      {info.region}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Business Type Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('compliance.dashboard.business_type', 'Business Type')}
              </label>
              <Select 
                value={selectedBusinessType} 
                onValueChange={(value: any) => setSelectedBusinessType(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Business</SelectItem>
                  <SelectItem value="financial">Financial Services</SelectItem>
                  <SelectItem value="healthcare">Healthcare</SelectItem>
                  <SelectItem value="tech">Technology</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Overview */}
      <Tabs defaultValue="frameworks" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="frameworks" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Frameworks
          </TabsTrigger>
          <TabsTrigger value="registration" className="flex items-center gap-2">
            <Building className="w-4 h-4" />
            Registration
          </TabsTrigger>
          <TabsTrigger value="taxation" className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            Taxation
          </TabsTrigger>
          <TabsTrigger value="employment" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Employment
          </TabsTrigger>
        </TabsList>

        {/* Compliance Frameworks */}
        <TabsContent value="frameworks">
          <Card>
            <CardHeader>
              <CardTitle>Required Compliance Frameworks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {complianceData.frameworks.map((framework: any, index: number) => (
                <div key={index} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getPriorityIcon(framework.priority)}
                      <h4 className="font-semibold">{framework.name}</h4>
                    </div>
                    <Badge variant={getPriorityColor(framework.priority) as any}>
                      {framework.priority}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground">
                    {framework.description}
                  </p>
                  
                  <div className="space-y-2">
                    <h5 className="text-sm font-medium">Key Requirements:</h5>
                    <ul className="text-sm space-y-1">
                      {framework.requirements.map((req: string, reqIndex: number) => (
                        <li key={reqIndex} className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0"></div>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <Alert>
                    <FileText className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Implementation:</strong> {framework.implementation}
                    </AlertDescription>
                  </Alert>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Registration */}
        <TabsContent value="registration">
          <Card>
            <CardHeader>
              <CardTitle>Business Registration Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">Timeframe</span>
                  </div>
                  <p className="text-sm">{complianceData.businessSetup.timeframe}</p>
                </div>
                
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calculator className="w-4 h-4" />
                    <span className="font-medium">Estimated Costs</span>
                  </div>
                  <p className="text-sm">{complianceData.businessSetup.estimatedCosts}</p>
                </div>
                
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4" />
                    <span className="font-medium">Documents</span>
                  </div>
                  <p className="text-sm">{complianceData.businessSetup.registration.length} required</p>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-3">Required Registrations:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {complianceData.businessSetup.registration.map((req: string, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                      <CheckCircle className="w-5 h-5 text-muted-foreground" />
                      <span className="text-sm">{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Taxation */}
        <TabsContent value="taxation">
          <Card>
            <CardHeader>
              <CardTitle>Tax Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {complianceData.ongoing.taxation.rates.map(([type, info]: [string, any], index: number) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium capitalize">{type.replace(/([A-Z])/g, ' $1')}</span>
                      <Badge variant="outline">{info.rate}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{info.type}</p>
                  </div>
                ))}
              </div>
              
              <Separator />
              
              <Alert>
                <Calculator className="h-4 w-4" />
                <AlertDescription>
                  <strong>Filing Schedule:</strong> {complianceData.ongoing.taxation.filingSchedule}
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Employment Law */}
        <TabsContent value="employment">
          <Card>
            <CardHeader>
              <CardTitle>Employment Law Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(complianceData.ongoing.employment).map(([key, value], index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="font-medium capitalize">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {typeof value === 'string' ? value : JSON.stringify(value)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ComplianceDashboard;