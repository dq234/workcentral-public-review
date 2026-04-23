
import { Company } from "../../types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type ContactInformationProps = {
  company: Company | null;
};

export const ContactInformation = ({ company }: ContactInformationProps) => {
  return (
    <div>
      <h2 className="text-xl font-semibold">Contact Information</h2>
      <p className="text-sm text-muted-foreground">
        How can others reach your company?
      </p>
      <div className="grid gap-4 mt-4">
        <div className="grid gap-2">
          <Label htmlFor="address">Address</Label>
          <Input
            id="address"
            name="address"
            defaultValue={company?.address || ""}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            defaultValue={company?.phone || ""}
          />
        </div>
      </div>
    </div>
  );
};
