
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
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
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface MarketplaceFormProps {
  isOpen: boolean;
  onClose: () => void;
  itemId?: string;
}

const marketplaceFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.string().refine((val) => !isNaN(Number(val)), {
    message: "Price must be a valid number",
  }),
  image_url: z.string().optional(),
});

type MarketplaceFormValues = z.infer<typeof marketplaceFormSchema>;

export default function MarketplaceForm({ isOpen, onClose, itemId }: MarketplaceFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const form = useForm<MarketplaceFormValues>({
    resolver: zodResolver(marketplaceFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      image_url: "",
    },
  });

  useEffect(() => {
    if (itemId) {
      const fetchItem = async () => {
        const { data, error } = await supabase
          .from("marketplace_items")
          .select()
          .eq("id", itemId)
          .single();

        if (error) {
          toast.error("Error fetching item");
          return;
        }

        if (data) {
          form.reset({
            name: data.name,
            description: data.description || "",
            price: data.price?.toString() || "",
            image_url: data.image_url || "",
          });
        }
      };

      fetchItem();
    }
  }, [itemId, form]);

  const onSubmit = async (values: MarketplaceFormValues) => {
    setIsLoading(true);
    try {
      const data = {
        name: values.name,
        description: values.description,
        price: Number(values.price),
        image_url: values.image_url,
      };

      if (itemId) {
        const { error } = await supabase
          .from("marketplace_items")
          .update(data)
          .eq("id", itemId);
        if (error) throw error;
        toast.success("Item updated successfully");
      } else {
        const { error } = await supabase
          .from("marketplace_items")
          .insert([data]);
        if (error) throw error;
        toast.success("Item created successfully");
      }

      onClose();
      navigate("/marketplace");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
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
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter item name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter item description"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Enter price"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image URL</FormLabel>
              <FormControl>
                <Input placeholder="Enter image URL" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Loading..." : itemId ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
