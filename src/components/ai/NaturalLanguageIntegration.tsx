import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Brain,
  MessageSquare,
  Code,
  Zap,
  Play,
  Download,
  Copy,
  CheckCircle,
  AlertTriangle,
  Clock,
  Target,
  Lightbulb,
  ArrowRight,
  Bot,
  Terminal,
  FileText,
  Settings,
  Sparkles,
  Wand2,
  GitBranch,
  Database,
  Cloud,
  Link,
  Cpu
} from 'lucide-react';
import AIService, { AIIntegrationSuggestion } from '@/lib/ai/AIService';
import { APIIntegrationRequest } from '@/types/ai';
import { useLanguage } from '@/lib/i18n';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface NaturalLanguageIntegrationProps {
  userId: string;
  existingAPIs: string[];
  businessContext: {
    industry: string;
    size: 'small' | 'medium' | 'large' | 'enterprise';
    techStack: string[];
  };
  className?: string;
}

export function NaturalLanguageIntegration({ 
  userId, 
  existingAPIs, 
  businessContext, 
  className = '' 
}: NaturalLanguageIntegrationProps) {
  const { t } = useLanguage();
  
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<AIIntegrationSuggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState<AIIntegrationSuggestion | null>(null);
  const [generatedCode, setGeneratedCode] = useState<any>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<'javascript' | 'python' | 'php' | 'java' | 'csharp'>('javascript');
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);

  const examplePrompts = [
    "Automatically sync new customers from our CRM to our email marketing platform",
    "When a payment is received, update the customer's subscription status and send a welcome email",
    "Create a workflow that backs up workspace booking data to our analytics database every night",
    "Send Slack notifications when compliance deadlines are approaching",
    "Integrate our workspace management system with Google Calendar for automatic meeting room bookings"
  ];

  const handleAnalyzeRequest = async () => {
    if (!description.trim()) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      // Simulate AI processing with progress updates
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 20;
        });
      }, 300);

      const integrationSuggestions = await AIService.suggestAPIIntegrations(description, {
        existingAPIs,
        businessType: businessContext.industry,
        goals: [description]
      });

      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setSuggestions(integrationSuggestions);
      
      if (integrationSuggestions.length > 0) {
        setCurrentStep(2);
      }
    } catch (error) {
      console.error('Failed to analyze integration request:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateCode = async (suggestion: AIIntegrationSuggestion) => {
    try {
      const code = await AIService.generateIntegrationCode(suggestion, {
        language: selectedLanguage,
        includeErrorHandling: true,
        includeTests: true
      });
      setGeneratedCode(code);
      setCurrentStep(3);
    } catch (error) {
      console.error('Failed to generate integration code:', error);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'complex': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'simple': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'medium': return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'complex': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default: return <Target className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-primary" />
            Natural Language API Integration
          </h1>
          <p className="text-muted-foreground mt-1">
            Describe your integration needs in plain English - AI will build it for you
          </p>
        </div>

        <Badge className="bg-primary text-white flex items-center gap-1">
          <Bot className="w-3 h-3" />
          AI Powered
        </Badge>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center gap-4 mb-8">
        {[
          { step: 1, label: 'Describe', icon: MessageSquare },
          { step: 2, label: 'Select', icon: Target },
          { step: 3, label: 'Generate', icon: Code }
        ].map(({ step, label, icon: Icon }) => (
          <div key={step} className="flex items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              currentStep >= step ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
            }`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className={`text-sm font-medium ${
              currentStep >= step ? 'text-primary' : 'text-muted-foreground'
            }`}>
              {label}
            </span>
            {step < 3 && (
              <ArrowRight className={`w-4 h-4 ml-2 ${
                currentStep > step ? 'text-primary' : 'text-muted-foreground'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Description Input */}
      {currentStep === 1 && (
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-6 h-6" />
              Describe Your Integration Need
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Example Prompts */}
            <div>
              <h4 className="font-medium mb-3">Try these examples:</h4>
              <div className="grid grid-cols-1 gap-2">
                {examplePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => setDescription(prompt)}
                    className="text-left p-3 bg-muted/30 hover:bg-muted/60 rounded-lg transition-colors text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-yellow-500" />
                      <span>{prompt}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="space-y-4">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what you want to integrate in plain English... For example: 'When a new customer signs up, add them to our CRM and send them a welcome email via our email service'"
                rows={4}
                className="text-base"
              />
              
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {description.length}/500 characters
                </div>
                <Button 
                  onClick={handleAnalyzeRequest}
                  disabled={!description.trim() || isAnalyzing}
                  className="flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      Analyze with AI
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Analysis Progress */}
            {isAnalyzing && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Brain className="w-5 h-5 text-blue-600 animate-pulse" />
                    <h4 className="font-medium text-blue-800">AI Analysis in Progress</h4>
                  </div>
                  <Progress value={analysisProgress} className="mb-2" />
                  <div className="text-sm text-blue-600">
                    {analysisProgress < 30 && "Understanding your requirements..."}
                    {analysisProgress >= 30 && analysisProgress < 60 && "Identifying matching APIs..."}
                    {analysisProgress >= 60 && analysisProgress < 90 && "Creating integration suggestions..."}
                    {analysisProgress >= 90 && "Finalizing recommendations..."}
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Suggestions Selection */}
      {currentStep === 2 && suggestions.length > 0 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-6 h-6" />
                AI Integration Suggestions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Based on your description, here are the integration options our AI recommends:
              </p>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {suggestions.map((suggestion) => (
                  <Card 
                    key={suggestion.id} 
                    className={`cursor-pointer transition-all ${
                      selectedSuggestion?.id === suggestion.id 
                        ? 'border-2 border-primary bg-primary/5' 
                        : 'border hover:shadow-md'
                    }`}
                    onClick={() => setSelectedSuggestion(suggestion)}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold">{suggestion.useCase}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {suggestion.sourceAPI}
                              </Badge>
                              <ArrowRight className="w-3 h-3" />
                              <Badge variant="outline" className="text-xs">
                                {suggestion.targetAPI}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {getComplexityIcon(suggestion.complexity)}
                            <Badge className={getComplexityColor(suggestion.complexity)}>
                              {suggestion.complexity}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Dev Time:</span>
                            <span className="font-medium">{suggestion.estimatedDevelopmentTime}h</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Value Score:</span>
                            <div className="flex items-center gap-1">
                              <div className="w-12 bg-gray-200 rounded-full h-1">
                                <div 
                                  className="bg-green-500 h-1 rounded-full"
                                  style={{ width: `${suggestion.businessValue}%` }}
                                ></div>
                              </div>
                              <span className="text-xs">{suggestion.businessValue}/100</span>
                            </div>
                          </div>
                        </div>

                        {selectedSuggestion?.id === suggestion.id && (
                          <div className="mt-4 pt-3 border-t space-y-3">
                            <div>
                              <h5 className="font-medium mb-2">Data Mapping Preview</h5>
                              <div className="bg-muted/30 p-2 rounded text-xs">
                                <code>
                                  {JSON.stringify(suggestion.suggestedMapping, null, 2).slice(0, 100)}...
                                </code>
                              </div>
                            </div>

                            <div>
                              <h5 className="font-medium mb-2">Transformations</h5>
                              <div className="flex flex-wrap gap-1">
                                {suggestion.transformations.map((transform, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {transform}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            <Button 
                              onClick={() => handleGenerateCode(suggestion)}
                              className="w-full"
                            >
                              <Code className="w-4 h-4 mr-2" />
                              Generate Integration Code
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Generated Code */}
      {currentStep === 3 && generatedCode && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code className="w-6 h-6" />
                  Generated Integration Code
                </div>
                <Select value={selectedLanguage} onValueChange={(value: any) => setSelectedLanguage(value)}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="php">PHP</SelectItem>
                    <SelectItem value="java">Java</SelectItem>
                    <SelectItem value="csharp">C#</SelectItem>
                  </SelectContent>
                </Select>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="code" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="code">Implementation</TabsTrigger>
                  <TabsTrigger value="tests">Tests</TabsTrigger>
                  <TabsTrigger value="docs">Documentation</TabsTrigger>
                </TabsList>

                <TabsContent value="code">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Integration Code</h4>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => copyToClipboard(generatedCode.code)}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Code
                      </Button>
                    </div>
                    <div className="border rounded-lg overflow-hidden">
                      <SyntaxHighlighter
                        language={selectedLanguage}
                        style={oneDark}
                        customStyle={{
                          margin: 0,
                          padding: '1rem',
                          fontSize: '0.875rem'
                        }}
                      >
                        {generatedCode.code || '// Generated code will appear here'}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="tests">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Test Suite</h4>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => copyToClipboard(generatedCode.tests || '')}
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy Tests
                      </Button>
                    </div>
                    <div className="border rounded-lg overflow-hidden">
                      <SyntaxHighlighter
                        language={selectedLanguage}
                        style={oneDark}
                        customStyle={{
                          margin: 0,
                          padding: '1rem',
                          fontSize: '0.875rem'
                        }}
                      >
                        {generatedCode.tests || '// Test code will appear here'}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="docs">
                  <ScrollArea className="h-64">
                    <div className="prose prose-sm max-w-none">
                      <div className="whitespace-pre-wrap">
                        {generatedCode.documentation || 'Documentation will appear here'}
                      </div>
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>

              <div className="mt-6 space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Dependencies</h4>
                  <div className="flex flex-wrap gap-2">
                    {generatedCode.dependencies?.map((dep: string, index: number) => (
                      <Badge key={index} variant="outline">
                        {dep}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    Download Files
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Play className="w-4 h-4 mr-2" />
                    Test Integration
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <GitBranch className="w-4 h-4 mr-2" />
                    Deploy to Platform
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Integration Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Integration Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="font-semibold text-green-800">Ready to Deploy</p>
                  <p className="text-sm text-green-600">Code generated successfully</p>
                </div>
                
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Clock className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="font-semibold text-blue-800">2-4 Hours</p>
                  <p className="text-sm text-blue-600">Estimated implementation time</p>
                </div>
                
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="font-semibold text-purple-800">AI Optimized</p>
                  <p className="text-sm text-purple-600">Error handling included</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button 
          variant="outline"
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
        >
          Previous Step
        </Button>
        
        <div className="text-sm text-muted-foreground flex items-center gap-2">
          <Terminal className="w-4 h-4" />
          Step {currentStep} of 3
        </div>

        {currentStep < 3 && suggestions.length === 0 && (
          <Button 
            variant="outline"
            onClick={() => setCurrentStep(Math.min(3, currentStep + 1))}
            disabled={currentStep === 1 && !suggestions.length}
          >
            Skip to Code
          </Button>
        )}
      </div>
    </div>
  );
}

export default NaturalLanguageIntegration;