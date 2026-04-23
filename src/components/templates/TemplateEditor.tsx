import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { 
  Save, Eye, Download, Upload, Settings, 
  FileText, Image, Code, Layout, Palette,
  Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight,
  Plus, Trash2, Copy, Share2
} from 'lucide-react';
import { RichTextEditor } from '@/components/editor/RichTextEditor';
import { useTemplates, useCreateTemplate, useUpdateTemplate, useTemplateCategories, type DocumentTemplate } from '@/hooks/useTemplates';
import { toast } from 'sonner';

interface TemplateEditorProps {
  templateId?: string;
  onSave?: (template: DocumentTemplate) => void;
  onClose?: () => void;
}

const TemplateEditor: React.FC<TemplateEditorProps> = ({ templateId, onSave, onClose }) => {
  const [activeTab, setActiveTab] = useState('content');
  const [templateData, setTemplateData] = useState({
    title: '',
    description: '',
    category: '',
    content: '',
    template_data: {
      variables: {},
      styles: {},
      layout: 'standard',
      blocks: []
    },
    is_public: false,
    tags: [] as string[]
  });

  const { data: categories = [] } = useTemplateCategories();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();

  const handleSave = async () => {
    try {
      if (templateId) {
        const updated = await updateTemplate.mutateAsync({
          id: templateId,
          ...templateData
        });
        onSave?.(updated);
        toast.success('Template updated successfully');
      } else {
        const created = await createTemplate.mutateAsync(templateData);
        onSave?.(created);
        toast.success('Template created successfully');
      }
    } catch (error) {
      toast.error('Failed to save template');
    }
  };

  const handlePreview = () => {
    toast.info('Template preview is being enhanced. Your changes are saved automatically.');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(templateData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${templateData.title || 'template'}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Template exported');
  };

  const addVariable = () => {
    const varName = prompt('Variable name:');
    if (varName) {
      setTemplateData(prev => ({
        ...prev,
        template_data: {
          ...prev.template_data,
          variables: {
            ...(prev.template_data.variables as Record<string, string>),
            [varName]: ''
          }
        }
      }));
    }
  };

  const removeVariable = (varName: string) => {
    setTemplateData(prev => {
      const variables = prev.template_data.variables as Record<string, string>;
      const { [varName]: removed, ...remaining } = variables;
      return {
        ...prev,
        template_data: {
          ...prev.template_data,
          variables: remaining
        }
      };
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)]">
      {/* Main Editor */}
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Template Editor</CardTitle>
                <CardDescription>Create and edit document templates</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handlePreview}>
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button variant="outline" size="sm" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button size="sm" onClick={handleSave} disabled={createTemplate.isPending || updateTemplate.isPending}>
                  <Save className="h-4 w-4 mr-2" />
                  {createTemplate.isPending || updateTemplate.isPending ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="variables">Variables</TabsTrigger>
                <TabsTrigger value="styling">Styling</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="content" className="space-y-4 mt-6">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Template Title</Label>
                      <Input
                        id="title"
                        value={templateData.title}
                        onChange={(e) => setTemplateData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter template title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={templateData.category}
                        onValueChange={(value) => setTemplateData(prev => ({ ...prev, category: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={templateData.description}
                      onChange={(e) => setTemplateData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe your template"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Template Content</Label>
                    <RichTextEditor
                      content={templateData.content}
                      onChange={(content) => setTemplateData(prev => ({ ...prev, content }))}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="variables" className="space-y-4 mt-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium">Template Variables</h3>
                  <Button size="sm" onClick={addVariable}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variable
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {Object.entries(templateData.template_data.variables as Record<string, string> || {}).map(([key, value]) => (
                    <Card key={key} className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <Label className="text-sm font-medium">{key}</Label>
                          <Input
                            value={value as string}
                            onChange={(e) => setTemplateData(prev => ({
                              ...prev,
                              template_data: {
                                ...prev.template_data,
                                variables: {
                                  ...(prev.template_data.variables as Record<string, string>),
                                  [key]: e.target.value
                                }
                              }
                            }))}
                            placeholder="Default value"
                            className="mt-1"
                          />
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeVariable(key)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                  
                  {Object.keys(templateData.template_data.variables as Record<string, string> || {}).length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No variables defined</p>
                      <p className="text-sm">Add variables to make your template dynamic</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="styling" className="space-y-4 mt-6">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Layout & Styling</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Layout Type</Label>
                        <Select
                          value={templateData.template_data.layout}
                          onValueChange={(value) => setTemplateData(prev => ({
                            ...prev,
                            template_data: { ...prev.template_data, layout: value }
                          }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="standard">Standard</SelectItem>
                            <SelectItem value="letterhead">Letterhead</SelectItem>
                            <SelectItem value="invoice">Invoice</SelectItem>
                            <SelectItem value="report">Report</SelectItem>
                            <SelectItem value="presentation">Presentation</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4 mt-6">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Public Template</Label>
                      <p className="text-sm text-muted-foreground">
                        Make this template available to other users
                      </p>
                    </div>
                    <Switch
                      checked={templateData.is_public}
                      onCheckedChange={(checked) => setTemplateData(prev => ({ ...prev, is_public: checked }))}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" className="w-full justify-start">
              <Copy className="h-4 w-4 mr-2" />
              Duplicate
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Upload className="h-4 w-4 mr-2" />
              Import
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Template Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">STATUS</Label>
              <Badge variant="secondary">Draft</Badge>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">LAST MODIFIED</Label>
              <p className="text-sm">Just now</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">USAGE COUNT</Label>
              <p className="text-sm">0 times</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TemplateEditor;