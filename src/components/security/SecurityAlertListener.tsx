import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function SecurityAlertListener() {
  useEffect(() => {
    const channel = supabase
      .channel("audit-logs-alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "audit_logs" },
        (payload) => {
          const row: any = payload.new;
          const severity = row?.severity as string | undefined;
          const action = row?.action as string | undefined;

          const isCritical = severity === "high" || severity === "critical";
          const isSecurityAction = [
            "policy_violation",
            "security_access_denied",
            "rls_disabled_table",
          ].includes(action ?? "");

          if (isCritical || isSecurityAction) {
            const title = `Security Alert: ${action ?? "event"}`;
            const description = row?.details ? JSON.stringify(row.details) : "Review in Security Logs";
            toast.error(title, { description });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}
