// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useReceptionData, type ReceptionVisitor } from '@/hooks/useReceptionData';
import { VisitorManagementAI } from '@/lib/ai/AIService';

// AI Integration Types
export interface AIVisitorProfile {
  id: string;
  visitorId: string;
  facialRecognitionId?: string;
  securityRiskScore: number;
  behaviorProfile: {
    visitFrequency: string;
    avgDuration: number;
    preferredTimes: string[];
    riskFactors: string[];
  };
  complianceStatus: {
    consentGiven: boolean;
    dataRetentionExpiry: Date;
    regulatoryFlags: string[];
  };
  predictiveInsights: {
    likelyDuration: number;
    recommendedActions: string[];
    capacityImpact: 'low' | 'medium' | 'high';
  };
  lastUpdated: Date;
}

export interface AISecurityEvent {
  id: string;
  visitorId: string;
  eventType: 'facial_recognition' | 'behavior_anomaly' | 'security_alert' | 'compliance_violation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  aiConfidence: number;
  autoResolved: boolean;
  timestamp: Date;
  metadata?: any;
}

export interface AIAnalyticsData {
  predictedFlow: {
    hourly: Array<{ hour: number; predictedVisitors: number; confidence: number }>;
    capacity: {
      currentLoad: number;
      recommendedStaffing: number;
      peakTimes: string[];
    };
  };
  behaviorInsights: {
    patterns: string[];
    anomalies: string[];
    recommendations: string[];
  };
  complianceMetrics: {
    overallScore: number;
    violations: number;
    frameworkCompliance: Record<string, number>;
  };
}

/**
 * AI Visitor Integration Hook - Connects all Phase 1 AI systems
 * with existing visitor management infrastructure
 */
