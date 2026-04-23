import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Clock, Plus, Play, Pause, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';

const recurringInvoiceSchema = z.object({
  template_name: z.string().min(1, 'Template name is required'),
  customer_id: z.string().min(1, 'Customer is required'),
  frequency: z.enum(['weekly', 'monthly', 'quarterly', 'yearly']),
  interval_count: z.number().min(1, 'Interval must be at least 1'),
  start_date: z.date(),
  end_date: z.date().optional(),
  invoice_template: z.object({
    items: z.array(z.object({
      description: z.string(),
      quantity: z.number(),
      unit_price: z.number(),
      total_amount: z.number(),
    })),
    payment_terms: z.string().optional(),
    notes: z.string().optional(),
  }),
});

type RecurringInvoiceFormData = z.infer<typeof recurringInvoiceSchema>;

interface Customer {
  id: string;
  business_name?: string;
  contact_person?: string;
}

interface RecurringInvoice {
  id: string;
  template_name: string;
  customer: Customer;
  frequency: string;
  interval_count: number;
  next_invoice_date: string;
  last_generated_date?: string;
  is_active: boolean;
  created_at: string;
}

interface RecurringInvoiceManagerProps {
  workspaceId: string;
}

const RecurringInvoiceManager: React.FC<RecurringInvoiceManagerProps> = ({ workspaceId }) => {
  const [recurringInvoices, setRecurringInvoices] = useState<RecurringInvoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<RecurringInvoice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const form = useForm<RecurringInvoiceFormData>({
    resolver: zodResolver(recurringInvoiceSchema),
    defaultValues: {
      template_name: '',
      customer_id: '',
      frequency: 'monthly',
      interval_count: 1,
      start_date: new Date(),
      invoice_template: {
        items: [{ description: '', quantity: 1, unit_price: 0, total_amount: 0 }],
        payment_terms: '30 days',
        notes: '',
      },
    },
  });

  const fetchData = async () => {
    try {
      // Fetch recurring invoices
      const { data: invoicesData, error: invoicesError } = await supabase
        .from('finance_recurring_invoices')
        .select(`
          *,
          customer:finance_customers(*)
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (invoicesError) throw invoicesError;

      // Fetch customers
      const { data: customersData, error: customersError } = await supabase
        .from('finance_customers')
        .select('id, business_name, contact_person')
        .eq('workspace_id', workspaceId);

      if (customersError) throw customersError;

      setRecurringInvoices(invoicesData || []);
      setCustomers(customersData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load recurring invoices.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      fetchData();
    }
  }, [workspaceId]);

  const onSubmit = async (data: RecurringInvoiceFormData) => {
    setIsSubmitting(true);
    try {
      const recurringData = {
        workspace_id: workspaceId,
        customer_id: data.customer_id,
        template_name: data.template_name,
        frequency: data.frequency,
        interval_count: data.interval_count,
        start_date: data.start_date.toISOString().split('T')[0],
        next_invoice_date: data.start_date.toISOString().split('T')[0],
        end_date: data.end_date?.toISOString().split('T')[0] || null,
        invoice_template: data.invoice_template,
      };

      if (editingInvoice) {
        const { error } = await supabase
          .from('finance_recurring_invoices')
          .update(recurringData)
          .eq('id', editingInvoice.id);

        if (error) throw error;

        toast({
          title: "Template Updated",
          description: `${data.template_name} has been updated successfully.`,
        });
      } else {
        const { error } = await supabase
          .from('finance_recurring_invoices')
          .insert(recurringData);

        if (error) throw error;

        toast({
          title: "Template Created",
          description: `${data.template_name} has been created successfully.`,
        });
      }

      setOpen(false);
      setEditingInvoice(null);
      form.reset();
      fetchData();
    } catch (error) {
      console.error('Error saving template:', error);
      toast({
        title: "Error",
        description: "Failed to save recurring invoice template.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('finance_recurring_invoices')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: currentStatus ? "Template Paused" : "Template Activated",
        description: `Recurring invoice template has been ${currentStatus ? 'paused' : 'activated'}.`,
      });

      fetchData();
    } catch (error) {
      console.error('Error toggling status:', error);
      toast({
        title: "Error",
        description: "Failed to update template status.",
        variant: "destructive",
      });
    }
  };

  const generateInvoices = async () => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.rpc('generate_recurring_invoices');

      if (error) throw error;

      const result = data as { 
        generated_count: number; 
        failed_count: number; 
        skipped_count: number;
        total_processed: number;
      };
      toast({
        title: "Invoice Automation Complete",
        description: `Generated: ${result.generated_count}, Failed: ${result.failed_count}, Skipped: ${result.skipped_count}`,
      });

      fetchData();
    } catch (error) {
      console.error('Error generating invoices:', error);
      toast({
        title: "Error",
        description: "Failed to generate recurring invoices.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const getFrequencyLabel = (frequency: string, interval: number) => {
    const base = frequency.slice(0, -2); // Remove 'ly'
    return interval === 1 ? frequency : `Every ${interval} ${base}s`;
  };

  if (loading) {
    return <div className="p-4">Loading recurring invoices...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recurring Invoices
            </CardTitle>
            <CardDescription>
              Automate your recurring billing with customizable templates
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              onClick={generateInvoices}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generating...' : 'Generate Now'}
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingInvoice(null);
                  form.reset();
                }}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Template
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingInvoice ? 'Edit Template' : 'Create Recurring Invoice Template'}
                  </DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="template_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Template Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Monthly Subscription" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="customer_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Customer *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select customer" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {customers.map((customer) => (
                                <SelectItem key={customer.id} value={customer.id}>
                                  {customer.business_name || customer.contact_person || 'Unknown'}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="frequency"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Frequency *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="weekly">Weekly</SelectItem>
                                <SelectItem value="monthly">Monthly</SelectItem>
                                <SelectItem value="quarterly">Quarterly</SelectItem>
                                <SelectItem value="yearly">Yearly</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="interval_count"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Interval</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="1"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="start_date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Start Date *</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date("1900-01-01")
                                  }
                                  initialFocus
                                  className={cn("p-3 pointer-events-auto")}
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="end_date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>End Date (Optional)</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    className={cn(
                                      "w-full pl-3 text-left font-normal",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>No end date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date("1900-01-01")
                                  }
                                  initialFocus
                                  className={cn("p-3 pointer-events-auto")}
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex justify-end space-x-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={isSubmitting}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : editingInvoice ? 'Update' : 'Create'}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {recurringInvoices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No recurring invoice templates yet</p>
            <p className="text-sm">Create templates to automate your billing</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Template</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Invoice</TableHead>
                <TableHead>Last Generated</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[150px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recurringInvoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">
                    {invoice.template_name}
                  </TableCell>
                  <TableCell>
                    {invoice.customer?.business_name || invoice.customer?.contact_person || 'Unknown'}
                  </TableCell>
                  <TableCell>
                    {getFrequencyLabel(invoice.frequency, invoice.interval_count)}
                  </TableCell>
                  <TableCell>
                    {new Date(invoice.next_invoice_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {invoice.last_generated_date 
                      ? new Date(invoice.last_generated_date).toLocaleDateString()
                      : '—'
                    }
                  </TableCell>
                  <TableCell>
                    {invoice.is_active ? (
                      <Badge className="bg-green-100 text-green-800">Active</Badge>
                    ) : (
                      <Badge variant="outline">Paused</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleActive(invoice.id, invoice.is_active)}
                      >
                        {invoice.is_active ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingInvoice(invoice);
                          setOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default RecurringInvoiceManager;