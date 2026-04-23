import { supabase } from '@/integrations/supabase/client';

export interface SocialAccount {
  id: string;
  workspace_id: string;
  platform: string;
  username: string;
  display_name?: string;
  access_token?: string;
  refresh_token?: string;
  token_expires_at?: string;
  followers_count: number;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface SocialPost {
  id: string;
  workspace_id: string;
  account_id: string;
  content: string;
  platforms: string[];
  media_urls: string[];
  scheduled_time?: string;
  published_at?: string;
  status: string;
  engagement_metrics: Record<string, any>;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface WebinarRegistration {
  id: string;
  workspace_id: string;
  webinar_id: string;
  user_id: string;
  registration_data: Record<string, any>;
  status: string;
  attended: boolean;
  attendance_duration?: number;
  registered_at: string;
}

export interface LeadScore {
  id: string;
  workspace_id: string;
  lead_id: string;
  score: number;
  factors: Record<string, any>;
  ai_insights: Record<string, any>;
  calculated_at: string;
  created_at: string;
}

export class EnhancedMarketingService {
  // Social Media Management
  async getSocialAccounts(workspaceId: string): Promise<SocialAccount[]> {
    const { data, error } = await supabase
      .from('marketing_social_accounts')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async addSocialAccount(account: Omit<SocialAccount, 'id' | 'created_at' | 'updated_at' | 'followers_count'>): Promise<SocialAccount> {
    const { data, error } = await supabase
      .from('marketing_social_accounts')
      .insert({ ...account, followers_count: 0 })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateSocialAccount(id: string, updates: Partial<SocialAccount>): Promise<SocialAccount> {
    const { data, error } = await supabase
      .from('marketing_social_accounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteSocialAccount(id: string): Promise<void> {
    const { error } = await supabase
      .from('marketing_social_accounts')
      .update({ is_active: false })
      .eq('id', id);

    if (error) throw error;
  }

  // Social Posts Management
  async getSocialPosts(workspaceId: string): Promise<SocialPost[]> {
    const { data, error } = await supabase
      .from('marketing_social_posts')
      .select(`
        *,
        account:marketing_social_accounts!account_id(platform, username, display_name)
      `)
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((post: any) => ({
      ...post,
      engagement_metrics: typeof post.engagement_metrics === 'string' 
        ? JSON.parse(post.engagement_metrics) 
        : post.engagement_metrics || {}
    })) as SocialPost[];
  }

  async createSocialPost(post: Omit<SocialPost, 'id' | 'created_at' | 'updated_at' | 'engagement_metrics'>): Promise<SocialPost> {
    const { data, error } = await supabase
      .from('marketing_social_posts')
      .insert({ ...post, engagement_metrics: {} })
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      engagement_metrics: typeof data.engagement_metrics === 'string' 
        ? JSON.parse(data.engagement_metrics) 
        : data.engagement_metrics || {}
    } as SocialPost;
  }

  async updateSocialPost(id: string, updates: Partial<SocialPost>): Promise<SocialPost> {
    const { data, error } = await supabase
      .from('marketing_social_posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      engagement_metrics: typeof data.engagement_metrics === 'string' 
        ? JSON.parse(data.engagement_metrics) 
        : data.engagement_metrics || {}
    } as SocialPost;
  }

  async deleteSocialPost(id: string): Promise<void> {
    const { error } = await supabase
      .from('marketing_social_posts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async publishPost(id: string): Promise<void> {
    const { error } = await supabase.functions.invoke('publish-social-post', {
      body: { post_id: id }
    });

    if (error) throw error;
  }

  async schedulePost(id: string, scheduledTime: string): Promise<void> {
    const { error } = await supabase
      .from('marketing_social_posts')
      .update({ 
        scheduled_time: scheduledTime,
        status: 'scheduled'
      })
      .eq('id', id);

    if (error) throw error;
  }

  // Webinar Management
  async getWebinarRegistrations(workspaceId: string, webinarId?: string): Promise<WebinarRegistration[]> {
    let query = supabase
      .from('marketing_webinar_registrations')
      .select(`
        *,
        user:profiles!user_id(id, full_name, email)
      `)
      .eq('workspace_id', workspaceId);

    if (webinarId) {
      query = query.eq('webinar_id', webinarId);
    }

    const { data, error } = await query
      .order('registered_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((reg: any) => ({
      ...reg,
      registration_data: typeof reg.registration_data === 'string' 
        ? JSON.parse(reg.registration_data) 
        : reg.registration_data || {}
    })) as WebinarRegistration[];
  }

  async registerForWebinar(registration: Omit<WebinarRegistration, 'id' | 'registered_at' | 'attended' | 'attendance_duration'>): Promise<WebinarRegistration> {
    const { data, error } = await supabase
      .from('marketing_webinar_registrations')
      .insert({
        ...registration,
        attended: false
      })
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      registration_data: typeof data.registration_data === 'string' 
        ? JSON.parse(data.registration_data) 
        : data.registration_data || {}
    } as WebinarRegistration;
  }

  async updateWebinarAttendance(id: string, attended: boolean, duration?: number): Promise<void> {
    const { error } = await supabase
      .from('marketing_webinar_registrations')
      .update({
        attended,
        attendance_duration: duration
      })
      .eq('id', id);

    if (error) throw error;
  }

  // Lead Scoring
  async getLeadScores(workspaceId: string): Promise<LeadScore[]> {
    const { data, error } = await supabase
      .from('marketing_lead_scores')
      .select('*')
      .eq('workspace_id', workspaceId)
      .order('calculated_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((score: any) => ({
      ...score,
      factors: typeof score.factors === 'string' 
        ? JSON.parse(score.factors) 
        : score.factors || {},
      ai_insights: typeof score.ai_insights === 'string' 
        ? JSON.parse(score.ai_insights) 
        : score.ai_insights || {}
    })) as LeadScore[];
  }

