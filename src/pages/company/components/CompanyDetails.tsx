
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Company } from "../types";
import { BasicInformation } from "./form/BasicInformation";
import { ContactInformation } from "./form/ContactInformation";
import { Preferences } from "./form/Preferences";

type CompanyDetailsProps = {
  company: Company | null;
};

export const CompanyDetails = ({ company }: CompanyDetailsProps) => {
  const queryClient = useQueryClient();

  const updateCompany = useMutation({
    mutationFn: async (formData: any) => {
      const { error } = await supabase
        .from("companies")
        .update(formData)
        .eq("id", company?.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["company"] });
      toast.success("Company settings updated successfully");
    },
    onError: (error) => {
      toast.error("Failed to update company settings");
      console.error("Error updating company:", error);
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    updateCompany.mutate(data);
  };

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <BasicInformation company={company} />
        <Separator />
        <ContactInformation company={company} />
        <Separator />
        <Preferences company={company} />
        <div className="flex justify-end">
          <Button type="submit" disabled={updateCompany.isPending}>
            {updateCompany.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Save Changes
          </Button>
        </div>
      </form>
    </Card>
  );
};
