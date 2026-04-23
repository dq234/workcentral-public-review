
import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

const formSchema = z.object({
  service: z.string().min(1, 'Please select a service'),
  company_name: z.string().min(2, 'Company name is required'),
  position: z.string().min(2, 'Position title is required'),
  requirements: z.string().optional(),
  deadline: z.string().optional(),
  additional_info: z.string().optional(),
});

interface ServiceRequestFormProps {
  initialService?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({
  initialService,
  onSuccess,
  onCancel
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      service: initialService || '',
      company_name: '',
      position: '',
      requirements: '',
      deadline: '',
      additional_info: '',
    }
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // In a real implementation, we would save this to the database
      console.log('Service request submitted:', values);
      
      toast.success('Service request submitted successfully', {
        description: 'Our team will contact you shortly.',
      });
      
      if (onSuccess) {
        onSuccess();
      } else if (user) {
        navigate('/app/services/recruitment');
      }
    } catch (error) {
      console.error('Error submitting service request:', error);
      toast.error('Failed to submit service request');
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="service"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Service Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="general">General Recruitment</SelectItem>
                  <SelectItem value="talent-sourcing">Talent Sourcing</SelectItem>
                  <SelectItem value="screening">Screening & Selection</SelectItem>
                  <SelectItem value="onboarding">Onboarding Support</SelectItem>
                  <SelectItem value="analytics">Recruitment Analytics</SelectItem>
                  <SelectItem value="consultation">Consultation</SelectItem>
                  <SelectItem value="enterprise">Enterprise Solution</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="company_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company Name</FormLabel>
              <FormControl>
                <Input placeholder="Your company name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Position Title</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Senior Software Developer" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="requirements"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Position Requirements</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Brief description of the position requirements..." 
                  className="min-h-[100px]"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target Timeline</FormLabel>
              <FormControl>
                <Input placeholder="e.g. 2 weeks, 1 month, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="additional_info"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Additional Information</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Any other details you'd like to share..." 
                  className="min-h-[100px]"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit">
            Submit Request
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ServiceRequestForm;
