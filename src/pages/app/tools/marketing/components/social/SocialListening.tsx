import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, AlertTriangle, TrendingUp, MessageCircle, Heart, Share2, Eye, Filter } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

interface Mention {
  id: string;
  platform: string;
  author: string;
  content: string;
  timestamp: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  engagement: {
    likes: number;
    shares: number;
    comments: number;
  };
  reach: number;
}

interface TrendingTopic {
  keyword: string;
  volume: number;
  growth: number;
  sentiment: number;
}

const SocialListening: React.FC = () => {
  const [keywords, setKeywords] = useState<string[]>(['your brand', 'competitor analysis']);
  const [newKeyword, setNewKeyword] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<string>('all');
  const { activeWorkspaceId } = useTenantIsolation();

  // Fetch social mentions from DB
  const { data: mentions = [] } = useQuery({
    queryKey: ['social-mentions', activeWorkspaceId],
    queryFn: async () => {
      if (!activeWorkspaceId) return [];
      const { data, error } = await supabase
        .from('social_mentions')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('mentioned_at', { ascending: false })
        .limit(50);
      if (error) { console.error('Error fetching mentions:', error); return []; }
      return (data || []).map((m: any): Mention => {
        const engagement = (m.engagement_metrics as any) || {};
        const score = m.sentiment_score || 0;
        return {
          id: m.id,
          platform: m.platform,
          author: m.author_handle,
          content: m.content,
          timestamp: m.mentioned_at,
          sentiment: score > 0.3 ? 'positive' : score < -0.3 ? 'negative' : 'neutral',
          engagement: {
            likes: engagement.likes || 0,
            shares: engagement.shares || 0,
            comments: engagement.comments || 0,
          },
          reach: engagement.reach || 0,
        };
      });
    },
    enabled: !!activeWorkspaceId,
  });

  // Compute trending topics from mentions
  const trendingTopics: TrendingTopic[] = React.useMemo(() => {
    const wordMap = new Map<string, { count: number; sentimentSum: number }>();
    mentions.forEach(m => {
      const words = m.content.toLowerCase().split(/\s+/).filter(w => w.length > 4);
      words.forEach(w => {
        const cur = wordMap.get(w) || { count: 0, sentimentSum: 0 };
        cur.count++;
        cur.sentimentSum += m.sentiment === 'positive' ? 1 : m.sentiment === 'negative' ? -1 : 0;
        wordMap.set(w, cur);
      });
    });
    return Array.from(wordMap.entries())
      .filter(([, v]) => v.count >= 2)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 6)
      .map(([keyword, v]) => ({
        keyword,
        volume: v.count * 100,
        growth: 0,
        sentiment: v.count > 0 ? v.sentimentSum / v.count : 0,
      }));
  }, [mentions]);

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter(k => k !== keyword));
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600';
      case 'negative': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😞';
      default: return '😐';
    }
  };

  const filteredMentions = sentimentFilter === 'all' 
    ? mentions 
    : mentions.filter(m => m.sentiment === sentimentFilter);

  return (
    <div className="space-y-6">
      {/* Keyword Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Social Listening Keywords
          </CardTitle>
          <CardDescription>
            Monitor mentions of your brand, competitors, and industry keywords
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Add keyword to monitor..."
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
            />
            <Button onClick={addKeyword}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {keywords.map((keyword, index) => (
              <Badge key={index} variant="secondary" className="cursor-pointer">
                {keyword}
                <button
                  onClick={() => removeKeyword(keyword)}
                  className="ml-2 text-xs hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="mentions" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="mentions">Brand Mentions</TabsTrigger>
          <TabsTrigger value="trending">Trending Topics</TabsTrigger>
          <TabsTrigger value="competitors">Competitor Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="mentions" className="space-y-4">
          {/* Sentiment Filter */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <Filter className="h-4 w-4" />
                <div className="flex gap-2">
                  <Button
                    variant={sentimentFilter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSentimentFilter('all')}
                  >
                    All
                  </Button>
                  <Button
                    variant={sentimentFilter === 'positive' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSentimentFilter('positive')}
                  >
                    Positive
                  </Button>
                  <Button
                    variant={sentimentFilter === 'neutral' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSentimentFilter('neutral')}
                  >
                    Neutral
                  </Button>
                  <Button
                    variant={sentimentFilter === 'negative' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSentimentFilter('negative')}
                  >
                    Negative
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mentions List */}
          <div className="space-y-4">
            {filteredMentions.map((mention) => (
              <Card key={mention.id}>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{mention.platform}</Badge>
                        <span className="font-medium">{mention.author}</span>
                        <span className="text-sm text-muted-foreground">{mention.timestamp}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-lg ${getSentimentColor(mention.sentiment)}`}>
                          {getSentimentIcon(mention.sentiment)}
                        </span>
                        <Badge variant="secondary">{mention.sentiment}</Badge>
                      </div>
                    </div>
                    
                    <p className="text-sm">{mention.content}</p>
                    
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {mention.engagement.likes}
                        </span>
                        <span className="flex items-center gap-1">
                          <Share2 className="h-4 w-4" />
                          {mention.engagement.shares}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-4 w-4" />
                          {mention.engagement.comments}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {mention.reach.toLocaleString()} reach
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Trending Topics in Your Industry</CardTitle>
              <CardDescription>Real-time trending analysis with growth metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trendingTopics.map((topic, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h4 className="font-medium">{topic.keyword}</h4>
                      <p className="text-sm text-muted-foreground">
                        {topic.volume.toLocaleString()} mentions
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className={`flex items-center gap-1 ${topic.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          <TrendingUp className="h-4 w-4" />
                          {topic.growth > 0 ? '+' : ''}{topic.growth}%
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {Math.round(topic.sentiment * 100)}% positive
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="competitors" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Competitor Analysis</CardTitle>
              <CardDescription>Monitor competitor mentions and sentiment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
                <p className="font-medium">Competitor Monitoring</p>
                <p className="text-sm">This module is actively being developed. Request early access to be among the first to use it.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SocialListening;