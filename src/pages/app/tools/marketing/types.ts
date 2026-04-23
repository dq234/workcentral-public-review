
export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'planning' | 'active' | 'paused' | 'completed';
  type: string;
  start_date?: string;
  end_date?: string;
  budget?: number;
  spent?: number;
  metrics?: {
    impressions?: number;
    clicks?: number;
    conversions?: number;
    roi?: number;
  } | null;
}

export interface EmailCampaign {
  id: string;
  name: string;
  subject?: string;
  status: 'draft' | 'scheduled' | 'sent';
  scheduledDate?: string;
  sentDate?: string;
  recipients: number | null;
  openRate?: number;
  clickRate?: number;
  opens: number | null;
  clicks: number | null;
}

export interface SocialPost {
  id: string;
  content: string;
  platforms: string[];
  status: 'draft' | 'scheduled' | 'published';
  scheduledDate?: string;
  publishedDate?: string;
  metrics: {
    likes: number;
    comments: number;
    shares: number;
  } | null;
  mediaUrls: string[];
}

export interface ContentItem {
  id: string;
  title: string;
  type: 'blog' | 'video' | 'email' | 'graphic' | 'social' | 'newsletter' | 'infographic' | 'podcast' | 'webinar' | 'other';
  status: 'notStarted' | 'inProgress' | 'review' | 'complete' | 'onHold';
  dueDate: string;
  assignee: string;
  tags: string[];
  content?: string;
  metadata?: any;
  performanceMetrics?: any;
}
