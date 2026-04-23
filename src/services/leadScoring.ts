
import { supabase } from '@/integrations/supabase/client';
import { visitorSessionsTable, visitorEventsTable, visitorPageViewsTable, chatMessagesTable } from '@/integrations/supabase/mock-db-types';
import { VisitorSession } from '@/types/visitor';

// Define the weights for different visitor activities
const SCORE_WEIGHTS = {
  PAGE_VIEW: 1,           // Base score for each page view
  CHAT_MESSAGE: 3,         // Score for each chat message sent
  TIME_ON_SITE: 0.1,       // Score per minute on site
  REPEAT_VISIT: 5,         // Additional score for repeat visitors
  PRODUCT_PAGE: 2,         // Additional score for viewing product pages
  PRICING_PAGE: 3,         // Additional score for viewing pricing pages
  REGISTRATION_PAGE: 4,    // Additional score for viewing registration forms
  FORM_SUBMISSION: 10,     // Score for submitting a form
  CHAT_ENGAGEMENT: 5,      // Score for engaging with chat (responding to AI)
  CONTENT_DOWNLOAD: 5      // Score for downloading content
};

// Lead scoring thresholds
export const LEAD_THRESHOLDS = {
  COLD: 0,
  WARM: 20,
  HOT: 50,
  VERY_HOT: 80
};

// Lead score classification
export type LeadCategory = 'cold' | 'warm' | 'hot' | 'very_hot';

// Function to calculate lead score for a visitor
export const calculateLeadScore = async (visitorId: string): Promise<{
  score: number;
  category: LeadCategory;
  breakdown: Record<string, number>;
}> => {
  let totalScore = 0;
  const breakdown: Record<string, number> = {};

  try {
    // Get visitor information
    const { data: visitor, error: visitorError } = await visitorSessionsTable()
      .select('*')
      .eq('id', visitorId)
      .single();

    if (visitorError || !visitor) {
      return { score: 0, category: 'cold', breakdown: {} };
    }

    // Score for page views
    const { data: pageViews, error: pageViewsError } = await visitorPageViewsTable()
      .select('*')
      .eq('visitor_id', visitorId);

    if (pageViewsError) throw pageViewsError;

    // Base page view score
    const pageViewCount = pageViews?.length || 0;
    const pageViewScore = pageViewCount * SCORE_WEIGHTS.PAGE_VIEW;
    breakdown['Page Views'] = pageViewScore;
    totalScore += pageViewScore;

    // Score for specific page types
    let productPageScore = 0;
    let pricingPageScore = 0;
    let registrationPageScore = 0;

    pageViews?.forEach(page => {
      if (page && typeof page === 'object' && 'page_path' in page) {
        const path = String(page.page_path).toLowerCase();
        if (path.includes('product') || path.includes('service')) {
          productPageScore += SCORE_WEIGHTS.PRODUCT_PAGE;
        } else if (path.includes('price') || path.includes('plan')) {
          pricingPageScore += SCORE_WEIGHTS.PRICING_PAGE;
        } else if (path.includes('register') || path.includes('signup') || path.includes('join')) {
          registrationPageScore += SCORE_WEIGHTS.REGISTRATION_PAGE;
        }
      }
    });

    if (productPageScore > 0) {
      breakdown['Product Pages'] = productPageScore;
      totalScore += productPageScore;
    }

    if (pricingPageScore > 0) {
      breakdown['Pricing Pages'] = pricingPageScore;
      totalScore += pricingPageScore;
    }

    if (registrationPageScore > 0) {
      breakdown['Registration Pages'] = registrationPageScore;
      totalScore += registrationPageScore;
    }

    // Score for time on site
    const { data: events, error: eventsError } = await visitorEventsTable()
      .select('created_at')
      .eq('visitor_id', visitorId)
      .order('created_at', { ascending: true });

    if (eventsError) throw eventsError;

    if (events && events.length > 1) {
      const firstEvent = new Date(events[0].created_at);
      const lastEvent = new Date(events[events.length - 1].created_at);
      const timeOnSiteMinutes = (lastEvent.getTime() - firstEvent.getTime()) / (1000 * 60);
      const timeScore = Math.min(timeOnSiteMinutes * SCORE_WEIGHTS.TIME_ON_SITE, 20); // Cap at 20 points
      breakdown['Time on Site'] = timeScore;
      totalScore += timeScore;
    }

    // Score for chat engagement
    const { data: chatMessages, error: chatError } = await chatMessagesTable()
      .select('*')
      .eq('session_id', visitorId)
      .eq('message_type', 'user');

    if (chatError) throw chatError;

    if (chatMessages && chatMessages.length > 0) {
      const chatScore = chatMessages.length * SCORE_WEIGHTS.CHAT_MESSAGE;
      breakdown['Chat Messages'] = chatScore;
      totalScore += chatScore;

      // Additional score for engaging with AI (responding after AI message)
      const { data: aiEngagements, error: aiError } = await chatMessagesTable()
        .select('*')
        .eq('session_id', visitorId)
        .order('created_at', { ascending: true });

      if (aiError) throw aiError;

      let engagementCount = 0;
      if (aiEngagements && aiEngagements.length > 2) {
        for (let i = 1; i < aiEngagements.length; i++) {
          if (aiEngagements[i].message_type === 'user' && aiEngagements[i-1].message_type === 'ai') {
            engagementCount++;
          }
        }
      }

      if (engagementCount > 0) {
        const engagementScore = engagementCount * SCORE_WEIGHTS.CHAT_ENGAGEMENT;
        breakdown['AI Engagement'] = engagementScore;
        totalScore += engagementScore;
      }
    }

    // Score for form submissions
    const { data: formEvents, error: formError } = await visitorEventsTable()
      .select('*')
      .eq('visitor_id', visitorId)
      .eq('event_type', 'form_submission');

    if (formError) throw formError;

    if (formEvents && formEvents.length > 0) {
      const formScore = formEvents.length * SCORE_WEIGHTS.FORM_SUBMISSION;
      breakdown['Form Submissions'] = formScore;
      totalScore += formScore;
    }

    // Score for content downloads
    const { data: downloadEvents, error: downloadError } = await visitorEventsTable()
      .select('*')
      .eq('visitor_id', visitorId)
      .eq('event_type', 'content_download');

    if (downloadError) throw downloadError;

    if (downloadEvents && downloadEvents.length > 0) {
      const downloadScore = downloadEvents.length * SCORE_WEIGHTS.CONTENT_DOWNLOAD;
      breakdown['Content Downloads'] = downloadScore;
      totalScore += downloadScore;
    }

    // Score for repeat visits
    const { data: repeatVisits, error: repeatError } = await visitorEventsTable()
      .select('*')
      .eq('visitor_id', visitorId)
      .eq('event_type', 'session_start');

    if (repeatError) throw repeatError;

    if (repeatVisits) {
      // Get unique dates
      const uniqueDates = new Set(repeatVisits.map(v => new Date(v.created_at).toDateString()));
      if (uniqueDates.size > 1) {
        const repeatScore = (uniqueDates.size - 1) * SCORE_WEIGHTS.REPEAT_VISIT;
        breakdown['Repeat Visits'] = repeatScore;
        totalScore += repeatScore;
      }
    }

    // Determine lead category
    let category: LeadCategory = 'cold';
    if (totalScore >= LEAD_THRESHOLDS.VERY_HOT) {
      category = 'very_hot';
    } else if (totalScore >= LEAD_THRESHOLDS.HOT) {
      category = 'hot';
    } else if (totalScore >= LEAD_THRESHOLDS.WARM) {
      category = 'warm';
    }

    return {
      score: Math.round(totalScore),
      category,
      breakdown
    };
  } catch (error) {
    console.error('Error calculating lead score:', error);
    return { score: 0, category: 'cold', breakdown: {} };
  }
};

