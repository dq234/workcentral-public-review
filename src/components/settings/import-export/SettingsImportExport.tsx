import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Download, 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Copy,
  Eye,
  Database,
  Settings as SettingsIcon
} from 'lucide-react';
import { useUnifiedSettings, SettingsCategory } from '@/hooks/settings/useUnifiedSettings';
import { toast } from 'sonner';

interface SettingsExportData {
  version: string;
  exportDate: string;
  workspace?: {
    id: string;
    name: string;
  };
  categories: Record<SettingsCategory, Record<string, any>>;
  metadata: {
    totalSettings: number;
    exportedBy: string;
    description?: string;
  };
}

interface ImportValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  preview: {
    version: string;
    exportDate: string;
    totalSettings: number;
    categories: SettingsCategory[];
  };
}

interface SettingsImportExportProps {
  workspaceId?: string;
}

export const SettingsImportExport: React.FC<SettingsImportExportProps> = ({
  workspaceId
}) => {
  const [exportDialog, setExportDialog] = useState(false);
  const [importDialog, setImportDialog] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [importProgress, setImportProgress] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [exportData, setExportData] = useState<string>('');
  const [importData, setImportData] = useState<string>('');
  const [validationResult, setValidationResult] = useState<ImportValidationResult | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Export configuration
  const [exportConfig, setExportConfig] = useState({
    categories: ['workspace', 'personal', 'hr', 'finance', 'crm', 'support', 'marketing', 'legal', 'security', 'integrations', 'billing', 'branding'] as SettingsCategory[],
    includeMetadata: true,
    includeTemplates: false,
    description: '',
    encryptSensitiveData: true
  });

  // Import configuration
  const [importConfig, setImportConfig] = useState({
    overwriteExisting: false,
    createBackup: true,
    validateOnly: false,
    skipErrors: true,
    selectedCategories: [] as SettingsCategory[]
  });

  // Hooks for each category
  const categoryHooks = {
    workspace: useUnifiedSettings('workspace', workspaceId),
    personal: useUnifiedSettings('personal', workspaceId),
    hr: useUnifiedSettings('hr', workspaceId),
    finance: useUnifiedSettings('finance', workspaceId),
    crm: useUnifiedSettings('crm', workspaceId),
    support: useUnifiedSettings('support', workspaceId),
    marketing: useUnifiedSettings('marketing', workspaceId),
    legal: useUnifiedSettings('legal', workspaceId),
    security: useUnifiedSettings('security', workspaceId),
    integrations: useUnifiedSettings('integrations', workspaceId),
    billing: useUnifiedSettings('billing', workspaceId),
    branding: useUnifiedSettings('branding', workspaceId)
  };

  const maskSensitiveData = (key: string, value: any): any => {
    const sensitiveKeys = ['password', 'token', 'key', 'secret', 'api', 'auth'];
    if (typeof key === 'string' && sensitiveKeys.some(sensitive => key.toLowerCase().includes(sensitive))) {
      return typeof value === 'string' ? '***MASKED***' : value;
    }
    return value;
  };

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      const exportData: SettingsExportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        workspace: workspaceId ? {
          id: workspaceId,
          name: 'Current Workspace'
        } : undefined,
        categories: {} as Record<SettingsCategory, Record<string, any>>,
        metadata: {
          totalSettings: 0,
          exportedBy: 'user',
          description: exportConfig.description
        }
      };

      let totalSettings = 0;
      const totalCategories = exportConfig.categories.length;

      for (let i = 0; i < exportConfig.categories.length; i++) {
        const category = exportConfig.categories[i];
        const hook = categoryHooks[category];
        
        if (hook?.settings) {
          const categorySettings: Record<string, any> = {};
          
          hook.settings.forEach(setting => {
            const value = exportConfig.encryptSensitiveData 
              ? maskSensitiveData(setting.setting_key, setting.setting_value)
              : setting.setting_value;
            
            categorySettings[setting.setting_key] = value;
            totalSettings++;
          });

          exportData.categories[category] = categorySettings;
        }

        setExportProgress(((i + 1) / totalCategories) * 100);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      exportData.metadata.totalSettings = totalSettings;

      const jsonString = JSON.stringify(exportData, null, 2);
      setExportData(jsonString);

      // Download file
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `settings-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${totalSettings} settings successfully`);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export settings');
    } finally {
      setIsExporting(false);
      setExportDialog(false);
    }
  };

  const validateImportData = (data: string): ImportValidationResult => {
    try {
      const parsed: SettingsExportData = JSON.parse(data);
      const errors: string[] = [];
      const warnings: string[] = [];

      // Version validation
      if (!parsed.version || parsed.version !== '1.0') {
        warnings.push('Version mismatch - may have compatibility issues');
      }

      // Structure validation
      if (!parsed.categories) {
        errors.push('Missing categories in import data');
      }

      if (!parsed.metadata) {
        warnings.push('Missing metadata - some information may be lost');
      }

      // Workspace validation
      if (workspaceId && parsed.workspace && parsed.workspace.id !== workspaceId) {
        warnings.push('Import data is from a different workspace');
      }

      // Categories validation
      const availableCategories = Object.keys(parsed.categories) as SettingsCategory[];
      const validCategories = availableCategories.filter(cat => 
        ['workspace', 'personal', 'hr', 'finance', 'crm', 'support', 'marketing', 'legal', 'security', 'integrations', 'billing', 'branding'].includes(cat)
      );

      if (validCategories.length === 0) {
        errors.push('No valid categories found in import data');
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        preview: {
          version: parsed.version || 'Unknown',
          exportDate: parsed.exportDate || 'Unknown',
          totalSettings: parsed.metadata?.totalSettings || 0,
          categories: validCategories
        }
      };
    } catch (error) {
      return {
        isValid: false,
        errors: ['Invalid JSON format'],
        warnings: [],
        preview: {
          version: 'Unknown',
          exportDate: 'Unknown',
          totalSettings: 0,
          categories: []
        }
      };
    }
  };

  const handleImportValidation = () => {
    const result = validateImportData(importData);
    setValidationResult(result);
    
    if (result.isValid) {
      setImportConfig(prev => ({
        ...prev,
        selectedCategories: result.preview.categories
      }));
    }
  };

  const handleImport = async () => {
    if (!validationResult?.isValid) {
      toast.error('Please validate the import data first');
      return;
    }

    setIsImporting(true);
    setImportProgress(0);

    try {
      const parsed: SettingsExportData = JSON.parse(importData);
      
      if (importConfig.createBackup) {
        // Create backup before import
        await handleExport();
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      let importedCount = 0;
      let failedCount = 0;
      const totalCategories = importConfig.selectedCategories.length;

      for (let i = 0; i < importConfig.selectedCategories.length; i++) {
        const category = importConfig.selectedCategories[i];
        const categoryData = parsed.categories[category];
        const hook = categoryHooks[category];

        if (categoryData && hook) {
          try {
            if (importConfig.validateOnly) {
              // Only validate, don't actually import
              console.log(`Would import ${Object.keys(categoryData).length} settings for ${category}`);
            } else {
              await new Promise(resolve => {
                hook.bulkUpdate({
                  updates: categoryData,
                  scope: workspaceId ? 'workspace' : 'user'
                });
                setTimeout(resolve, 200);
              });
            }
            
            importedCount += Object.keys(categoryData).length;
          } catch (error) {
            console.error(`Failed to import ${category}:`, error);
            failedCount++;
            
            if (!importConfig.skipErrors) {
              throw error;
            }
          }
        }

        setImportProgress(((i + 1) / totalCategories) * 100);
      }

      const message = importConfig.validateOnly 
        ? `Validation successful: ${importedCount} settings ready to import`
        : `Imported ${importedCount} settings successfully${failedCount > 0 ? ` (${failedCount} failed)` : ''}`;
      
      toast.success(message);
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import settings');
    } finally {
      setIsImporting(false);
      setImportDialog(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setImportData(content);
        handleImportValidation();
      };
      reader.readAsText(file);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(exportData);
      toast.success('Export data copied to clipboard');
    } catch (error) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Import & Export Settings</h2>
        <p className="text-muted-foreground">
          Backup, migrate, and share your configuration settings
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Export Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Export Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Export your current settings configuration for backup or migration to another workspace.
            </p>
            
            <div className="space-y-2">
              <h4 className="font-medium">Quick Export Options</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setExportConfig(prev => ({
                      ...prev,
                      categories: ['workspace', 'personal'],
                      description: 'Basic settings export'
                    }));
                    setExportDialog(true);
                  }}
                >
                  <SettingsIcon className="h-4 w-4 mr-1" />
                  Basic
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setExportConfig(prev => ({
                      ...prev,
                      categories: ['workspace', 'hr', 'finance', 'legal'],
                      description: 'Business settings export'
                    }));
                    setExportDialog(true);
                  }}
                >
                  <Database className="h-4 w-4 mr-1" />
                  Business
                </Button>
              </div>
            </div>

            <Dialog open={exportDialog} onOpenChange={setExportDialog}>
              <DialogTrigger asChild>
                <Button className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Custom Export
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Export Settings Configuration</DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  <div>
                    <Label>Description (Optional)</Label>
                    <Input
                      value={exportConfig.description}
                      onChange={(e) => setExportConfig(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe this export..."
                    />
                  </div>

                  <div>
                    <Label>Categories to Export</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {(['workspace', 'personal', 'hr', 'finance', 'crm', 'support', 'marketing', 'legal', 'security', 'integrations', 'billing', 'branding'] as SettingsCategory[]).map(category => (
                        <div key={category} className="flex items-center space-x-2">
                          <Checkbox
                            id={`export-${category}`}
                            checked={exportConfig.categories.includes(category)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setExportConfig(prev => ({
                                  ...prev,
                                  categories: [...prev.categories, category]
                                }));
                              } else {
                                setExportConfig(prev => ({
                                  ...prev,
                                  categories: prev.categories.filter(c => c !== category)
                                }));
                              }
                            }}
                          />
                          <Label htmlFor={`export-${category}`} className="text-sm capitalize">
                            {category}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="include-metadata"
                        checked={exportConfig.includeMetadata}
                        onCheckedChange={(checked) => setExportConfig(prev => ({ ...prev, includeMetadata: !!checked }))}
                      />
                      <Label htmlFor="include-metadata">Include metadata</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="encrypt-sensitive"
                        checked={exportConfig.encryptSensitiveData}
                        onCheckedChange={(checked) => setExportConfig(prev => ({ ...prev, encryptSensitiveData: !!checked }))}
                      />
                      <Label htmlFor="encrypt-sensitive">Mask sensitive data</Label>
                    </div>
                  </div>

                  {isExporting && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Exporting settings...</span>
                        <span>{Math.round(exportProgress)}%</span>
                      </div>
                      <Progress value={exportProgress} />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button 
                      onClick={handleExport} 
                      disabled={isExporting || exportConfig.categories.length === 0}
                      className="flex-1"
                    >
                      {isExporting ? 'Exporting...' : 'Export Settings'}
                    </Button>
                    <Button variant="outline" onClick={() => setExportDialog(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Import Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Import Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Import settings from a backup file or another workspace configuration.
            </p>

            <div className="space-y-2">
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Upload File
                </Button>
                <Dialog open={importDialog} onOpenChange={setImportDialog}>
                  <DialogTrigger asChild>
                    <Button className="flex-1">
                      <Upload className="h-4 w-4 mr-2" />
                      Paste Data
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle>Import Settings</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-6">
                      <div>
                        <Label>Import Data (JSON)</Label>
                        <Textarea
                          value={importData}
                          onChange={(e) => setImportData(e.target.value)}
                          placeholder="Paste your exported settings JSON here..."
                          className="font-mono text-sm min-h-[200px]"
                        />
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" onClick={handleImportValidation}>
                            <Eye className="h-4 w-4 mr-1" />
                            Validate
                          </Button>
                          {exportData && (
                            <Button size="sm" variant="outline" onClick={copyToClipboard}>
                              <Copy className="h-4 w-4 mr-1" />
                              Copy Sample
                            </Button>
                          )}
                        </div>
                      </div>

                      {validationResult && (
                        <Alert className={validationResult.isValid ? 'border-green-200' : 'border-red-200'}>
                          <div className="flex items-center gap-2">
                            {validationResult.isValid ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="font-medium">
                              {validationResult.isValid ? 'Validation Successful' : 'Validation Failed'}
                            </span>
                          </div>
                          <AlertDescription className="mt-2">
                            {validationResult.errors.length > 0 && (
                              <div className="space-y-1">
                                <p className="font-medium text-red-600">Errors:</p>
                                <ul className="list-disc list-inside text-sm">
                                  {validationResult.errors.map((error, i) => (
                                    <li key={i}>{error}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {validationResult.warnings.length > 0 && (
                              <div className="space-y-1 mt-2">
                                <p className="font-medium text-yellow-600">Warnings:</p>
                                <ul className="list-disc list-inside text-sm">
                                  {validationResult.warnings.map((warning, i) => (
                                    <li key={i}>{warning}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {validationResult.isValid && (
                              <div className="mt-2 text-sm">
                                <p><strong>Settings:</strong> {validationResult.preview.totalSettings}</p>
                                <p><strong>Categories:</strong> {validationResult.preview.categories.join(', ')}</p>
                                <p><strong>Export Date:</strong> {new Date(validationResult.preview.exportDate).toLocaleDateString()}</p>
                              </div>
                            )}
                          </AlertDescription>
                        </Alert>
                      )}

                      {validationResult?.isValid && (
                        <div className="space-y-4">
                          <div>
                            <Label>Import Options</Label>
                            <div className="space-y-2 mt-2">
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="overwrite-existing"
                                  checked={importConfig.overwriteExisting}
                                  onCheckedChange={(checked) => setImportConfig(prev => ({ ...prev, overwriteExisting: !!checked }))}
                                />
                                <Label htmlFor="overwrite-existing">Overwrite existing settings</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="create-backup"
                                  checked={importConfig.createBackup}
                                  onCheckedChange={(checked) => setImportConfig(prev => ({ ...prev, createBackup: !!checked }))}
                                />
                                <Label htmlFor="create-backup">Create backup before import</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="validate-only"
                                  checked={importConfig.validateOnly}
                                  onCheckedChange={(checked) => setImportConfig(prev => ({ ...prev, validateOnly: !!checked }))}
                                />
                                <Label htmlFor="validate-only">Validate only (dry run)</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Checkbox
                                  id="skip-errors"
                                  checked={importConfig.skipErrors}
                                  onCheckedChange={(checked) => setImportConfig(prev => ({ ...prev, skipErrors: !!checked }))}
                                />
                                <Label htmlFor="skip-errors">Skip errors and continue</Label>
                              </div>
                            </div>
                          </div>

                          <div>
                            <Label>Categories to Import</Label>
                            <div className="grid grid-cols-2 gap-2 mt-2">
                              {validationResult.preview.categories.map(category => (
                                <div key={category} className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`import-${category}`}
                                    checked={importConfig.selectedCategories.includes(category)}
                                    onCheckedChange={(checked) => {
                                      if (checked) {
                                        setImportConfig(prev => ({
                                          ...prev,
                                          selectedCategories: [...prev.selectedCategories, category]
                                        }));
                                      } else {
                                        setImportConfig(prev => ({
                                          ...prev,
                                          selectedCategories: prev.selectedCategories.filter(c => c !== category)
                                        }));
                                      }
                                    }}
                                  />
                                  <Label htmlFor={`import-${category}`} className="text-sm capitalize">
                                    {category}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {isImporting && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>
                              {importConfig.validateOnly ? 'Validating settings...' : 'Importing settings...'}
                            </span>
                            <span>{Math.round(importProgress)}%</span>
                          </div>
                          <Progress value={importProgress} />
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button 
                          onClick={handleImport} 
                          disabled={!validationResult?.isValid || isImporting || importConfig.selectedCategories.length === 0}
                          className="flex-1"
                        >
                          {isImporting ? (importConfig.validateOnly ? 'Validating...' : 'Importing...') : 
                           importConfig.validateOnly ? 'Validate Import' : 'Import Settings'}
                        </Button>
                        <Button variant="outline" onClick={() => setImportDialog(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {validationResult && (
              <div className="mt-4">
                <Alert className={validationResult.isValid ? 'border-green-200' : 'border-red-200'}>
                  <div className="flex items-center gap-2">
                    {validationResult.isValid ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    )}
                    <span className="font-medium">
                      {validationResult.isValid ? 'Ready to Import' : 'Validation Issues'}
                    </span>
                  </div>
                  <AlertDescription className="mt-1">
                    {validationResult.isValid ? (
                      <div className="flex items-center gap-4 text-sm">
                        <Badge variant="outline">{validationResult.preview.totalSettings} settings</Badge>
                        <Badge variant="outline">{validationResult.preview.categories.length} categories</Badge>
                      </div>
                    ) : (
                      <p className="text-sm">{validationResult.errors[0]}</p>
                    )}
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};