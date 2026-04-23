
import React from "react";
import { Button } from "@/components/ui/button";

interface AuthFooterProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const AuthFooter: React.FC<AuthFooterProps> = ({ activeTab, onTabChange }) => {
  return (
    <p className="text-sm text-muted-foreground">
      {activeTab === "login" ? (
        <>
          Don't have an account?{" "}
          <Button
            variant="link"
            className="p-0 h-auto font-normal"
            onClick={() => onTabChange("register")}
          >
            Sign up
          </Button>
        </>
      ) : (
        <>
          Already have an account?{" "}
          <Button
            variant="link"
            className="p-0 h-auto font-normal"
            onClick={() => onTabChange("login")}
          >
            Log in
          </Button>
        </>
      )}
    </p>
  );
};
