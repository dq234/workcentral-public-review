
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, Shield, TrendingUp, Eye, Zap, Globe } from 'lucide-react';
import { threatIntelligenceEngine } from '@/utils/security/threatIntelligenceEngine';

interface ThreatIndicator {
  id: string;
  type: 'ip' | 'domain' | 'hash' | 'url';
  value: string;
  threat_level: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  source: string;
  description: string;
  first_seen: string;
  last_seen: string;
  tags: string[];
}

interface ThreatPattern {
  id: string;
  name: string;
  pattern_type: string;
  indicators: string[];
  confidence_score: number;
  threat_level: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  created_at: string;
  updated_at: string;
}

interface ThreatAnalysis {
  threat_score: number;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  indicators_matched: number;
  patterns_detected: string[];
  recommendations: string[];
  timeline: Array<{
    timestamp: string;
    event: string;
    severity: string;
  }>;
}

const ThreatIntelligenceEngine: React.FC = () => {
  const [indicators, setIndicators] = useState<ThreatIndicator[]>([]);
  const [patterns, setPatterns] = useState<ThreatPattern[]>([]);
  const [analysis, setAnalysis] = useState<ThreatAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadThreatIntelligence();
  }, []);

  const loadThreatIntelligence = async () => {
    try {
      const [indicatorsData, patternsData, analysisData] = await Promise.all([
        threatIntelligenceEngine.getThreatIndicators(),
        threatIntelligenceEngine.getThreatPatterns(),
        threatIntelligenceEngine.performThreatAnalysis()
      ]);
      
      setIndicators(indicatorsData);
      setPatterns(patternsData);
      setAnalysis(analysisData);
    } catch (error) {
      console.error('Failed to load threat intelligence:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateThreatFeeds = async () => {
    try {
      await threatIntelligenceEngine.updateThreatFeeds();
      await loadThreatIntelligence();
    } catch (error) {
      console.error('Failed to update threat feeds:', error);
    }
  };

  const runThreatHunt = async () => {
    try {
      await threatIntelligenceEngine.runThreatHunt();
      await loadThreatIntelligence();
    } catch (error) {
      console.error('Failed to run threat hunt:', error);
    }
  };

  const getThreatLevelColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  const getThreatLevelVariant = (level: string) => {
    switch (level) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Threat Intelligence Engine</h2>
          <p className="text-muted-foreground">
            Advanced threat detection and intelligence analysis
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={updateThreatFeeds}>
            <Globe className="h-4 w-4 mr-2" />
            Update Feeds
          </Button>
          <Button onClick={runThreatHunt}>
            <Eye className="h-4 w-4 mr-2" />
            Threat Hunt
          </Button>
        </div>
      </div>

      {/* Threat Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Threat Score</p>
                <p className={`text-2xl font-bold ${getThreatLevelColor(analysis?.risk_level || 'low')}`}>
                  {analysis?.threat_score || 0}
                </p>
              </div>
              <Shield className={`h-8 w-8 ${getThreatLevelColor(analysis?.risk_level || 'low')}`} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Indicators</p>
                <p className="text-2xl font-bold">{indicators.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Patterns Detected</p>
                <p className="text-2xl font-bold">{patterns.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">High Confidence</p>
                <p className="text-2xl font-bold text-red-600">
                  {indicators.filter(i => i.confidence > 80).length}
                </p>
              </div>
              <Zap className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Threat Analysis Summary */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Current Threat Analysis
              <Badge variant={getThreatLevelVariant(analysis.risk_level)}>
                {analysis.risk_level} Risk
              </Badge>
            </CardTitle>
            <CardDescription>
              Real-time threat assessment based on intelligence feeds
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Threat Score</span>
                  <span className="text-sm text-muted-foreground">{analysis.threat_score}/100</span>
                </div>
                <Progress value={analysis.threat_score} className="h-2" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">{analysis.indicators_matched}</p>
                  <p className="text-sm text-muted-foreground">Indicators Matched</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-red-600">{analysis.patterns_detected.length}</p>
                  <p className="text-sm text-muted-foreground">Patterns Detected</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{analysis.recommendations.length}</p>
                  <p className="text-sm text-muted-foreground">Recommendations</p>
                </div>
              </div>

              {analysis.recommendations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Recommendations</h4>
                  {analysis.recommendations.map((rec, idx) => (
                    <div key={idx} className="p-2 bg-muted rounded">
                      <p className="text-sm">{rec}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="indicators" className="space-y-4">
        <TabsList>
          <TabsTrigger value="indicators">Threat Indicators</TabsTrigger>
          <TabsTrigger value="patterns">Attack Patterns</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="indicators" className="space-y-4">
          <div className="grid gap-4">
            {indicators.map((indicator) => (
              <Card key={indicator.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {indicator.value}
                        <Badge variant={getThreatLevelVariant(indicator.threat_level)}>
                          {indicator.threat_level}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        {indicator.type.toUpperCase()} • {indicator.source}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Confidence</p>
                      <p className="text-2xl font-bold">{indicator.confidence}%</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm">{indicator.description}</p>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>First seen: {new Date(indicator.first_seen).toLocaleDateString()}</span>
                      <span>Last seen: {new Date(indicator.last_seen).toLocaleDateString()}</span>
                    </div>

                    {indicator.tags.length > 0 && (
                      <div className="flex gap-2">
                        {indicator.tags.map((tag, idx) => (
                          <Badge key={idx} variant="outline">{tag}</Badge>
                        ))}
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Confidence Level</span>
                        <span className="text-sm text-muted-foreground">{indicator.confidence}%</span>
                      </div>
                      <Progress value={indicator.confidence} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <div className="grid gap-4">
            {patterns.map((pattern) => (
              <Card key={pattern.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {pattern.name}
                        <Badge variant={getThreatLevelVariant(pattern.threat_level)}>
                          {pattern.threat_level}
                        </Badge>
                      </CardTitle>
                      <CardDescription>{pattern.pattern_type}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Confidence</p>
                      <p className="text-2xl font-bold">{pattern.confidence_score}%</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm">{pattern.description}</p>
                    
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Associated Indicators ({pattern.indicators.length})</h4>
                      <div className="flex flex-wrap gap-2">
                        {pattern.indicators.slice(0, 5).map((indicator, idx) => (
                          <Badge key={idx} variant="outline">{indicator}</Badge>
                        ))}
                        {pattern.indicators.length > 5 && (
                          <Badge variant="outline">+{pattern.indicators.length - 5} more</Badge>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Pattern Confidence</span>
                        <span className="text-sm text-muted-foreground">{pattern.confidence_score}%</span>
                      </div>
                      <Progress value={pattern.confidence_score} className="h-2" />
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>Created: {new Date(pattern.created_at).toLocaleDateString()}</span>
                      <span>Updated: {new Date(pattern.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Threat Timeline</CardTitle>
              <CardDescription>Chronological view of threat events</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis?.timeline.map((event, idx) => (
                  <div key={idx} className="flex items-start gap-3 pb-4 border-b last:border-b-0">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      event.severity === 'high' ? 'bg-red-500' :
                      event.severity === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                    }`}></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{event.event}</h4>
                        <Badge variant={
                          event.severity === 'high' ? 'destructive' :
                          event.severity === 'medium' ? 'secondary' : 'outline'
                        }>
                          {event.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {new Date(event.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
                
                {(!analysis?.timeline || analysis.timeline.length === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No threat events in timeline</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ThreatIntelligenceEngine;
