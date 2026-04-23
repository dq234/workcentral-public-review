
import React from 'react';
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UseFormReturn } from "react-hook-form";
import { z } from "zod";
import { formSchema } from './formSchema';

type FormValues = z.infer<typeof formSchema>;

interface ServiceInterestFieldProps {
  form: UseFormReturn<FormValues>;
}

const ServiceInterestField: React.FC<ServiceInterestFieldProps> = ({ form }) => {
  return (
    <FormField
      control={form.control}
      name="interested_in"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Interested In</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select service" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value="digital-tools">Digital Tools</SelectItem>
              <SelectItem value="virtual-office">Virtual Office</SelectItem>
              <SelectItem value="business-setup">Business Setup</SelectItem>
              <SelectItem value="office-solutions">Office Solutions</SelectItem>
              <SelectItem value="recruitment">Recruitment Services</SelectItem>
              <SelectItem value="training-consulting">Training & Consulting</SelectItem>
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default ServiceInterestField;
