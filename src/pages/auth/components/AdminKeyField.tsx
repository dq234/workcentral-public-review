
import React from "react";
import { FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

interface AdminKeyFieldProps {
  adminKey: string;
  setAdminKey: (key: string) => void;
}

export const AdminKeyField = ({ adminKey, setAdminKey }: AdminKeyFieldProps) => {
  return (
    <div className="mb-4">
      <FormLabel>Admin Key</FormLabel>
      <Input
        type="password"
        value={adminKey}
        onChange={(e) => setAdminKey(e.target.value)}
        placeholder="Enter admin key"
        className="mb-2"
      />
      <p className="text-xs text-muted-foreground">
        An admin key is required for password resets
      </p>
    </div>
  );
};
