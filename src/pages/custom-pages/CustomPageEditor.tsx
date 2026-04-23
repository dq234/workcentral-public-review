
import { useState } from "react";
import { useParams } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { PageForm } from "./components/PageForm";
import { PreviewContent } from "./components/PreviewContent";
import { formSchema, useCustomPageMutations, CustomPageFormValues } from "./hooks/useCustomPageMutations";

export const CustomPageEditor = () => {
  const { id } = useParams();
  const [isPreview, setIsPreview] = useState(false);
  const { createMutation, updateMutation, publishMutation } = useCustomPageMutations(id);

  const { data: page, isLoading } = useQuery({
    queryKey: ["page", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("custom_pages")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const form = useForm<CustomPageFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: page?.title || "",
      slug: page?.slug || "",
      content: page?.content || "",
    },
  });

  const onSubmit = async (values: CustomPageFormValues) => {
    if (id) {
      updateMutation.mutate(values);
    } else {
      createMutation.mutate(values);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{id ? "Edit Page" : "Create Page"}</h1>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsPreview(!isPreview)}
          >
            {isPreview ? "Edit" : "Preview"}
          </Button>
          {id && (
            <Button
              variant="secondary"
              onClick={() => publishMutation.mutate()}
            >
              Publish
            </Button>
          )}
          <Button onClick={form.handleSubmit(onSubmit)}>Save</Button>
        </div>
      </div>

      {isPreview ? (
        <PreviewContent
          title={form.watch("title")}
          content={form.watch("content") || ""}
        />
      ) : (
        <PageForm form={form} onSubmit={onSubmit} />
      )}
    </div>
  );
};
