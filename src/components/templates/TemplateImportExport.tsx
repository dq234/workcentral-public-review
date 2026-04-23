import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { useCreateTemplate, type DocumentTemplate } from '@/hooks/useTemplates';
import { useToast } from '@/hooks/use-toast';
import { 
  Upload, Download, FileText, CheckCircle, 
  AlertCircle, Package, Archive, Import, 
  ArrowUpToLine, X, Loader2
} from 'lucide-react';
import { format } from 'date-fns';

interface TemplateImportExportProps {
  isOpen: boolean;
  onClose: () => void;
  templates?: DocumentTemplate[];
  mode: 'import' | 'export';
}

interface ImportedTemplate {
  title: string;
  category: string;
  description: string;
  data: any;
  status: 'pending' | 'success' | 'error';
  error?: string;
}

export const TemplateImportExport: React.FC<TemplateImportExportProps> = ({
  isOpen,
  onClose,
  templates = [],
  mode
}) => {
  const [activeTab, setActiveTab] = useState(mode);
  const [importedTemplates, setImportedTemplates] = useState<ImportedTemplate[]>([]);
  const [selectedTemplates, setSelectedTemplates] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createTemplate = useCreateTemplate();
  const { toast } = useToast();

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newTemplates: ImportedTemplate[] = [];

    for (const file of Array.from(files)) {
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        
        // Validate template structure
        if (data.title && data.category) {
          newTemplates.push({
            title: data.title,
            category: data.category,
            description: data.description || '',
            data: data,
            status: 'pending'
          });
        } else {
          newTemplates.push({
            title: file.name,
            category: 'other',
            description: 'Invalid template format',
            data: data,
            status: 'error',
            error: 'Invalid template structure'
          });
        }
      } catch (error) {
        newTemplates.push({
          title: file.name,
          category: 'other',
          description: 'Failed to parse file',
          data: null,
          status: 'error',
          error: 'Invalid JSON format'
        });
      }
    }

    setImportedTemplates(newTemplates);
  };

  const handleImport = async () => {
    if (importedTemplates.length === 0) return;

    setIsImporting(true);
    setImportProgress(0);

    const validTemplates = importedTemplates.filter(t => t.status === 'pending');
    
    for (let i = 0; i < validTemplates.length; i++) {
      const template = validTemplates[i];
      
      try {
        await createTemplate.mutateAsync({
          title: template.title,
          description: template.description,
          category: template.category,
          template_data: template.data,
        });
        
        template.status = 'success';
      } catch (error) {
        template.status = 'error';
        template.error = 'Failed to create template';
      }
      
      setImportProgress(((i + 1) / validTemplates.length) * 100);
    }

    setIsImporting(false);
    toast({
      title: "Import completed",
      description: `Successfully imported ${validTemplates.filter(t => t.status === 'success').length} templates`,
    });
  };

  const handleExport = async () => {
    if (selectedTemplates.length === 0) {
      toast({
        title: "No templates selected",
        description: "Please select templates to export",
        variant: "destructive",
      });
      return;
    }

    setIsExporting(true);

    try {
      const templatesToExport = templates.filter(t => selectedTemplates.includes(t.id));
      
      if (selectedTemplates.length === 1) {
        // Export single template
        const template = templatesToExport[0];
        const exportData = {
          title: template.title,
          description: template.description,
          category: template.category,
          template_data: template.template_data,
          created_at: template.created_at,
          metadata: {}
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${template.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // Export multiple templates as archive
        const exportData = templatesToExport.map(template => ({
          title: template.title,
          description: template.description,
          category: template.category,
          template_data: template.template_data,
          created_at: template.created_at,
          metadata: {}
        }));

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `templates_export_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Export completed",
        description: `Successfully exported ${selectedTemplates.length} templates`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export templates",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const toggleTemplateSelection = (templateId: string) => {
    setSelectedTemplates(prev => 
      prev.includes(templateId) 
        ? prev.filter(id => id !== templateId)
        : [...prev, templateId]
    );
  };

  const selectAllTemplates = () => {
    if (selectedTemplates.length === templates.length) {
      setSelectedTemplates([]);
    } else {
      setSelectedTemplates(templates.map(t => t.id));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {activeTab === 'import' ? (
              <>
                <Import className="h-5 w-5" />
                Import Templates
              </>
            ) : (
              <>
                <ArrowUpToLine className="h-5 w-5" />
                Export Templates
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {activeTab === 'import' ? 
              'Import document templates from files or archives' :
              'Export your templates for backup or sharing'
            }
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'import' | 'export')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="import">Import Templates</TabsTrigger>
            <TabsTrigger value="export">Export Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="import" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Upload Templates
                </CardTitle>
                <CardDescription>
                  Select JSON files containing template data to import
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <div className="space-y-2">
                    <p className="text-lg font-medium">Drop files here or click to browse</p>
                    <p className="text-sm text-muted-foreground">
                      Support for JSON template files
                    </p>
                  </div>
                  <Button 
                    className="mt-4" 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose Files
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {importedTemplates.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-medium">
                        Templates to Import ({importedTemplates.length})
                      </h3>
                      <Button 
                        onClick={handleImport}
                        disabled={isImporting || importedTemplates.every(t => t.status !== 'pending')}
                      >
                        {isImporting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Importing...
                          </>
                        ) : (
                          'Import Templates'
                        )}
                      </Button>
                    </div>

                    {isImporting && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Import Progress</span>
                          <span>{Math.round(importProgress)}%</span>
                        </div>
                        <Progress value={importProgress} />
                      </div>
                    )}

                    <div className="space-y-2">
                      {importedTemplates.map((template, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                              <p className="font-medium">{template.title}</p>
                              <p className="text-sm text-muted-foreground">{template.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {template.status === 'pending' && (
                              <Badge variant="secondary">Pending</Badge>
                            )}
                            {template.status === 'success' && (
                              <Badge variant="default" className="bg-green-500">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Success
                              </Badge>
                            )}
                            {template.status === 'error' && (
                              <Badge variant="destructive">
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Error
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Templates
                </CardTitle>
                <CardDescription>
                  Select templates to export as JSON files
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {templates.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Templates Available</h3>
                    <p className="text-muted-foreground">
                      Create some templates first to export them
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={selectedTemplates.length === templates.length}
                          onCheckedChange={selectAllTemplates}
                        />
                        <Label>Select All ({templates.length} templates)</Label>
                      </div>
                      <Button 
                        onClick={handleExport}
                        disabled={isExporting || selectedTemplates.length === 0}
                      >
                        {isExporting ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Exporting...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4 mr-2" />
                            Export Selected ({selectedTemplates.length})
                          </>
                        )}
                      </Button>
                    </div>

                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {templates.map((template) => (
                        <div key={template.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={selectedTemplates.includes(template.id)}
                              onCheckedChange={() => toggleTemplateSelection(template.id)}
                            />
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                              <p className="font-medium">{template.title}</p>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Badge variant="outline">{template.category}</Badge>
                                <span>Created {format(new Date(template.created_at || ''), 'MMM d, yyyy')}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};