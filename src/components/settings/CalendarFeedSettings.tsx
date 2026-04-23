import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, Copy, Check, ExternalLink } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const CalendarFeedSettings: React.FC = () => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const feedUrl = `${supabaseUrl}/functions/v1/generate-calendar-feed?userId=${user.id}`;
  const webcalUrl = feedUrl.replace(/^https?:\/\//, 'webcal://');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webcalUrl);
      setCopied(true);
      toast.success('Calendar feed URL copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Calendar Subscription
        </CardTitle>
        <CardDescription>
          Subscribe to your bookings calendar in Google Calendar, Apple Calendar, or Outlook. 
          Your calendar will auto-update when you create or cancel bookings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Your Calendar Feed URL</label>
          <div className="flex gap-2">
            <Input
              value={webcalUrl}
              readOnly
              className="font-mono text-xs"
            />
            <Button variant="outline" size="icon" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl)}`, '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Add to Google Calendar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(webcalUrl)}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Add to Apple / Outlook
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          This URL is personal — don't share it. Your calendar app will refresh the feed periodically to show updated bookings.
        </p>
      </CardContent>
    </Card>
  );
};
