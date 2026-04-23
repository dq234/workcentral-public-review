
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { AuthFormData } from "../validation/authSchema";

interface EmailFieldProps {
  form: UseFormReturn<AuthFormData>;
  isSubmitting: boolean;
}

export const EmailField = ({ form, isSubmitting }: EmailFieldProps) => {
  return (
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input
              {...field}
              type="email"
              placeholder="name@example.com"
              disabled={isSubmitting}
              autoComplete="email"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
