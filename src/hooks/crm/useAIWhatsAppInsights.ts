import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface AIInsightData {
  leadScore: number;
  customerAnalysis: {
    messageCount: number;
    responseTime: number;
    sentiment: 'positive' | 'negative' | 'neutral';
    intent: string;
    engagementLevel: number;
    conversationLength: number;
    keywords: string[];
    customerJourneyStage: string;
  };
  businessInsights: Array<{
    type: string;
    message: string;
    action: string;
  }>;
  aiMetrics: {
    confidence: number;
    responseTime: number;
    conversationStage: string;
  };
}

interface PredictiveAnalytics {
  conversionProbability: number;
  nextBestAction: string;
  optimalContactTime: string;
  lifetimeValueEstimate: number;
  churnRisk: number;
}

export const useAIWhatsAppInsights = () => {
  const [insights, setInsights] = useState<AIInsightData | null>(null);
  const [predictiveAnalytics, setPredictiveAnalytics] = useState<PredictiveAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Send message with AI analysis
  const sendEnhancedMessage = useCallback(async (phoneNumber: string, message: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error } = await supabase.functions.invoke('whatsapp-ai-assistant', {
        body: {
          phoneNumber,
          message
        }
      });

      if (error) throw error;

      // Extract AI insights from response
      if (data.leadScore && data.customerAnalysis && data.businessInsights) {
        setInsights({
          leadScore: data.leadScore,
          customerAnalysis: data.customerAnalysis,
          businessInsights: data.businessInsights,
          aiMetrics: data.aiMetrics
        });
      }

      toast({
        title: "Message Sent with AI Analysis",
        description: `Lead Score: ${data.leadScore || 'N/A'} | Sentiment: ${data.customerAnalysis?.sentiment || 'N/A'}`
      });

      return data;
    } catch (error: any) {
      console.error('Error sending enhanced message:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to send message with AI analysis",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Generate predictive analytics
  const generatePredictiveAnalytics = useCallback(async (sessionId: string) => {
    try {
      setIsLoading(true);

      // Get conversation history for analysis
      const { data: messages, error: messagesError } = await supabase
        .from('whatsapp_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (messagesError) throw messagesError;

      // Call AI prediction service
      const { data, error } = await supabase.functions.invoke('whatsapp-predictive-analytics', {
        body: {
          sessionId,
          conversationHistory: messages,
          analysisType: 'full_prediction'
        }
      });

      if (error) throw error;

      setPredictiveAnalytics(data.predictions);
      
      toast({
        title: "Predictive Analytics Generated",
        description: `Conversion probability: ${Math.round(data.predictions.conversionProbability * 100)}%`
      });

      return data.predictions;
    } catch (error: any) {
      console.error('Error generating predictive analytics:', error);
      setError(error.message);
      toast({
        title: "Error",
        description: "Failed to generate predictive analytics",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Get customer intelligence summary
  const getCustomerIntelligence = useCallback(async (phoneNumber: string) => {
    try {
      setIsLoading(true);

      const { data, error } = await supabase.functions.invoke('customer-intelligence-engine', {
        body: {
          phoneNumber,
          analysisDepth: 'comprehensive'
        }
      });

      if (error) throw error;

      return data.intelligence;
    } catch (error: any) {
      console.error('Error getting customer intelligence:', error);
      setError(error.message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Real-time insights tracking
  useEffect(() => {
    const channel = supabase
      .channel('whatsapp_ai_insights')
      .on('postgres_changes', 
        { event: 'INSERT', schema: 'public', table: 'whatsapp_messages' },
        (payload) => {
          // Check if message has AI analysis data
          if (payload.new.ai_analysis && payload.new.lead_score) {
            setInsights({
              leadScore: payload.new.lead_score,
              customerAnalysis: payload.new.ai_analysis,
              businessInsights: payload.new.business_insights || [],
              aiMetrics: {
                confidence: payload.new.ai_confidence || 0.8,
                responseTime: Date.now(),
                conversationStage: payload.new.ai_analysis?.customerJourneyStage || 'unknown'
              }
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Customer scoring and qualification
  const scoreCustomerQualification = useCallback((customerData: any) => {
    let score = 50; // Base score

    // Engagement scoring
    if (customerData.messageCount > 5) score += 15;
    if (customerData.engagementLevel > 0.7) score += 20;
    
    // Sentiment scoring
    if (customerData.sentiment === 'positive') score += 15;
    if (customerData.sentiment === 'negative') score -= 10;
    
    // Intent scoring
    if (customerData.intent === 'purchase') score += 25;
    if (customerData.intent === 'inquiry') score += 15;
    
    // Journey stage scoring
    if (customerData.customerJourneyStage === 'decision') score += 30;
    if (customerData.customerJourneyStage === 'consideration') score += 20;

    return Math.min(Math.max(score, 0), 100);
  }, []);

  // Lead qualification automation
  const autoQualifyLead = useCallback(async (phoneNumber: string, insights: AIInsightData) => {
    try {
      const qualificationScore = scoreCustomerQualification(insights.customerAnalysis);
      
      let qualification = 'cold';
      if (qualificationScore >= 80) qualification = 'hot';
      else if (qualificationScore >= 60) qualification = 'warm';

      // Store qualification in database
      const { data: workspace } = await supabase
        .from('workspace_members')
        .select('workspace_id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (workspace?.workspace_id) {
        const { error } = await supabase
          .from('customer_qualifications')
          .upsert({
            workspace_id: workspace.workspace_id,
            phone_number: phoneNumber,
            qualification_score: qualificationScore,
            qualification_status: qualification,
            ai_insights: insights as any,
            last_analyzed: new Date().toISOString()
          }, {
            onConflict: 'workspace_id,phone_number'
          });

        if (error) {
          console.error('Error storing qualification:', error);
        }
      }


      return {
        score: qualificationScore,
        status: qualification,
        recommendations: generateRecommendations(qualification, insights)
      };
    } catch (error: any) {
      console.error('Error auto-qualifying lead:', error);
      throw error;
    }
  }, [scoreCustomerQualification]);

  return {
    insights,
    predictiveAnalytics,
    isLoading,
    error,
    sendEnhancedMessage,
    generatePredictiveAnalytics,
    getCustomerIntelligence,
    scoreCustomerQualification,
    autoQualifyLead
  };
};

function generateRecommendations(qualification: string, insights: AIInsightData) {
  const recommendations = [];

  if (qualification === 'hot') {
    recommendations.push('Schedule immediate sales call');
    recommendations.push('Send pricing information');
    recommendations.push('Offer limited-time promotion');
  } else if (qualification === 'warm') {
    recommendations.push('Send relevant case studies');
    recommendations.push('Schedule demo or consultation');
    recommendations.push('Follow up within 24 hours');
  } else {
    recommendations.push('Send educational content');
    recommendations.push('Add to nurture campaign');
    recommendations.push('Follow up in 1 week');
  }

  // Intent-based recommendations
  if (insights.customerAnalysis.intent === 'support') {
    recommendations.push('Connect with customer success team');
  }

  return recommendations;
}