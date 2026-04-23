import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Brain, 
  Scan, 
  Shield, 
  Zap, 
  FileText, 
  Eye, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Target,
  Upload,
  Download,
  Settings,
  Sparkles,
  BarChart3,
  TrendingUp,
  Activity,
  Trash2,
  AlertCircle,
  Info,
  PieChart,
  LineChart
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { useAIDocumentProcessor } from '@/hooks/useAIDocumentProcessor';
import { useAIAnalytics } from '@/hooks/useAIAnalytics';
import AISettings from './AISettings';
import ExportResults from './ExportResults';

const AIDocumentProcessor: React.FC = () => {
  const { 
    processDocument, 
    isProcessing, 
    currentProgress, 
    results, 
    clearResults, 
    removeResult 
  } = useAIDocumentProcessor();
  
  const {
    runAIAnalysis,
    runComprehensiveAnalysis,
    loading: analyticsLoading,
    error: analyticsError
  } = useAIAnalytics();

  // Mock data for analytics display
  const metrics = {
    processedDocuments: 142,
    accuracy: 94.5,
    processingTime: 2.3,
    totalProcessed: 1250,
    successRate: 94.5,
    averageConfidence: 87.3,
    averageProcessingTime: 2.3
  };

  const accuracyMetrics = {
    overall: 94.5,
    fieldExtraction: 96.2,
    classification: 93.8,
    fieldDetection: 96.2,
    contentAnalysis: 91.5,
    securityScanning: 98.1
  };

  const documentTypes = [
    { type: 'PDF', count: 450, percentage: 36 },
    { type: 'DOC', count: 320, percentage: 25.6 },
    { type: 'DOCX', count: 280, percentage: 22.4 },
    { type: 'TXT', count: 200, percentage: 16 }
  ];
  
  const fieldStats = {
    extracted: 1250,
    verified: 1180,
    accuracy: 94.4
  };

  const exportAnalytics = (format: string) => {
    console.log('Exporting analytics in format:', format);
  };

  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const result = await processDocument(file);
    if (result) {
      setSelectedDocument(result);
    }
  }, [processDocument]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'processing': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'error': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            AI Document Processor
          </h2>
          <p className="text-muted-foreground">Intelligent document analysis and field detection</p>
        </div>
        <div className="flex gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                AI Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>AI Configuration</DialogTitle>
              </DialogHeader>
              <AISettings />
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Results
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Export Analysis Results</DialogTitle>
              </DialogHeader>
              <ExportResults />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="processor" className="space-y-6">
        <TabsList>
          <TabsTrigger value="processor">Document Processor</TabsTrigger>
          <TabsTrigger value="results">Processing Results ({results.length})</TabsTrigger>
          <TabsTrigger value="analytics">AI Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="processor" className="space-y-6">
          {/* Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI-Powered Document Upload
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                  ${isDragActive ? 'border-primary bg-primary/10' : 'border-muted-foreground/25 hover:border-muted-foreground/50'}
                  ${isProcessing ? 'pointer-events-none opacity-50' : ''}
                `}
              >
                <input {...getInputProps()} />
                
                {isProcessing ? (
                  <div className="space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="text-lg font-medium">AI is analyzing your document...</p>
                    <p className="text-sm text-muted-foreground">Progress: {currentProgress}%</p>
                    <Progress value={currentProgress} className="max-w-xs mx-auto" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Brain className="h-16 w-16 mx-auto text-primary" />
                    <div>
                      <p className="text-lg font-medium">
                        {isDragActive ? 'Drop your document here' : 'Upload document for AI analysis'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        AI will automatically detect signature fields, analyze content, and optimize for signing
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        Supports PDF, DOC, DOCX • Max 20MB
                      </p>
                    </div>
                    {!isDragActive && (
                      <Button variant="outline">
                        <Upload className="h-4 w-4 mr-2" />
                        Choose File
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* AI Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="text-center">
              <CardContent className="p-6">
                <Scan className="h-8 w-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-medium mb-2">Smart Field Detection</h3>
                <p className="text-sm text-muted-foreground">
                  Automatically identifies signature, date, and text fields with 94.7% accuracy
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <Shield className="h-8 w-8 mx-auto mb-3 text-green-600" />
                <h3 className="font-medium mb-2">Security Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  Scans for encryption, password protection, and potential security risks
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <Eye className="h-8 w-8 mx-auto mb-3 text-purple-600" />
                <h3 className="font-medium mb-2">Content Understanding</h3>
                <p className="text-sm text-muted-foreground">
                  Analyzes document type, clauses, and provides intelligent insights
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardContent className="p-6">
                <Zap className="h-8 w-8 mx-auto mb-3 text-yellow-600" />
                <h3 className="font-medium mb-2">Instant Optimization</h3>
                <p className="text-sm text-muted-foreground">
                  Suggests field placements and workflow improvements automatically
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Processing Results</h3>
              <p className="text-sm text-muted-foreground">
                {results.length} document{results.length !== 1 ? 's' : ''} processed
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={clearResults}>
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          </div>

          <div className="space-y-4">
            {results.map((result) => (
              <Card key={result.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <FileText className="h-8 w-8 text-primary" />
                        {result.status === 'completed' && (
                          <CheckCircle className="h-4 w-4 text-green-600 absolute -top-1 -right-1 bg-white rounded-full" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium">{result.fileName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {result.insights.documentType} • Processed {new Date(result.processedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(result.status)}>
                        {result.status}
                      </Badge>
                      {result.status === 'completed' && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedDocument(result)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Analysis
                        </Button>
                      )}
                    </div>
                  </div>

                  {result.status === 'completed' && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <p className="text-lg font-bold text-blue-600">{result.confidence}%</p>
                        <p className="text-xs text-muted-foreground">Confidence</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-lg font-bold text-green-600">{result.fields.length}</p>
                        <p className="text-xs text-muted-foreground">Fields Found</p>
                      </div>
                      <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <p className="text-lg font-bold text-purple-600 capitalize">{result.security.riskLevel}</p>
                        <p className="text-xs text-muted-foreground">Risk Level</p>
                      </div>
                      <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                        <p className="text-lg font-bold text-orange-600">{result.optimizations.length}</p>
                        <p className="text-xs text-muted-foreground">Optimizations</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {results.length === 0 && (
              <Card className="border-dashed">
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No Documents Processed Yet</h3>
                  <p className="text-muted-foreground">
                    Upload a document in the processor tab to see results here.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">AI Analytics Dashboard</h3>
              <p className="text-sm text-muted-foreground">Performance insights and metrics</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => exportAnalytics('json')}>
              <Download className="h-4 w-4 mr-2" />
              Export Analytics
            </Button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{metrics.totalProcessed.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Processed</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">{metrics.successRate}%</p>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Target className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-2xl font-bold">{metrics.averageConfidence}%</p>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Clock className="h-8 w-8 text-orange-600" />
                  <div>
                    <p className="text-2xl font-bold">{metrics.averageProcessingTime}s</p>
                    <p className="text-sm text-muted-foreground">Avg Speed</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts and Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Accuracy Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Field Detection</span>
                    <span className="text-sm font-medium">{accuracyMetrics.fieldDetection}%</span>
                  </div>
                  <Progress value={accuracyMetrics.fieldDetection} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Content Analysis</span>
                    <span className="text-sm font-medium">{accuracyMetrics.contentAnalysis}%</span>
                  </div>
                  <Progress value={accuracyMetrics.contentAnalysis} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Security Scanning</span>
                    <span className="text-sm font-medium">{accuracyMetrics.securityScanning}%</span>
                  </div>
                  <Progress value={accuracyMetrics.securityScanning} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Document Types</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {documentTypes.slice(0, 5).map((type, index) => (
                    <div key={type.type} className="flex items-center justify-between">
                      <span className="text-sm">{type.type}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{type.count}</span>
                        <span className="text-xs text-muted-foreground">({type.percentage}%)</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Document Analysis Modal */}
      {selectedDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{selectedDocument.fileName}</h2>
                <Button variant="ghost" onClick={() => setSelectedDocument(null)}>
                  ✕
                </Button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium mb-2">Document Analysis</h3>
                  <p className="text-sm text-muted-foreground">Type: {selectedDocument.insights.documentType}</p>
                  <p className="text-sm text-muted-foreground">Confidence: {selectedDocument.confidence}%</p>
                  <p className="text-sm text-muted-foreground">Fields: {selectedDocument.fields.length}</p>
                </div>
                <div>
                  <h3 className="font-medium mb-2">Security Status</h3>
                  <p className="text-sm text-muted-foreground">Risk Level: {selectedDocument.security.riskLevel}</p>
                  <p className="text-sm text-muted-foreground">Encrypted: {selectedDocument.security.encryption ? 'Yes' : 'No'}</p>
                </div>
              </div>
              <div>
                <h3 className="font-medium mb-2">Recommendations</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {selectedDocument.optimizations.map((opt: string, index: number) => (
                    <li key={index}>• {opt}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIDocumentProcessor;