
import React from 'react';
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Contact } from "../../../types";
import { UseFormReturn } from "react-hook-form";

// Form data interface
export type DealFormData = {
  name: string;
  contact_id: string;
  value: number;
  stage: string;
  status: string;
  expected_close_date?: Date;
  notes?: string;
};

export const DealNameField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="name"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Deal Name</FormLabel>
        <FormControl>
          <Input placeholder="Enter deal name" {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const ContactField: React.FC<{
  form: UseFormReturn<DealFormData>,
  contacts: Contact[]
}> = ({ form, contacts }) => (
  <FormField
    control={form.control}
    name="contact_id"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Contact</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select a contact" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {contacts.map((contact) => (
              <SelectItem key={contact.id} value={contact.id}>
                {contact.name} - {contact.company}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const ValueField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="value"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Value</FormLabel>
        <FormControl>
          <Input 
            type="number" 
            min="0" 
            step="0.01" 
            placeholder="Enter deal value" 
            {...field}
            onChange={(e) => field.onChange(e.target.valueAsNumber)}
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const DealStageField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="stage"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Stage</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select stage" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="prospect">Prospect</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="proposal">Proposal</SelectItem>
            <SelectItem value="negotiation">Negotiation</SelectItem>
            <SelectItem value="closed_won">Closed Won</SelectItem>
            <SelectItem value="closed_lost">Closed Lost</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const StatusField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="status"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Status</FormLabel>
        <Select onValueChange={field.onChange} defaultValue={field.value}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const CloseDateField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="expected_close_date"
    render={({ field }) => (
      <FormItem className="flex flex-col">
        <FormLabel>Expected Close Date</FormLabel>
        <Popover>
          <PopoverTrigger asChild>
            <FormControl>
              <Button
                variant={"outline"}
                className={cn(
                  "pl-3 text-left font-normal",
                  !field.value && "text-muted-foreground"
                )}
              >
                {field.value ? (
                  format(field.value, "PPP")
                ) : (
                  <span>Select date</span>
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
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <FormMessage />
      </FormItem>
    )}
  />
);

export const NotesField: React.FC<{
  form: UseFormReturn<DealFormData>
}> = ({ form }) => (
  <FormField
    control={form.control}
    name="notes"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Notes</FormLabel>
        <FormControl>
          <Textarea 
            placeholder="Enter deal notes" 
            className="resize-none h-24"
            {...field} 
          />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
);
