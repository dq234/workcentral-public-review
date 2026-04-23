
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Download, FileText, Calendar, Shield, Settings, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ExportConfig {
  format: 'csv' | 'pdf' | 'json';
  dateRange: {
    from: string;
    to: string;
  };
  includePersonalData: boolean;
  includePhotos: boolean;
  includeBiometrics: boolean;
  gdprCompliant: boolean;
  ndprCompliant: boolean;
  purpose: string;
}

interface ComplianceFlag {
  id: string;
  visitorId: string;
  visitorName: string;
  flag: 'opt-in' | 'opt-out' | 'data-retention' | 'deletion-request';
  status: 'active' | 'pending' | 'completed';
  createdAt: string;
  expiresAt?: string;
}

export const ComplianceExport: React.FC = () => {
  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    format: 'csv',
    dateRange: {
      from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      to: new Date().toISOString().split('T')[0]
    },
    includePersonalData: false,
    includePhotos: false,
    includeBiometrics: false,
    gdprCompliant: true,
    ndprCompliant: true,
    purpose: ''
  });

  const [complianceFlags, setComplianceFlags] = useState<ComplianceFlag[]>([
    {
      id: '1',
      visitorId: 'v1',
      visitorName: 'John Doe',
      flag: 'opt-in',
      status: 'active',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      visitorId: 'v2',
      visitorName: 'Jane Smith',
      flag: 'opt-out',
      status: 'active',
      createdAt: '2024-01-20T14:30:00Z'
    },
    {
      id: '3',
      visitorId: 'v3',
      visitorName: 'Bob Wilson',
      flag: 'deletion-request',
      status: 'pending',
      createdAt: '2024-01-25T09:15:00Z',
      expiresAt: '2024-02-25T09:15:00Z'
    }
  ]);

  const [isExporting, setIsExporting] = useState(false);

  const validateExportConfig = (): boolean => {
    if (!exportConfig.dateRange.from || !exportConfig.dateRange.to) {
      toast.error('Please select a valid date range');
      return false;
    }

    if (exportConfig.includePersonalData && !exportConfig.purpose) {
      toast.error('Purpose is required when exporting personal data');
      return false;
    }

    if (new Date(exportConfig.dateRange.from) > new Date(exportConfig.dateRange.to)) {
      toast.error('Start date must be before end date');
      return false;
    }

    return true;
  };

  const exportData = async () => {
    if (!validateExportConfig()) return;

    setIsExporting(true);
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real implementation, this would:
      // 1. Query the database with the specified filters
      // 2. Apply data privacy filters based on compliance flags
      // 3. Generate the export file
      // 4. Provide download link or send via email

      toast.success(`Export completed! ${exportConfig.format.toUpperCase()} file ready for download.`);
      
      // Log the export for audit purposes
      console.log('Export completed:', {
        format: exportConfig.format,
        dateRange: exportConfig.dateRange,
        compliance: {
          gdpr: exportConfig.gdprCompliant,
          ndpr: exportConfig.ndprCompliant
        },
        purpose: exportConfig.purpose,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const updateComplianceFlag = (flagId: string, newStatus: ComplianceFlag['status']) => {
    setComplianceFlags(prev =>
      prev.map(flag =>
        flag.id === flagId ? { ...flag, status: newStatus } : flag
      )
    );
    toast.success('Compliance flag updated');
  };

  const getFlagColor = (flag: string) => {
    switch (flag) {
      case 'opt-in': return 'bg-green-100 text-green-800';
      case 'opt-out': return 'bg-red-100 text-red-800';
      case 'data-retention': return 'bg-blue-100 text-blue-800';
      case 'deletion-request': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Data Export & Compliance
          </CardTitle>
          <CardDescription>
            Export visitor data with full GDPR and NDPR compliance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Export Format</label>
              <select
                className="w-full p-2 border rounded-md"
                value={exportConfig.format}
                onChange={(e) => setExportConfig({...exportConfig, format: e.target.value as any})}
              >
                <option value="csv">CSV</option>
                <option value="pdf">PDF Report</option>
                <option value="json">JSON</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">From Date</label>
              <Input
                type="date"
                value={exportConfig.dateRange.from}
                onChange={(e) => setExportConfig({
                  ...exportConfig,
                  dateRange: {...exportConfig.dateRange, from: e.target.value}
                })}
              />
            </div>
            
            <div>
              <label className="text-sm font-medium mb-2 block">To Date</label>
              <Input
                type="date"
                value={exportConfig.dateRange.to}
                onChange={(e) => setExportConfig({
                  ...exportConfig,
                  dateRange: {...exportConfig.dateRange, to: e.target.value}
                })}
              />
            </div>
          </div>

          {/* Data Inclusion Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Data Inclusion</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Personal Data</h4>
                  <p className="text-sm text-gray-600">Names, emails, phone numbers</p>
                </div>
                <Switch
                  checked={exportConfig.includePersonalData}
                  onCheckedChange={(checked) => setExportConfig({...exportConfig, includePersonalData: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Photos</h4>
                  <p className="text-sm text-gray-600">Visitor photos and images</p>
                </div>
                <Switch
                  checked={exportConfig.includePhotos}
                  onCheckedChange={(checked) => setExportConfig({...exportConfig, includePhotos: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <h4 className="font-medium">Biometric Data</h4>
                  <p className="text-sm text-gray-600">Facial recognition data</p>
                </div>
                <Switch
                  checked={exportConfig.includeBiometrics}
                  onCheckedChange={(checked) => setExportConfig({...exportConfig, includeBiometrics: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                <div>
                  <h4 className="font-medium text-green-900">GDPR Compliant</h4>
                  <p className="text-sm text-green-700">EU data protection</p>
                </div>
                <Switch
                  checked={exportConfig.gdprCompliant}
                  onCheckedChange={(checked) => setExportConfig({...exportConfig, gdprCompliant: checked})}
                />
              </div>
            </div>
          </div>

          {/* Purpose Field */}
          {exportConfig.includePersonalData && (
            <div>
              <label className="text-sm font-medium mb-2 block">
                Purpose for Data Export <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="e.g., Security audit, Compliance review, Legal requirement"
                value={exportConfig.purpose}
                onChange={(e) => setExportConfig({...exportConfig, purpose: e.target.value})}
              />
              <p className="text-xs text-gray-600 mt-1">
                Required for personal data exports to comply with data protection laws
              </p>
            </div>
          )}

          {/* Export Button */}
          <Button 
            onClick={exportData} 
            disabled={isExporting}
            className="w-full md:w-auto"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export Data
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Compliance Flags Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Compliance Flags
            </span>
            <Badge variant="secondary">{complianceFlags.length} flags</Badge>
          </CardTitle>
          <CardDescription>
            Manage visitor data privacy preferences and compliance requirements
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {complianceFlags.map((flag) => (
              <div key={flag.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium">{flag.visitorName}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={getFlagColor(flag.flag)}>
                        {flag.flag.replace('-', ' ')}
                      </Badge>
                      <Badge className={getStatusColor(flag.status)}>
                        {flag.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Created: {new Date(flag.createdAt).toLocaleDateString()}
                      {flag.expiresAt && ` • Expires: ${new Date(flag.expiresAt).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  {flag.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateComplianceFlag(flag.id, 'completed')}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Complete
                      </Button>
                    </>
                  )}
                  <Button size="sm" variant="ghost">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            
            {complianceFlags.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No compliance flags set</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <Download className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-medium">Multiple Formats</h3>
            <p className="text-sm text-gray-600">CSV, PDF, JSON exports</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Shield className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-medium">Privacy Compliant</h3>
            <p className="text-sm text-gray-600">GDPR & NDPR ready</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-purple-600" />
            <h3 className="font-medium">Date Filtering</h3>
            <p className="text-sm text-gray-600">Custom date ranges</p>
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-orange-600" />
            <h3 className="font-medium">Audit Trail</h3>
            <p className="text-sm text-gray-600">Complete export logs</p>
          </div>
        </Card>
      </div>
    </div>
  );
};
