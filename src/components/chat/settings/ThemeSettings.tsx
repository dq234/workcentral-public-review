
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import type { ChatWidgetSettings } from "@/types/chat";

interface ThemeSettingsProps {
  form: UseFormReturn<ChatWidgetSettings>;
}

export function ThemeSettings({ form }: ThemeSettingsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Theme</h3>
      <FormField
        control={form.control}
        name="theme.primaryColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Primary Color</FormLabel>
            <FormControl>
              <Input type="color" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="theme.secondaryColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Secondary Color</FormLabel>
            <FormControl>
              <Input type="color" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="theme.textColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Text Color</FormLabel>
            <FormControl>
              <Input type="color" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="theme.backgroundColor"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Background Color</FormLabel>
            <FormControl>
              <Input type="color" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