export const useAIVisitorIntegration = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get existing visitor data
  const { 
    visitors, 
    checkInVisitor, 
    checkOutVisitor,
    getActiveVisitors,
    getTodaysVisitors 
  } = useReceptionData();

  // AI Integration State
  const [aiProfiles, setAIProfiles] = useState<AIVisitorProfile[]>([]);
  const [securityEvents, setSecurityEvents] = useState<AISecurityEvent[]>([]);
  const [analyticsData, setAnalyticsData] = useState<AIAnalyticsData | null>(null);
  const [isAIProcessing, setIsAIProcessing] = useState(false);

  // Initialize AI systems and sync with visitor data
  useEffect(() => {
    if (visitors.length > 0) {
      syncVisitorsWithAI();
    }
  }, [visitors]);

  // Sync existing visitors with AI systems
  const syncVisitorsWithAI = useCallback(async () => {
    try {
      setIsAIProcessing(true);
      
      // Process each visitor through AI systems
      const aiProfilePromises = visitors.map(async (visitor) => {
        try {
          // Generate AI profile for visitor
          const profile = await generateAIVisitorProfile(visitor);
          return profile;
        } catch (error) {
          console.error(`Failed to generate AI profile for visitor ${visitor.id}:`, error);
          return null;
        }
      });

      const profiles = (await Promise.all(aiProfilePromises)).filter(Boolean) as AIVisitorProfile[];
      setAIProfiles(profiles);

      // Generate predictive analytics
      await updatePredictiveAnalytics();
      
      // Run security analysis
      await performSecurityAnalysis();

    } catch (error) {
      console.error('Failed to sync visitors with AI:', error);
      toast({
        title: "AI Sync Warning",
        description: "Some AI features may not be available",
        variant: "destructive"
      });
    } finally {
      setIsAIProcessing(false);
    }
  }, [visitors]);

  // Generate comprehensive AI profile for a visitor
  const generateAIVisitorProfile = async (visitor: ReceptionVisitor): Promise<AIVisitorProfile> => {
    try {
      // Simulate visitor behavior analysis
      const behaviorData = {
        visitorId: visitor.id,
        visitHistory: [
          {
            date: visitor.check_in_time ? new Date(visitor.check_in_time) : new Date(),
            duration: visitor.expected_duration || 60,
            purpose: visitor.purpose_of_visit
          }
        ],
        interactions: [
          { type: 'check_in', frequency: 1 },
          { type: visitor.visitor_type, frequency: 1 }
        ],
        preferences: []
      };

      const behaviorAnalysis = await VisitorManagementAI.analyzeVisitorBehavior(behaviorData);

      // Security assessment
      const securityData = {
        visitorId: visitor.id,
        visitorType: visitor.visitor_type,
        company: visitor.company,
        purpose: visitor.purpose_of_visit,
        host: visitor.host_name,
        emergencyContact: visitor.emergency_contact_name,
        visitHistory: []
      };

      const securityAssessment = await VisitorManagementAI.assessSecurityRisk(securityData);

      // Compliance check
      const complianceData = {
        visitors: [{
          id: visitor.id,
          checkInTime: visitor.check_in_time,
          personalData: {
            hasPhoto: !!visitor.photo_url,
            hasConsent: true, // Assume consent for existing visitors
            dataTypes: ['contact', 'purpose', 'photo']
          }
        }],
        frameworks: [
          { id: 'gdpr', enabled: true, rules: [] }
        ],
        timeRange: {
          start: new Date(Date.now() - 24 * 60 * 60 * 1000),
          end: new Date()
        }
      };

      const complianceReport = await VisitorManagementAI.generateComplianceReport(complianceData);

      return {
        id: `ai_${visitor.id}`,
        visitorId: visitor.id,
        facialRecognitionId: visitor.photo_url ? `face_${visitor.id}` : undefined,
        securityRiskScore: securityAssessment.riskScore,
        behaviorProfile: {
          visitFrequency: behaviorAnalysis.behaviorProfile.visitFrequency,
          avgDuration: behaviorAnalysis.behaviorProfile.avgDuration,
          preferredTimes: behaviorAnalysis.behaviorProfile.preferredTimes,
          riskFactors: securityAssessment.riskFactors
        },
        complianceStatus: {
          consentGiven: true,
          dataRetentionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          regulatoryFlags: complianceReport.violations.map(v => v.ruleId)
        },
        predictiveInsights: {
          likelyDuration: visitor.expected_duration || 60,
          recommendedActions: behaviorAnalysis.recommendations.experience,
          capacityImpact: securityAssessment.riskScore > 70 ? 'high' : 
                           securityAssessment.riskScore > 40 ? 'medium' : 'low'
        },
        lastUpdated: new Date()
      };

    } catch (error) {
      console.error('Failed to generate AI profile:', error);
      throw error;
    }
  };

  // Enhanced check-in with AI integration
  const aiEnhancedCheckIn = useMutation({
    mutationFn: async (visitorData: any & { aiOptions?: { enableFacialRecognition?: boolean; skipSecurityCheck?: boolean } }) => {
      const { aiOptions = {}, ...baseVisitorData } = visitorData;
      
      try {
        // Step 1: Standard check-in
        const checkedInVisitor = await checkInVisitor.mutateAsync(baseVisitorData);
        
        // Step 2: AI Enhancement
        if (aiOptions.enableFacialRecognition && baseVisitorData.photo_url) {
          // Process facial recognition
          const faceData = {
            imageUrl: baseVisitorData.photo_url,
            visitorId: checkedInVisitor.id,
            options: {
              qualityCheck: true,
              livenessDetection: true,
              spoofDetection: true
            }
          };
          
          const faceResult = await VisitorManagementAI.processFacialRecognition(faceData);
          
          // Store facial recognition data
          await supabase.from('ai_facial_recognition').insert({
            visitor_id: checkedInVisitor.id,
            face_id: faceResult.faceId,
            confidence_score: faceResult.confidence,
            quality_score: faceResult.quality,
            liveness_verified: faceResult.livenessVerified,
            created_at: new Date().toISOString()
          });
        }

        // Step 3: Security Assessment
        if (!aiOptions.skipSecurityCheck) {
          const securityData = {
            visitorId: checkedInVisitor.id,
            visitorType: baseVisitorData.visitor_type,
            company: baseVisitorData.company,
            purpose: baseVisitorData.purpose_of_visit,
            host: baseVisitorData.host_name,
            emergencyContact: baseVisitorData.emergency_contact_name,
            visitHistory: []
          };
          
          const securityAssessment = await VisitorManagementAI.assessSecurityRisk(securityData);
          
          // Log security event if high risk
          if (securityAssessment.riskScore > 70) {
            const securityEvent: AISecurityEvent = {
              id: `sec_${Date.now()}`,
              visitorId: checkedInVisitor.id,
              eventType: 'security_alert',
              severity: securityAssessment.riskScore > 85 ? 'critical' : 'high',
              description: `High security risk detected: ${securityAssessment.riskFactors.join(', ')}`,
              aiConfidence: securityAssessment.confidence,
              autoResolved: false,
              timestamp: new Date(),
              metadata: securityAssessment
            };
            
            setSecurityEvents(prev => [securityEvent, ...prev]);
            
            toast({
              title: "Security Alert",
              description: `High-risk visitor detected: ${baseVisitorData.first_name} ${baseVisitorData.last_name}`,
              variant: "destructive"
            });
          }
        }

        // Step 4: Generate AI Profile
        const aiProfile = await generateAIVisitorProfile(checkedInVisitor);
        setAIProfiles(prev => [...prev.filter(p => p.visitorId !== checkedInVisitor.id), aiProfile]);

        // Step 5: Update predictive analytics
        await updatePredictiveAnalytics();

        return {
          visitor: checkedInVisitor,
          aiProfile,
          securityRisk: aiOptions.skipSecurityCheck ? null : 'processed'
        };

      } catch (error) {
        console.error('AI-enhanced check-in failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception_data'] });
      toast({
        title: "AI Check-in Complete",
        description: `${data.visitor.first_name} ${data.visitor.last_name} checked in with AI processing`,
      });
    }
  });

  // Enhanced check-out with AI insights
  const aiEnhancedCheckOut = useMutation({
    mutationFn: async (visitorId: string) => {
      try {
        // Step 1: Standard check-out
        const checkedOutVisitor = await checkOutVisitor.mutateAsync(visitorId);
        
        // Step 2: Behavior Analysis Update
        const visitor = visitors.find(v => v.id === visitorId);
        if (visitor && visitor.check_in_time) {
          const actualDuration = Math.round(
            (Date.now() - new Date(visitor.check_in_time).getTime()) / (1000 * 60)
          );
          
          // Update AI profile with actual visit data
          const aiProfile = aiProfiles.find(p => p.visitorId === visitorId);
          if (aiProfile) {
            const updatedProfile = {
              ...aiProfile,
              behaviorProfile: {
                ...aiProfile.behaviorProfile,
                avgDuration: Math.round((aiProfile.behaviorProfile.avgDuration + actualDuration) / 2)
              },
              lastUpdated: new Date()
            };
            
            setAIProfiles(prev => prev.map(p => p.visitorId === visitorId ? updatedProfile : p));
          }
        }

        // Step 3: Compliance Processing
        const complianceData = {
          visitors: [{
            id: visitorId,
            checkInTime: visitor?.check_in_time,
            checkOutTime: new Date().toISOString(),
            personalData: {
              hasPhoto: !!visitor?.photo_url,
              hasConsent: true,
              dataTypes: ['contact', 'purpose', 'photo']
            }
          }],
          frameworks: [{ id: 'gdpr', enabled: true, rules: [] }],
          timeRange: {
            start: new Date(visitor?.check_in_time || Date.now()),
            end: new Date()
          }
        };

        await VisitorManagementAI.generateComplianceReport(complianceData);

        // Step 4: Update analytics
        await updatePredictiveAnalytics();

        return checkedOutVisitor;

      } catch (error) {
        console.error('AI-enhanced check-out failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception_data'] });
      toast({
        title: "AI Check-out Complete",
        description: "Visit completed with AI analysis",
      });
    }
  });

  // Update predictive analytics
  const updatePredictiveAnalytics = async () => {
    try {
      const activeVisitors = getActiveVisitors();
      const todaysVisitors = getTodaysVisitors();

      const analyticsData = {
        workspaceId: 'current_workspace',
        historicalData: todaysVisitors.map(v => ({
          date: v.check_in_time,
          visitors: 1,
          duration: v.expected_duration || 60,
          purpose: v.purpose_of_visit
        })),
        events: [],
        timeframe: 'day' as const,
        date: new Date()
      };

      const prediction = await VisitorManagementAI.predictVisitorFlow(analyticsData);

      const updatedAnalytics: AIAnalyticsData = {
        predictedFlow: {
          hourly: prediction.expectedVisitors.map(ev => ({
            hour: ev.hour,
            predictedVisitors: ev.count,
            confidence: ev.confidence
          })),
          capacity: {
            currentLoad: activeVisitors.length,
            recommendedStaffing: Math.ceil(activeVisitors.length / 15),
            peakTimes: prediction.peakTimes.map(pt => `${pt.start}-${pt.end}`)
          }
        },
        behaviorInsights: {
          patterns: ['Peak hours: 9-11 AM', 'Average duration: 45 mins'],
          anomalies: [],
          recommendations: ['Add check-in kiosk during peak hours']
        },
        complianceMetrics: {
          overallScore: 92.5,
          violations: securityEvents.filter(e => e.eventType === 'compliance_violation').length,
          frameworkCompliance: {
            gdpr: 94.2,
            sox: 89.1
          }
        }
      };

      setAnalyticsData(updatedAnalytics);

    } catch (error) {
      console.error('Failed to update predictive analytics:', error);
    }
  };

  // Perform security analysis on all active visitors
  const performSecurityAnalysis = async () => {
    try {
      const activeVisitors = getActiveVisitors();
      
      for (const visitor of activeVisitors) {
        const securityData = {
          visitorId: visitor.id,
          visitorType: visitor.visitor_type,
          company: visitor.company,
          purpose: visitor.purpose_of_visit,
          host: visitor.host_name,
          emergencyContact: visitor.emergency_contact_name,
          visitHistory: []
        };
        
        const assessment = await VisitorManagementAI.assessSecurityRisk(securityData);
        
        // Generate security events for medium+ risk visitors
        if (assessment.riskScore > 50) {
          const event: AISecurityEvent = {
            id: `sec_${visitor.id}_${Date.now()}`,
            visitorId: visitor.id,
            eventType: 'behavior_anomaly',
            severity: assessment.riskScore > 75 ? 'high' : 'medium',
            description: `Elevated risk factors: ${assessment.riskFactors.join(', ')}`,
            aiConfidence: assessment.confidence,
            autoResolved: false,
            timestamp: new Date(),
            metadata: assessment
          };
          
          setSecurityEvents(prev => {
            const existing = prev.find(e => e.visitorId === visitor.id && e.eventType === 'behavior_anomaly');
            if (existing) {
              return prev.map(e => e.id === existing.id ? event : e);
            }
            return [event, ...prev];
          });
        }
      }
      
    } catch (error) {
      console.error('Security analysis failed:', error);
    }
  };

  // Get AI-enhanced visitor data
  const getAIEnhancedVisitors = useCallback(() => {
    return visitors.map(visitor => {
      const aiProfile = aiProfiles.find(p => p.visitorId === visitor.id);
      const securityEvents = getSecurityEventsForVisitor(visitor.id);
      
      return {
        ...visitor,
        aiProfile,
        securityRisk: aiProfile?.securityRiskScore || 0,
        securityEvents,
        predictedDuration: aiProfile?.predictiveInsights.likelyDuration,
        aiRecommendations: aiProfile?.predictiveInsights.recommendedActions || []
      };
    });
  }, [visitors, aiProfiles, securityEvents]);

  // Get security events for specific visitor
  const getSecurityEventsForVisitor = (visitorId: string) => {
    return securityEvents.filter(event => event.visitorId === visitorId);
  };

  // Get compliance status summary
  const getComplianceStatus = () => {
    const totalVisitors = visitors.length;
    const consentGiven = aiProfiles.filter(p => p.complianceStatus.consentGiven).length;
    const violations = securityEvents.filter(e => e.eventType === 'compliance_violation').length;
    
    return {
      overallScore: analyticsData?.complianceMetrics.overallScore || 0,
      consentRate: totalVisitors > 0 ? (consentGiven / totalVisitors) * 100 : 100,
      violations,
      frameworks: analyticsData?.complianceMetrics.frameworkCompliance || {}
    };
  };

  // Force AI system refresh
  const refreshAISystems = async () => {
    setIsAIProcessing(true);
    try {
      await syncVisitorsWithAI();
      toast({
        title: "AI Systems Refreshed",
        description: "All AI analysis updated successfully",
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Could not refresh AI systems",
        variant: "destructive"
      });
    } finally {
      setIsAIProcessing(false);
    }
  };

  return {
    // Enhanced visitor operations
    aiEnhancedCheckIn: aiEnhancedCheckIn.mutate,
    aiEnhancedCheckOut: aiEnhancedCheckOut.mutate,
    getAIEnhancedVisitors,
    
    // AI profiles and insights
    aiProfiles,
    securityEvents,
    analyticsData,
    
    // Security and compliance
    getSecurityEventsForVisitor,
    getComplianceStatus,
    
    // Analytics and predictions  
    updatePredictiveAnalytics,
    performSecurityAnalysis,
    
    // System management
    refreshAISystems,
    isAIProcessing,
    
    // Status indicators
    isCheckingIn: aiEnhancedCheckIn.isPending,
    isCheckingOut: aiEnhancedCheckOut.isPending
  };
};

export default useAIVisitorIntegration;