import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Hash, TrendingUp, Clock, Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface ContentSuggestion {
  id: string;
  content: string;
  tone: string;
  platform: string;
  engagement_score: number;
}

interface HashtagSuggestion {
  tag: string;
  popularity: number;
  relevance: number;
}

interface OptimalTime {
  platform: string;
  time: string;
  engagement_rate: number;
}

const AIContentSuggestions: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('twitter');
  const [tone, setTone] = useState('professional');
  const [suggestions, setSuggestions] = useState<ContentSuggestion[]>([]);
  const [hashtags, setHashtags] = useState<HashtagSuggestion[]>([]);
  const [optimalTimes, setOptimalTimes] = useState<OptimalTime[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateSuggestions = async () => {
    setIsGenerating(true);
    try {
      // Empty state — in production, call AI API to generate content
      setSuggestions([]);
      setHashtags([]);
      setOptimalTimes([]);
      toast.info('Connect an AI provider to generate content suggestions');
    } catch (error) {
      toast.error('Failed to generate AI suggestions');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('Content copied to clipboard');
  };

  return (
    <div className="space-y-6">
      {/* AI Content Generator */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Content Generator
          </CardTitle>
          <CardDescription>
            Generate engaging content suggestions powered by AI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">Topic/Keyword</label>
              <Input
                placeholder="e.g., AI technology"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Platform</label>
              <select
                className="w-full px-3 py-2 rounded-md border border-input bg-background"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                <option value="twitter">Twitter</option>
                <option value="linkedin">LinkedIn</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Tone</label>
              <select
                className="w-full px-3 py-2 rounded-md border border-input bg-background"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
              >
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
                <option value="enthusiastic">Enthusiastic</option>
                <option value="educational">Educational</option>
              </select>
            </div>
          </div>
          <Button 
            onClick={generateSuggestions} 
            disabled={!topic || isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate AI Suggestions
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Content Suggestions */}
      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Content</CardTitle>
            <CardDescription>AI-powered content suggestions with engagement scores</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {suggestions.map((suggestion) => (
              <div key={suggestion.id} className="p-4 border rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <Badge variant="secondary">{suggestion.platform}</Badge>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      <TrendingUp className="mr-1 h-3 w-3" />
                      {suggestion.engagement_score}/10
                    </Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => copyToClipboard(suggestion.content)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={suggestion.content}
                  readOnly
                  className="resize-none"
                  rows={3}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Hashtag Recommendations */}
      {hashtags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hash className="h-5 w-5" />
              Smart Hashtag Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {hashtags.map((hashtag, index) => (
                <div key={index} className="relative">
                  <Badge 
                    variant="outline" 
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                    onClick={() => copyToClipboard(hashtag.tag)}
                  >
                    {hashtag.tag}
                    <span className="ml-1 text-xs opacity-70">
                      {hashtag.relevance}%
                    </span>
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Optimal Posting Times */}
      {optimalTimes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Optimal Posting Times
            </CardTitle>
            <CardDescription>AI-analyzed best times for maximum engagement</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {optimalTimes.map((timeSlot, index) => (
                <div key={index} className="p-3 border rounded-lg text-center">
                  <div className="font-semibold capitalize">{timeSlot.platform}</div>
                  <div className="text-lg font-bold text-primary">{timeSlot.time}</div>
                  <div className="text-sm text-muted-foreground">
                    {timeSlot.engagement_rate}% engagement
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIContentSuggestions;