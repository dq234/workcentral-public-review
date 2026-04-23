
import { Company } from "../../types";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TIMEZONE_OPTIONS = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Asia/Tokyo",
];

type PreferencesProps = {
  company: Company | null;
};

export const Preferences = ({ company }: PreferencesProps) => {
  return (
    <div>
      <h2 className="text-xl font-semibold">Preferences</h2>
      <p className="text-sm text-muted-foreground">
        Set your company's timezone and other preferences.
      </p>
      <div className="grid gap-4 mt-4">
        <div className="grid gap-2">
          <Label htmlFor="timezone">Timezone</Label>
          <Select name="timezone" defaultValue={company?.timezone || "UTC"}>
            <SelectTrigger>
              <SelectValue placeholder="Select timezone" />
            </SelectTrigger>
            <SelectContent>
              {TIMEZONE_OPTIONS.map((timezone) => (
                <SelectItem key={timezone} value={timezone}>
                  {timezone}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
