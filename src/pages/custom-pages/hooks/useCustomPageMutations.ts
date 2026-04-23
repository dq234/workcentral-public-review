
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { z } from "zod";

export const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  content: z.string().optional(),
});

export type CustomPageFormValues = z.infer<typeof formSchema>;

export const useCustomPageMutations = (id?: string) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (values: CustomPageFormValues) => {
      const { data, error } = await supabase
        .from("custom_pages")
        .insert({
          title: values.title,
          slug: values.slug,
          content: values.content,
          status: "draft"
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Page created successfully");
      navigate("/custom-pages");
      queryClient.invalidateQueries({ queryKey: ["pages"] });
    },
    onError: (error) => {
      toast.error("Failed to create page");
      console.error("Error creating page:", error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: CustomPageFormValues) => {
      const { data, error } = await supabase
        .from("custom_pages")
        .update(values)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Page updated successfully");
      queryClient.invalidateQueries({ queryKey: ["pages"] });
    },
    onError: (error) => {
      toast.error("Failed to update page");
      console.error("Error updating page:", error);
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("custom_pages")
        .update({ status: "published" })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Page published successfully");
      queryClient.invalidateQueries({ queryKey: ["pages"] });
    },
    onError: (error) => {
      toast.error("Failed to publish page");
      console.error("Error publishing page:", error);
    },
  });

  return {
    createMutation,
    updateMutation,
    publishMutation,
  };
};
