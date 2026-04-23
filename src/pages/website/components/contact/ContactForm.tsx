
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { PersonalInfoFields, ContactInfoFields } from './form/ContactFields';
import ServiceInterestField from './form/ServiceInterestField';
import MessageFields from './form/MessageFields';
import SubmitButton from './form/SubmitButton';
import { formSchema } from './form/formSchema';
import { z } from "zod";

interface ContactFormProps {
  isDemoRequest: boolean;
}

const ContactForm: React.FC<ContactFormProps> = ({ isDemoRequest }) => {
  const [searchParams] = useSearchParams();
  
  // Pre-fill from URL params (e.g. from Request Quote button)
  const prefillSubject = searchParams.get('subject') || '';
  const prefillMessage = searchParams.get('message') || '';

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      subject: prefillSubject || (isDemoRequest ? "Demo Request" : ""),
      message: prefillMessage || (isDemoRequest ? "I would like to schedule a demo of your services." : ""),
      interested_in: isDemoRequest ? "digital-tools" : "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    console.log(values);
    toast.success("Thank you for your message! We'll get back to you soon.");
    form.reset();
  };

  return (
    <Card className="p-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <PersonalInfoFields form={form} />
          <ContactInfoFields form={form} />

          {isDemoRequest && <ServiceInterestField form={form} />}

          <MessageFields form={form} />
          
          <SubmitButton isDemoRequest={isDemoRequest} />
        </form>
      </Form>
    </Card>
  );
};

export default ContactForm;
