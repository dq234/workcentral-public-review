
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { usePartnerships } from '@/hooks/partnerships/usePartnerships';
import { PartnershipType } from '@/types/partnerships';

const partnershipSchema = z.object({
  partner_name: z.string().min(1, 'Partner name is required'),
  partner_type: z.enum(['franchise', 'landlord_operator', 'agent', 'referral', 'community']),
  contact_email: z.string().email('Valid email is required'),
  contact_phone: z.string().optional(),
  contact_person: z.string().optional(),
  company_name: z.string().optional(),
  commission_rate: z.number().min(0).max(100).optional(),
});

type PartnershipFormData = z.infer<typeof partnershipSchema>;

interface CreatePartnershipDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreatePartnershipDialog: React.FC<CreatePartnershipDialogProps> = ({
  open,
  onOpenChange,
}) => {
  const { createPartnership } = usePartnerships();

  const form = useForm<PartnershipFormData>({
    resolver: zodResolver(partnershipSchema),
    defaultValues: {
      partner_name: '',
      partner_type: 'agent',
      contact_email: '',
      contact_phone: '',
      contact_person: '',
      company_name: '',
      commission_rate: 5,
    },
  });

  const onSubmit = async (data: PartnershipFormData) => {
    try {
      // Ensure all required fields are present for the Partnership type
      const partnershipData = {
        partner_name: data.partner_name,
        partner_type: data.partner_type,
        contact_email: data.contact_email,
        contact_phone: data.contact_phone || '',
        contact_person: data.contact_person || '',
        company_name: data.company_name || '',
        commission_rate: data.commission_rate || 0,
        status: 'pending' as const,
      };

      await createPartnership.mutateAsync(partnershipData);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to create partnership:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Partner</DialogTitle>
          <DialogDescription>
            Create a new partnership relationship in the system.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="partner_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Partner Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter partner name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="partner_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Partnership Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select partnership type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="franchise">Franchise</SelectItem>
                      <SelectItem value="landlord_operator">Landlord/Operator</SelectItem>
                      <SelectItem value="agent">Agent</SelectItem>
                      <SelectItem value="referral">Referral Program</SelectItem>
                      <SelectItem value="community">Community Partnership</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="partner@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Phone (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="+234 123 456 7890" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contact_person"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Person (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Contact person name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Company name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commission_rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commission Rate (%)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      placeholder="5.0"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={createPartnership.isPending}>
                {createPartnership.isPending ? 'Creating...' : 'Create Partnership'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
