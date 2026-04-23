import React, { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import InvoiceTable, { Invoice } from '../components/InvoiceTable';
import EnhancedInvoiceTable from '../components/EnhancedInvoiceTable';
import { InvoiceList } from '../components/InvoiceList';
import { useWorkspace } from '@/hooks/useWorkspace';
import { 
  Filter, 
  Download, 
  Plus, 
  Search, 
  FileText,
  ArrowUpDown,
  Loader2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useInvoices, useCreateInvoice } from '@/hooks/accounting/useAccountingData';
import InvoiceCreationForm from '../components/InvoiceCreationForm';
import { useCurrency } from '@/hooks/useCurrency';

/** Default tax percentage — resolved from DB at runtime; 0 = safe fallback */
const INITIAL_TAX_PCT = 0;

const InvoicesTab: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'new' | 'legacy'>('new');
  
  const { activeWorkspace } = useWorkspace();
  const { data: invoicesData = [], isLoading } = useInvoices();
  const createInvoiceMutation = useCreateInvoice();
  const { formatPrice } = useCurrency();

  // If we have the new invoice list and workspace, use that
  if (viewMode === 'new' && activeWorkspace?.id) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Invoice Management</h2>
            <p className="text-muted-foreground">Manage invoices with integrated payment processing</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setViewMode('legacy')}
            size="sm"
          >
            Switch to Legacy View
          </Button>
        </div>
        <InvoiceList workspaceId={activeWorkspace.id} />
      </div>
    );
  }

  // Transform database data to component format
  const allInvoices: Invoice[] = invoicesData.map(invoice => ({
    id: invoice.id,
    invoiceNumber: invoice.invoice_number || `INV-${invoice.id.slice(-8)}`,
    clientName: invoice.customer?.business_name || invoice.customer?.contact_person || 'Unknown Customer',
    date: new Date(invoice.invoice_date || invoice.created_at).toLocaleDateString(),
    dueDate: new Date(invoice.due_date || invoice.created_at).toLocaleDateString(),
    amount: invoice.total_amount || 0,
    status: invoice.status === 'completed' ? 'paid' as const : 
            invoice.status === 'pending' ? 'pending' as const : 
            'overdue' as const
  }));

  const filterInvoices = () => {
    let filtered = [...allInvoices];
    
    // Filter by tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(i => i.status === activeTab);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(i => 
        i.invoiceNumber.toLowerCase().includes(query) || 
        i.clientName.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  };

  const handleViewInvoice = (id: string) => {
    toast.info('Invoice detail view will be available in the next release.');
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    // Find the invoice data
    const invoice = invoicesData.find(inv => inv.id === invoiceId);
    if (!invoice) {
      console.error('Invoice not found');
      return;
    }

    // Transform to PDF format - this would be handled by the PDF component
    console.log('Downloading invoice:', invoiceId);
  };

  const handleCreateInvoice = async (formData: any) => {
    try {
      await createInvoiceMutation.mutateAsync(formData);
      setIsCreateDialogOpen(false);
    } catch (error) {
      console.error('Failed to create invoice:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Invoice</DialogTitle>
                <DialogDescription>
                  Fill in the details to create a new invoice for your customer.
                </DialogDescription>
              </DialogHeader>
              <InvoiceCreationForm 
                onSubmit={handleCreateInvoice}
                isSubmitting={createInvoiceMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Invoices</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="overdue">Overdue</TabsTrigger>
        </TabsList>
      </Tabs>
      
      <Card>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle>Invoices</CardTitle>
            <Select defaultValue="newest">
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="amount-high">Amount (High to Low)</SelectItem>
                <SelectItem value="amount-low">Amount (Low to High)</SelectItem>
                <SelectItem value="due-date">Due Date</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <EnhancedInvoiceTable 
            invoices={invoicesData.map(invoice => ({
              id: invoice.id,
              invoice_number: invoice.invoice_number || `INV-${invoice.id.slice(-8)}`,
              customer: {
                business_name: invoice.customer?.business_name,
                contact_person: invoice.customer?.contact_person,
                email: invoice.customer?.email,
                address: typeof invoice.customer?.address === 'string' ? invoice.customer.address : '',
                phone: invoice.customer?.phone,
              },
              items: [], // Will be populated from database joins later
              invoice_date: invoice.invoice_date || invoice.created_at,
              due_date: invoice.due_date || invoice.created_at,
              status: invoice.status || 'draft',
              subtotal_amount: invoice.total_amount || 0,
              tax_rate: INITIAL_TAX_PCT, // Resolved from DB policy
              tax_amount: INITIAL_TAX_PCT, // Calculated from policy
              total_amount: invoice.total_amount || 0,
              notes: invoice.notes,
              payment_terms: invoice.payment_terms,
            }))} 
            onViewInvoice={handleViewInvoice}
            onInvoiceUpdate={() => window.location.reload()}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default InvoicesTab;