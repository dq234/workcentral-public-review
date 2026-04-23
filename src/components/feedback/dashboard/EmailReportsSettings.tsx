import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useInternalCRUD } from '@/hooks/useInternalCRUD';
import { Mail, Plus, Trash2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface EmailRecipient {
  id: string;
  email: string;
  name: string;
  report_frequency: 'weekly' | 'monthly';
  is_active: boolean;
  workspace_id: string;
  created_at: string;
}

export const EmailReportsSettings = () => {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [newRecipient, setNewRecipient] = useState({
    email: '',
    name: '',
    report_frequency: 'weekly' as 'weekly' | 'monthly',
  });

  const {
    data: recipients,
    loading,
    create,
    update,
    delete: deleteRecipient,
  } = useInternalCRUD<EmailRecipient, any>(
    'feedback_report_recipients',
    'feedback_report_recipients'
  );

  const handleAddRecipient = async () => {
    if (!newRecipient.email) {
      toast.error('Email is required');
      return;
    }

    try {
      await create({
        email: newRecipient.email,
        name: newRecipient.name || newRecipient.email,
        report_frequency: newRecipient.report_frequency,
        is_active: true,
      });
      setNewRecipient({ email: '', name: '', report_frequency: 'weekly' });
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error('Error adding recipient:', error);
    }
  };

  const handleToggleActive = async (id: string, currentState: boolean) => {
    try {
      await update(id, { is_active: !currentState });
    } catch (error) {
      console.error('Error updating recipient:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRecipient(id);
    } catch (error) {
      console.error('Error deleting recipient:', error);
    }
  };

  const handleSendTestReport = async (frequency: 'weekly' | 'monthly') => {
    setIsSendingTest(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-feedback-report', {
        body: { reportType: frequency },
      });

      if (error) throw error;

      toast.success(`${frequency === 'weekly' ? 'Weekly' : 'Monthly'} report sent successfully!`, {
        description: `Sent to ${data.sent} recipient(s)`,
      });
    } catch (error: any) {
      console.error('Error sending test report:', error);
      toast.error('Failed to send report', {
        description: error.message,
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Email Report Settings
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Configure automated feedback reports sent to stakeholders
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSendTestReport('weekly')}
            disabled={isSendingTest || !recipients.length}
          >
            <Send className="h-4 w-4 mr-2" />
            Send Weekly Test
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSendTestReport('monthly')}
            disabled={isSendingTest || !recipients.length}
          >
            <Send className="h-4 w-4 mr-2" />
            Send Monthly Test
          </Button>
        </div>
      </div>

      <div className="mb-4">
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Recipient
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Email Recipient</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Email Address *</Label>
                <Input
                  type="email"
                  placeholder="stakeholder@example.com"
                  value={newRecipient.email}
                  onChange={(e) =>
                    setNewRecipient({ ...newRecipient, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Name (Optional)</Label>
                <Input
                  placeholder="John Doe"
                  value={newRecipient.name}
                  onChange={(e) =>
                    setNewRecipient({ ...newRecipient, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Report Frequency</Label>
                <Select
                  value={newRecipient.report_frequency}
                  onValueChange={(value: 'weekly' | 'monthly') =>
                    setNewRecipient({ ...newRecipient, report_frequency: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAddRecipient} className="w-full">
                Add Recipient
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : recipients.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No recipients configured. Add recipients to start sending reports.
        </div>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recipients.map((recipient) => (
                <TableRow key={recipient.id}>
                  <TableCell className="font-medium">{recipient.name}</TableCell>
                  <TableCell>{recipient.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {recipient.report_frequency}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={recipient.is_active}
                        onCheckedChange={() =>
                          handleToggleActive(recipient.id, recipient.is_active)
                        }
                      />
                      <span className="text-sm text-muted-foreground">
                        {recipient.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(recipient.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="mt-6 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">📅 Automated Scheduling</h3>
        <p className="text-sm text-muted-foreground mb-2">
          To enable automatic weekly and monthly reports, you need to set up cron jobs:
        </p>
        <div className="space-y-2 text-sm">
          <details className="cursor-pointer">
            <summary className="font-medium">View setup instructions</summary>
            <div className="mt-2 space-y-2 pl-4">
              <p>1. Enable pg_cron extension in your Supabase project</p>
              <p>2. Run the following SQL in Supabase SQL Editor:</p>
              <pre className="bg-background p-3 rounded text-xs overflow-x-auto mt-2">
{`-- Weekly reports (every Monday at 9 AM)
SELECT cron.schedule(
  'send-weekly-feedback-report',
  '0 9 * * 1',
  $$
  SELECT net.http_post(
    url:='${window.location.origin.replace('localhost', 'hlfjigpwjrxxjowzealr.supabase.co')}/functions/v1/send-feedback-report',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer [YOUR_ANON_KEY]"}'::jsonb,
    body:='{"reportType": "weekly"}'::jsonb
  );
  $$
);

-- Monthly reports (1st day of month at 9 AM)
SELECT cron.schedule(
  'send-monthly-feedback-report',
  '0 9 1 * *',
  $$
  SELECT net.http_post(
    url:='${window.location.origin.replace('localhost', 'hlfjigpwjrxxjowzealr.supabase.co')}/functions/v1/send-feedback-report',
    headers:='{"Content-Type": "application/json", "Authorization": "Bearer [YOUR_ANON_KEY]"}'::jsonb,
    body:='{"reportType": "monthly"}'::jsonb
  );
  $$
);`}
              </pre>
            </div>
          </details>
        </div>
      </div>
    </Card>
  );
};
