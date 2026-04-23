import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const emailSchema = z.object({
  to_email: z.string().email('Please enter a valid email address'),
  subject: z.string().min(1, 'Subject is required'),
  message: z.string().min(1, 'Message is required'),
  cc_email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  include_pdf: z.boolean().default(true),
});

type EmailFormData = z.infer<typeof emailSchema>;

interface InvoiceEmailSenderProps {
  invoice: {
    id: string;
    invoice_number: string;
    customer?: {
      business_name?: string;
      contact_person?: string;
      email?: string;
    };
    total_amount: number;
    due_date: string;
  };
}

const InvoiceEmailSender: React.FC<InvoiceEmailSenderProps> = ({ invoice }) => {
  const [open, setOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      to_email: invoice.customer?.email || '',
      subject: `Invoice ${invoice.invoice_number} from Your Company`,
      message: `Dear ${invoice.customer?.contact_person || 'Valued Customer'},

Please find attached invoice ${invoice.invoice_number} for $${invoice.total_amount.toFixed(2)}.

This invoice is due on ${new Date(invoice.due_date).toLocaleDateString()}.

If you have any questions about this invoice, please don't hesitate to contact us.

Thank you for your business!

Best regards,
Your Company Team`,
      cc_email: '',
      include_pdf: true,
    },
  });

  const onSubmit = async (data: EmailFormData) => {
    setIsSending(true);
    try {
      // Call the send-invoice-email edge function
      const { data: result, error } = await supabase.functions.invoke('send-invoice-email', {
        body: {
          invoice_id: invoice.id,
          to_email: data.to_email,
          cc_email: data.cc_email || null,
          subject: data.subject,
          message: data.message,
          include_pdf: data.include_pdf,
        },
      });

      if (error) throw error;

      // Update invoice status to sent if it was draft
      if (invoice.id) {
        await supabase.rpc('update_invoice_status', {
          p_invoice_id: invoice.id,
          p_status: 'sent'
        });
      }

      toast({
        title: "Email Sent Successfully",
        description: `Invoice ${invoice.invoice_number} has been sent to ${data.to_email}.`,
      });

      setOpen(false);
      form.reset();
    } catch (error) {
      console.error('Error sending email:', error);
      toast({
        title: "Failed to Send Email",
        description: "There was an error sending the invoice email. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Mail className="w-4 h-4 mr-2" />
          Email Invoice
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Email Invoice {invoice.invoice_number}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="to_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>To Email *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="customer@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="cc_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CC Email (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="cc@example.com"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Invoice subject"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Message *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Your email message..."
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-muted p-3 rounded-md">
              <p className="text-sm text-muted-foreground">
                📎 Invoice PDF will be automatically attached to this email
              </p>
            </div>

            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSending}>
                {isSending ? (
                  <>
                    <Send className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Email
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default InvoiceEmailSender;