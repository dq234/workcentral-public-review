
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
import { useWorkspace } from "@/hooks/useWorkspace";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/loading/LoadingSpinner";

// Enhanced validation schema with more specific rules
const workspaceSetupSchema = z.object({
  name: z.string()
    .min(2, "Workspace name must be at least 2 characters")
    .max(50, "Workspace name cannot exceed 50 characters")
    .regex(/^[a-zA-Z0-9\s-]+$/, "Only letters, numbers, spaces, and hyphens are allowed"),
  description: z.string()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),
  timezone: z.string({
    required_error: "Please select a timezone",
  }),
});

// Type inference from the schema
type WorkspaceSetupData = z.infer<typeof workspaceSetupSchema>;

interface WorkspaceSetupProps {
  onComplete: () => void;
  userSource?: "direct" | "invite";
}

export const WorkspaceSetup = ({ onComplete, userSource = "direct" }: WorkspaceSetupProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { activeWorkspace, updateWorkspace } = useWorkspace();

  const form = useForm<WorkspaceSetupData>({
    resolver: zodResolver(workspaceSetupSchema),
    defaultValues: {
      name: activeWorkspace?.name || "",
      description: activeWorkspace?.description || "",
      timezone: activeWorkspace?.timezone || "UTC",
    },
  });

  const onSubmit = async (data: WorkspaceSetupData) => {
    if (!activeWorkspace) return;
    
    setIsSubmitting(true);
    try {
      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        ...data,
      });
      toast.success("Workspace settings updated successfully");
      onComplete();
    } catch (error) {
      toast.error("Failed to update workspace settings");
      console.error("Workspace update error:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const TIMEZONE_OPTIONS = [
    { value: "UTC", label: "UTC" },
    { value: "America/New_York", label: "Eastern Time" },
    { value: "America/Chicago", label: "Central Time" },
    { value: "America/Denver", label: "Mountain Time" },
    { value: "America/Los_Angeles", label: "Pacific Time" },
    { value: "Europe/London", label: "London" },
    { value: "Asia/Tokyo", label: "Tokyo" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Workspace Name</FormLabel>
              <FormControl>
                <Input 
                  {...field} 
                  placeholder="Enter workspace name"
                  disabled={isSubmitting}
                />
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
                  {...field}
                  placeholder="Describe your workspace"
                  disabled={isSubmitting}
                  className="min-h-[100px]"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="timezone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Timezone</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isSubmitting}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a timezone" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {TIMEZONE_OPTIONS.map((timezone) => (
                    <SelectItem 
                      key={timezone.value} 
                      value={timezone.value}
                    >
                      {timezone.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2">
          <Button 
            type="submit" 
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};