  async calculateLeadScore(leadId: string, workspaceId: string): Promise<LeadScore> {
    const { data, error } = await supabase.functions.invoke('calculate-lead-score', {
      body: { lead_id: leadId, workspace_id: workspaceId }
    });

    if (error) throw error;
    return data;
  }

  async updateLeadScore(leadId: string, score: number, factors: Record<string, any>, insights: Record<string, any>): Promise<LeadScore> {
    const { data, error } = await supabase
      .from('marketing_lead_scores')
      .upsert({
        lead_id: leadId,
        score,
        factors,
        ai_insights: insights,
        calculated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      factors: typeof data.factors === 'string' 
        ? JSON.parse(data.factors) 
        : data.factors || {},
      ai_insights: typeof data.ai_insights === 'string' 
        ? JSON.parse(data.ai_insights) 
        : data.ai_insights || {}
    } as LeadScore;
  }

  // Analytics and Attribution
  async getMarketingAttribution(workspaceId: string, timeframe: string = 'current_month'): Promise<any> {
    const { data, error } = await supabase.functions.invoke('marketing-attribution-analytics', {
      body: { workspace_id: workspaceId, timeframe }
    });

    if (error) throw error;
    return data;
  }

  async trackAttributionTouchpoint(touchpoint: {
    workspace_id: string;
    customer_journey_id: string;
    touchpoint_type: string;
    channel: string;
    campaign_id?: string;
    content_id?: string;
    touchpoint_data: Record<string, any>;
    timestamp_occurred: string;
    conversion_value?: number;
    attribution_weight?: number;
  }): Promise<void> {
    const { error } = await supabase
      .from('attribution_tracking')
      .insert(touchpoint);

    if (error) throw error;
  }

  async getSocialMediaAnalytics(workspaceId: string, timeframe: string = 'current_month'): Promise<any> {
    const { data, error } = await supabase.functions.invoke('social-media-analytics', {
      body: { workspace_id: workspaceId, timeframe }
    });

    if (error) throw error;
    return data;
  }

  async getCampaignROI(workspaceId: string, campaignId: string): Promise<any> {
    const { data, error } = await supabase.functions.invoke('campaign-roi-analysis', {
      body: { workspace_id: workspaceId, campaign_id: campaignId }
    });

    if (error) throw error;
    return data;
  }

  // A/B Testing
  async createABTest(test: {
    workspace_id: string;
    test_name: string;
    variants: Array<{
      variant_name: string;
      page_title?: string;
      page_subtitle?: string;
      cta_text?: string;
      form_fields?: Record<string, any>;
      email_templates?: Record<string, any>;
      traffic_allocation: number;
    }>;
  }): Promise<any> {
    const { data, error } = await supabase.functions.invoke('create-ab-test', {
      body: test
    });

    if (error) throw error;
    return data;
  }

  async trackABTestConversion(testName: string, variantName: string): Promise<void> {
    // Mock conversion tracking - replace with actual implementation
    console.log('Tracking A/B test conversion:', { testName, variantName });
  }

  async getABTestResults(testName: string): Promise<any[]> {
    const { data, error } = await supabase
      .from('ab_test_variants')
      .select('*')
      .eq('test_name', testName)
      .eq('is_active', true);

    if (error) throw error;
    return data || [];
  }
}

export const enhancedMarketingService = new EnhancedMarketingService();