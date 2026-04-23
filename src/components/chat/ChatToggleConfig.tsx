
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, Bot, Settings } from 'lucide-react';

interface ChatToggleConfigProps {
  currentMode: 'zoho' | 'ai' | 'both';
  onModeChange: (mode: 'zoho' | 'ai' | 'both') => void;
}

export const ChatToggleConfig: React.FC<ChatToggleConfigProps> = ({
  currentMode,
  onModeChange
}) => {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Chat System Configuration
        </CardTitle>
        <CardDescription>
          Choose which chat system to use for your website visitors
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
            currentMode === 'zoho' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
          }`} onClick={() => onModeChange('zoho')}>
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold">Zoho SalesIQ Only</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Professional chat support with human agents and analytics
            </p>
            <Badge variant={currentMode === 'zoho' ? 'default' : 'secondary'}>
              {currentMode === 'zoho' ? 'Active' : 'Available'}
            </Badge>
          </div>

          <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
            currentMode === 'ai' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
          }`} onClick={() => onModeChange('ai')}>
            <div className="flex items-center gap-2 mb-2">
              <Bot className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold">AI Chat Only</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Custom AI-powered chat with your business knowledge
            </p>
            <Badge variant={currentMode === 'ai' ? 'default' : 'secondary'}>
              {currentMode === 'ai' ? 'Active' : 'In Development'}
            </Badge>
          </div>

          <div className={`p-4 rounded-lg border-2 cursor-pointer transition-all opacity-50 ${
            currentMode === 'both' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <div className="flex">
                <MessageSquare className="h-4 w-4 text-blue-600" />
                <Bot className="h-4 w-4 text-green-600 -ml-1" />
              </div>
              <h3 className="font-semibold">Both Systems</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Hybrid approach (AI + Human support)
            </p>
            <Badge variant="outline">
              Future Feature
            </Badge>
          </div>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
          <h4 className="font-semibold text-yellow-800 mb-2">Current Status</h4>
          <p className="text-sm text-yellow-700">
            Currently using <strong>Zoho SalesIQ only</strong> for better user experience. 
            Your AI chat development is preserved and can be re-enabled anytime.
          </p>
        </div>

        <div className="flex gap-2 pt-4">
          <Button variant="outline" size="sm">
            View Zoho Analytics
          </Button>
          <Button variant="outline" size="sm" disabled>
            Resume AI Development
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ChatToggleConfig;
