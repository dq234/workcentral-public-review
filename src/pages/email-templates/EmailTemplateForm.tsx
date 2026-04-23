
// Import necessary dependencies and components
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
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
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { toast } from "sonner";

const templateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  subject: z.string().min(1, "Subject is required"),
  content: z.string().min(1, "Content is required"),
  status: z.enum(["active", "inactive", "draft"]),
  variables: z.record(z.string()).optional(),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface EmailTemplateFormProps {
  id?: string;
}

export const EmailTemplateForm = ({ id }: EmailTemplateFormProps) => {
  const navigate = useNavigate();

  const form = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: "",
      subject: "",
      content: "",
      status: "draft",
      variables: {},
    },
  });

  useEffect(() => {
    const fetchTemplate = async () => {
      if (!id) return;

      const { data, error } = await supabase
        .from("email_templates")
        .select()
        .eq("id", id)
        .single();

      if (error) {
        toast.error("Error fetching template");
        return;
      }

      if (data) {
        form.reset({
          name: data.name,
          subject: data.subject,
          content: data.body_html,
          status: data.is_active ? "active" : "inactive",
          variables: data.variables as Record<string, string>,
        });
      }
    };

    fetchTemplate();
  }, [id, form]);

  const onSubmit = async (values: TemplateFormValues) => {
    try {
      if (id) {
        const { error } = await supabase
          .from("email_templates")
          .update({
            name: values.name,
            subject: values.subject,
            body_html: values.content,
            is_active: values.status === "active",
            variables: values.variables,
          })
          .eq("id", id);

        if (error) throw error;
        toast.success("Template updated successfully");
      } else {
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) throw new Error("User not authenticated");
        
        const { error } = await supabase.from("email_templates").insert({
          name: values.name,
          subject: values.subject,
          body_html: values.content,
          is_active: values.status === "active",
          variables: values.variables,
          user_id: userData.user.id,
        });
        if (error) throw error;
        toast.success("Template created successfully");
      }

      navigate("/email-templates");
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter template name" {...field} />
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
              <FormLabel>Email Subject</FormLabel>
              <FormControl>
                <Input placeholder="Enter email subject" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <RichTextEditor content={field.value} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/email-templates")}
          >
            Cancel
          </Button>
          <Button type="submit">
            {id ? "Update Template" : "Create Template"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
