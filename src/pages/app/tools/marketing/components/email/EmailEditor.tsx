import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Eye, Code, Send, Save } from "lucide-react";

interface EmailEditorProps {
  subject: string;
  content: string;
  onSubjectChange: (subject: string) => void;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onSend: () => void;
  isLoading?: boolean;
}

const EmailEditor: React.FC<EmailEditorProps> = ({
  subject,
  content,
  onSubjectChange,
  onContentChange,
  onSave,
  onSend,
  isLoading = false
}) => {
  const [activeTab, setActiveTab] = useState('editor');

  const renderPreview = () => {
    return (
      <div className="border rounded-lg p-6 bg-white max-w-2xl mx-auto">
        <div className="mb-4 pb-4 border-b">
          <h2 className="text-xl font-semibold text-gray-900">{subject || 'Email Subject'}</h2>
          <p className="text-sm text-gray-500">From: Your Company &lt;noreply@company.com&gt;</p>
        </div>
        <div 
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: content || 'Your email content will appear here...' }}
        />
        <div className="mt-8 pt-4 border-t text-xs text-gray-400">
          <p>You're receiving this email because you subscribed to our newsletter.</p>
          <p className="mt-1">
            <a href="#" className="text-blue-500 underline">Unsubscribe</a> | 
            <a href="#" className="text-blue-500 underline ml-2">Update preferences</a>
          </p>
        </div>
      </div>
    );
  };

  const insertTemplate = (template: string) => {
    const templates = {
      header: '<h1 style="color: #333; font-size: 24px; margin-bottom: 16px;">Welcome to Our Newsletter</h1>',
      paragraph: '<p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 16px;">Your content goes here...</p>',
      button: '<div style="text-align: center; margin: 24px 0;"><a href="#" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">Call to Action</a></div>',
      image: '<div style="text-align: center; margin: 24px 0;"><img src="https://via.placeholder.com/600x200" alt="Newsletter Image" style="max-width: 100%; height: auto; border-radius: 4px;" /></div>',
      divider: '<hr style="border: none; height: 1px; background-color: #eee; margin: 24px 0;" />'
    };

    onContentChange(content + templates[template as keyof typeof templates]);
  };

  return (
    <div className="space-y-6">
      {/* Email Subject */}
      <Card>
        <CardHeader>
          <CardTitle>Email Subject</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            placeholder="Enter your email subject line..."
            value={subject}
            onChange={(e) => onSubjectChange(e.target.value)}
            className="text-lg"
          />
        </CardContent>
      </Card>

      {/* Email Content Editor */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Email Content</CardTitle>
            <div className="flex gap-2">
              <Button onClick={onSave} variant="outline" size="sm" disabled={isLoading}>
                <Save className="h-4 w-4 mr-2" />
                Save Draft
              </Button>
              <Button onClick={onSend} size="sm" disabled={isLoading}>
                <Send className="h-4 w-4 mr-2" />
                Send Campaign
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="editor">
                <Code className="h-4 w-4 mr-2" />
                Editor
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </TabsTrigger>
            </TabsList>

            <TabsContent value="editor" className="space-y-4">
              {/* Template Buttons */}
              <div className="flex flex-wrap gap-2 p-3 bg-muted rounded-lg">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => insertTemplate('header')}
                >
                  Add Header
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => insertTemplate('paragraph')}
                >
                  Add Paragraph
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => insertTemplate('button')}
                >
                  Add Button
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => insertTemplate('image')}
                >
                  Add Image
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => insertTemplate('divider')}
                >
                  Add Divider
                </Button>
              </div>

              {/* HTML Editor */}
              <Textarea
                placeholder="Enter your email content (HTML supported)..."
                value={content}
                onChange={(e) => onContentChange(e.target.value)}
                className="min-h-96 font-mono text-sm"
              />
            </TabsContent>

            <TabsContent value="preview">
              <div className="min-h-96 bg-gray-50 p-6 rounded-lg overflow-auto">
                {renderPreview()}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailEditor;