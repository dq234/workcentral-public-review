
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Zap, Brain, Users } from 'lucide-react';

const HybridChatSetup: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card className="border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5" />
            Hybrid AI Chat System Active
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-700 text-sm">
            Your intelligent chat routing system is configured and ready to provide optimal responses while managing costs effectively.
          </p>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Zap className="h-4 w-4 text-blue-600" />
              Gemini Pro
              <Badge variant="secondary" className="bg-green-100 text-green-700">Primary</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 text-xs">
              <p><strong>Use case:</strong> General queries, quick responses</p>
              <p><strong>Cost:</strong> ~$0.001 per request</p>
              <p><strong>Speed:</strong> Very fast</p>
              <p><strong>Best for:</strong> FAQ, simple tasks, cost efficiency</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Brain className="h-4 w-4 text-purple-600" />
              OpenAI GPT
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">Premium</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 text-xs">
              <p><strong>Use case:</strong> Complex analysis, strategy</p>
              <p><strong>Cost:</strong> ~$0.01 per request</p>
              <p><strong>Speed:</strong> Fast</p>
              <p><strong>Best for:</strong> Detailed advice, planning</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-orange-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Users className="h-4 w-4 text-orange-600" />
              Zoho SalesIQ
              <Badge variant="secondary" className="bg-blue-100 text-blue-700">Backup</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 text-xs">
              <p><strong>Use case:</strong> Human handoff</p>
              <p><strong>Cost:</strong> Included in plan</p>
              <p><strong>Speed:</strong> Real-time</p>
              <p><strong>Best for:</strong> Complex issues, sales</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Alert>
        <Zap className="h-4 w-4" />
        <AlertDescription>
          <strong>Smart Routing Active:</strong> The system automatically routes simple questions to Gemini Pro for cost efficiency, 
          complex queries to OpenAI for quality, and provides seamless fallback to human agents when needed.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Current Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Routing Rules:</h4>
              <ul className="space-y-1 text-xs text-gray-600">
                <li>• Simple queries → Gemini Pro (cost-effective)</li>
                <li>• Complex/urgent → OpenAI GPT (high-quality)</li>
                <li>• AI failures → Human handoff</li>
                <li>• User request → Direct human connection</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Fallback Chain:</h4>
              <ul className="space-y-1 text-xs text-gray-600">
                <li>1. Primary AI (Gemini/OpenAI)</li>
                <li>2. Backup AI provider</li>
                <li>3. Zoho human agent</li>
                <li>4. Contact form fallback</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default HybridChatSetup;