// Function to get all visitors with their lead scores
export const getVisitorsWithScores = async (): Promise<any[]> => {
  try {
    const { data: visitors, error } = await visitorSessionsTable()
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!visitors || visitors.length === 0) return [];

    // Calculate scores for each visitor
    const visitorsWithScores = await Promise.all(
      visitors.map(async (visitor: any) => {
        // Add type safety check
        if (!visitor || typeof visitor !== 'object' || !('id' in visitor)) {
          return null;
        }
        
        const { score, category } = await calculateLeadScore(visitor.id);
        return {
          ...visitor,
          lead_score: score,
          lead_category: category
        };
      })
    ).then(results => results.filter(Boolean)); // Filter out null results

    return visitorsWithScores;
  } catch (error) {
    console.error('Error getting visitors with scores:', error);
    return [];
  }
};

// Function to update lead scores for all visitors
export const updateAllLeadScores = async (): Promise<void> => {
  try {
    const { data: visitors, error } = await visitorSessionsTable()
      .select('id');

    if (error) throw error;
    if (!visitors) return;

    for (const visitor of visitors) {
      // Add type safety check
      if (!visitor || typeof visitor !== 'object' || !('id' in visitor)) {
        continue;
      }
      
      const { score, category } = await calculateLeadScore(visitor.id);
      
      // Update visitor record with score
      await visitorSessionsTable()
        .update({
          lead_score: score,
          lead_category: category,
          last_score_update: new Date().toISOString()
        })
        .eq('id', visitor.id);
    }
  } catch (error) {
    console.error('Error updating lead scores:', error);
  }
};
