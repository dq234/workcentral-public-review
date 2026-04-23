import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Send, Check, AlertCircle, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const TelegramSettings: React.FC = () => {
  const [chatId, setChatId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const { toast } = useToast();

  useEffect(() => {
    loadTelegramSettings();
  }, []);

  const loadTelegramSettings = async () => {
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('telegram_chat_id')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.telegram_chat_id) {
        setChatId(profile.telegram_chat_id);
      }
    } catch (error) {
      console.error('Error loading Telegram settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('profiles')
        .update({ telegram_chat_id: chatId || null })
        .eq('id', user.id);

      if (error) throw error;

      toast({
        title: "Settings saved",
        description: "Your Telegram notification settings have been updated.",
      });
    } catch (error) {
      console.error('Error saving Telegram settings:', error);
      toast({
        title: "Error",
        description: "Failed to save Telegram settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestNotification = async () => {
    if (!chatId) {
      toast({
        title: "Chat ID required",
        description: "Please enter your Telegram chat ID first.",
        variant: "destructive",
      });
      return;
    }

    setTestStatus('idle');
    try {
      const { error } = await supabase.functions.invoke('send-telegram-notification', {
        body: {
          chatId: chatId,
          message: '🔔 Test notification from WorkCentral!\n\nIf you see this message, your Telegram notifications are configured correctly.',
        }
      });

      if (error) throw error;

      setTestStatus('success');
      toast({
        title: "Test notification sent",
        description: "Check your Telegram to see if you received the test message.",
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
      setTestStatus('error');
      toast({
        title: "Failed to send test",
        description: "Could not send test notification. Please verify your chat ID.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Telegram Notifications</CardTitle>
        <CardDescription>
          Get instant notifications when visitors check out via Telegram
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            To receive notifications, you need to:
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Create a Telegram bot or use WorkCentral's bot</li>
              <li>Start a chat with the bot</li>
              <li>Get your chat ID</li>
              <li>Enter it below</li>
            </ol>
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="telegram-chat-id">Telegram Chat ID</Label>
            <Input
              id="telegram-chat-id"
              placeholder="123456789"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              disabled={isLoading}
            />
            <p className="text-sm text-muted-foreground">
              Your unique Telegram chat ID. You can get this from{' '}
              <a
                href="https://t.me/userinfobot"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline inline-flex items-center gap-1"
              >
                @userinfobot
                <ExternalLink className="h-3 w-3" />
              </a>
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isSaving || isLoading}
            >
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>

            <Button
              variant="outline"
              onClick={handleTestNotification}
              disabled={!chatId || isSaving || isLoading}
            >
              <Send className="h-4 w-4 mr-2" />
              Send Test Notification
            </Button>
          </div>

          {testStatus === 'success' && (
            <Alert className="border-green-200 bg-green-50">
              <Check className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                Test notification sent successfully! Check your Telegram app.
              </AlertDescription>
            </Alert>
          )}

          {testStatus === 'error' && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to send test notification. Please verify your chat ID is correct.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="pt-4 border-t">
          <h4 className="text-sm font-medium mb-2">How to get your Chat ID:</h4>
          <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Open Telegram and search for "@userinfobot"</li>
            <li>Start a chat and send any message</li>
            <li>The bot will reply with your chat ID</li>
            <li>Copy the ID number and paste it above</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};
