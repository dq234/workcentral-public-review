
import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const inviteSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  role: z.enum(["admin", "member"], {
    required_error: "Please select a role",
  }),
});

interface InviteFormProps {
  onAddInvite: (email: string, role: "admin" | "member") => void;
  isSubmitting: boolean;
}

export const InviteForm = ({ onAddInvite, isSubmitting }: InviteFormProps) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [error, setError] = useState<string | null>(null);

  const validateAndAddInvite = () => {
    setError(null);
    
    try {
      const validatedData = inviteSchema.parse({ email, role });
      onAddInvite(validatedData.email, validatedData.role);
      setEmail("");
      setRole("member");
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      } else {
        setError("Invalid input");
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="Enter email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1"
          disabled={isSubmitting}
        />
        <div className="relative">
          <Select 
            value={role} 
            onValueChange={(value: "admin" | "member") => setRole(value)}
            disabled={isSubmitting}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute right-8 top-2 h-4 w-4"
                >
                  <HelpCircle className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="max-w-xs space-y-2 p-1">
                  <div>
                    <span className="font-semibold">Admin:</span> Can manage team, billing, and workspace settings
                  </div>
                  <div>
                    <span className="font-semibold">Member:</span> Can collaborate on workspace content and tasks
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Button 
          onClick={validateAndAddInvite}
          disabled={isSubmitting}
        >
          Add
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-md bg-muted p-3">
        <h4 className="font-medium mb-1">Role information:</h4>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li><span className="font-medium text-foreground">Admin:</span> Full access to manage workspace, team, and billing</li>
          <li><span className="font-medium text-foreground">Member:</span> Can access workspace content and collaborate on tasks</li>
        </ul>
      </div>
    </div>
  );
};
