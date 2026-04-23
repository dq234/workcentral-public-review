import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  MessageSquare, 
  Plus, 
  Edit, 
  Trash2, 
  Copy,
  Clock,
  Users,
  Calendar,
  FileText,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface ResponseTemplate {
  id: string;
  name: string;
  content: string;
  category: string;
  usage_count: number;
  created_at: string;
  tags: string[];
}

const AIResponseTemplates: React.FC = () => {
  const [templates, setTemplates] = useState<ResponseTemplate[]>([
    {
      id: '1',
      name: 'Meeting Reminder',
      content: 'Hi {name}, this is a friendly reminder about our meeting scheduled for {time} today. Looking forward to speaking with you!',
      category: 'meetings',
      usage_count: 45,
      created_at: '2024-01-15',
      tags: ['reminder', 'meeting', 'professional']
    },
    {
      id: '2',
      name: 'Out of Office',
      content: 'Thank you for your message. I\'m currently out of the office and will respond within 24 hours. For urgent matters, please contact {backup_contact}.',
      category: 'auto-reply',
      usage_count: 28,
      created_at: '2024-01-10',
      tags: ['out-of-office', 'auto-reply']
    },
    {
      id: '3',
      name: 'Quick Thank You',
      content: 'Thank you for your message! I\'ll review this and get back to you shortly.',
      category: 'acknowledgment',
      usage_count: 67,
      created_at: '2024-01-08',
      tags: ['thank-you', 'quick-reply']
    },
    {
      id: '4',
      name: 'Schedule Request',
      content: 'I\'d love to schedule a meeting with you. Are you available {suggested_times}? Please let me know what works best for your schedule.',
      category: 'scheduling',
      usage_count: 32,
      created_at: '2024-01-05',
      tags: ['scheduling', 'meeting-request']
    }
  ]);
  
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    content: '',
    category: 'general',
    tags: ''
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', 'meetings', 'auto-reply', 'acknowledgment', 'scheduling', 'general'];

  const filteredTemplates = templates.filter(template => 
    selectedCategory === 'all' || template.category === selectedCategory
  );

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'meetings': return Calendar;
      case 'auto-reply': return Zap;
      case 'acknowledgment': return MessageSquare;
      case 'scheduling': return Clock;
      default: return FileText;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'meetings': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'auto-reply': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'acknowledgment': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'scheduling': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const addTemplate = () => {
    if (!newTemplate.name.trim() || !newTemplate.content.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    const template: ResponseTemplate = {
      id: Date.now().toString(),
      name: newTemplate.name,
      content: newTemplate.content,
      category: newTemplate.category,
      usage_count: 0,
      created_at: new Date().toISOString().split('T')[0],
      tags: newTemplate.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    };

    setTemplates(prev => [template, ...prev]);
    setNewTemplate({ name: '', content: '', category: 'general', tags: '' });
    
    toast.success("Template created", {
      description: "Your response template has been saved"
    });
  };

  const copyTemplate = (template: ResponseTemplate) => {
    navigator.clipboard.writeText(template.content);
    
    // Update usage count
    setTemplates(prev => prev.map(t => 
      t.id === template.id 
        ? { ...t, usage_count: t.usage_count + 1 }
        : t
    ));
    
    toast.success("Template copied", {
      description: "Content copied to clipboard"
    });
  };

  const deleteTemplate = (id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
    toast.success("Template deleted");
  };

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(category => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="text-xs"
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </Button>
        ))}
      </div>

      {/* Add New Template */}
      <Card className="premium-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create New Template
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Template Name</label>
                <Input
                  placeholder="e.g., Meeting Reminder"
                  value={newTemplate.name}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, name: e.target.value }))}
                  className="premium-input mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  value={newTemplate.category}
                  onChange={(e) => setNewTemplate(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full mt-1 px-3 py-2 border border-border rounded-md bg-background"
                >
                  <option value="general">General</option>
                  <option value="meetings">Meetings</option>
                  <option value="auto-reply">Auto Reply</option>
                  <option value="acknowledgment">Acknowledgment</option>
                  <option value="scheduling">Scheduling</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-medium">Template Content</label>
              <Textarea
                placeholder="Your template content... Use {variable_name} for dynamic content"
                value={newTemplate.content}
                onChange={(e) => setNewTemplate(prev => ({ ...prev, content: e.target.value }))}
                className="premium-input mt-1 min-h-[100px]"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">Tags (comma separated)</label>
              <Input
                placeholder="e.g., urgent, reminder, follow-up"
                value={newTemplate.tags}
                onChange={(e) => setNewTemplate(prev => ({ ...prev, tags: e.target.value }))}
                className="premium-input mt-1"
              />
            </div>
            
            <Button onClick={addTemplate} className="premium-button">
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Templates List */}
      <div className="space-y-4">
        {filteredTemplates.length === 0 ? (
          <Card className="premium-card">
            <CardContent className="text-center py-8">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-muted-foreground">No templates found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Create your first template to get started
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredTemplates.map(template => {
            const CategoryIcon = getCategoryIcon(template.category);
            return (
              <Card key={template.id} className="premium-card hover-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <CategoryIcon className="h-5 w-5 text-muted-foreground mt-1" />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{template.name}</h3>
                          <Badge className={getCategoryColor(template.category)}>
                            {template.category}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {template.content}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {template.usage_count} uses
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {template.created_at}
                          </div>
                        </div>
                        
                        {template.tags.length > 0 && (
                          <div className="flex gap-1 mt-2">
                            {template.tags.map(tag => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                #{tag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyTemplate(template)}
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingId(template.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteTemplate(template.id)}
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AIResponseTemplates;