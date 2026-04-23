import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Shield, AlertTriangle, Lock, Eye } from "lucide-react";

export function EnhancedSecurityMonitor() {
  useEffect(() => {
    // Enhanced security monitoring with audit logging
    const monitorSecurityEvents = async () => {
      try {
        // Log security monitoring initialization - using analytics_events instead
        await supabase.from('analytics_events').insert({
          event_type: 'security_monitor_init',
          event_data: {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            severity: 'info'
          }
        });

        // Monitor suspicious activities
        const detectSuspiciousActivity = () => {
          // Check for rapid navigation patterns
          let navigationCount = 0;
          const navigationWindow = 60000; // 1 minute
          
          const resetNavigationCount = () => {
            navigationCount = 0;
          };

          window.addEventListener('beforeunload', () => {
            navigationCount++;
            
            if (navigationCount > 20) {
              supabase.from('analytics_events').insert({
                event_type: 'suspicious_navigation_pattern',
                event_data: {
                  navigationCount,
                  timeWindow: navigationWindow,
                  timestamp: new Date().toISOString(),
                  severity: 'warning'
                }
              });
            }
          });

          setInterval(resetNavigationCount, navigationWindow);
        };

        detectSuspiciousActivity();

        // Monitor console access (potential developer tools usage)
        const originalLog = console.log;
        console.log = (...args) => {
          if (args.some(arg => typeof arg === 'string' && arg.includes('script') || arg.includes('eval'))) {
            supabase.from('analytics_events').insert({
              event_type: 'potential_console_injection',
              event_data: {
                consoleArgs: args.map(arg => String(arg)).slice(0, 3),
                timestamp: new Date().toISOString(),
                severity: 'warning'
              }
            });
          }
          originalLog.apply(console, args);
        };

        // Monitor storage access patterns
        const monitorStorageAccess = () => {
          const originalSetItem = localStorage.setItem;
          localStorage.setItem = function(key: string, value: string) {
            if (key.includes('token') || key.includes('session') || key.includes('auth')) {
              supabase.from('analytics_events').insert({
                event_type: 'sensitive_storage_access',
                event_data: {
                  key,
                  operation: 'setItem',
                  timestamp: new Date().toISOString(),
                  severity: 'info'
                }
              });
            }
            return originalSetItem.call(this, key, value);
          };
        };

        monitorStorageAccess();

      } catch (error) {
        console.warn('Security monitoring initialization failed:', error);
      }
    };

    // Real-time security alerts
    const channel = supabase
      .channel("enhanced-security-alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "audit_logs" },
        (payload) => {
          const row: any = payload.new;
          const severity = row?.severity as string | undefined;
          const action = row?.action as string | undefined;

          // Enhanced alert criteria
          const isCritical = severity === 'critical';
          const isHighSeverity = severity === 'high';
          const isSecurityAction = [
            'policy_violation',
            'security_access_denied',
            'rls_disabled_table',
            'suspicious_navigation_pattern',
            'potential_console_injection',
            'privilege_escalation_attempt',
            'unauthorized_data_access'
          ].includes(action ?? "");

          if (isCritical) {
            toast.error(`🚨 Critical Security Alert: ${action}`, {
              description: `Immediate attention required: ${row?.details ? JSON.stringify(row.details) : 'Check security logs'}`,
              duration: 10000,
              action: {
                label: "View Details",
                onClick: () => {
                  console.log('Security Alert Details:', row);
                }
              }
            });
          } else if (isHighSeverity || isSecurityAction) {
            toast.warning(`⚠️ Security Alert: ${action}`, {
              description: row?.details ? JSON.stringify(row.details).slice(0, 100) : "Review in Security Logs",
              duration: 7000,
              action: {
                label: "Dismiss",
                onClick: () => {}
              }
            });
          }
        }
      )
      .subscribe();

    monitorSecurityEvents();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}