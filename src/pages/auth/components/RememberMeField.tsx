
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { UseFormReturn } from "react-hook-form";
import { AuthFormData } from "../validation/authSchema";

interface RememberMeFieldProps {
  form: UseFormReturn<AuthFormData>;
}

export const RememberMeField = ({ form }: RememberMeFieldProps) => {
  return (
    <FormField
      control={form.control}
      name="rememberMe"
      render={({ field }) => (
        <FormItem className="flex items-center space-x-2">
          <FormControl>
            <input
              type="checkbox"
              checked={field.value}
              onChange={field.onChange}
              className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
          </FormControl>
          <FormLabel className="text-sm font-normal">Remember me</FormLabel>
        </FormItem>
      )}
    />
  );
};
