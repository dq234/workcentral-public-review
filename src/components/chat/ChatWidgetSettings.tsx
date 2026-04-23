
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { ChatWidgetSettings } from "@/types/chat";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { ThemeSettings } from "./settings/ThemeSettings";
import { GeneralSettings } from "./settings/GeneralSettings";

const defaultSettings: ChatWidgetSettings = {
  theme: {
    primaryColor: "#3b82f6",
    secondaryColor: "#1f2937",
    textColor: "#ffffff",
    backgroundColor: "#ffffff",
  },
  position: "bottom-right",
  welcomeMessage: "Hi! How can we help you today?",
  offlineMessage: "We're currently offline. Leave a message and we'll get back to you!",
  displayName: "Chat Support",
  enabled: true,
};

export function ChatWidgetSettings() {
  const [settings, setSettings] = useState<ChatWidgetSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);

  const form = useForm<ChatWidgetSettings>({
    defaultValues: settings,
    mode: "onChange",
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data: company } = await supabase
          .from("companies")
          .select("chat_widget_settings")
          .single();

        if (company?.chat_widget_settings) {
          const parsedSettings = company.chat_widget_settings as Record<string, any>;
          
          if (isValidChatWidgetSettings(parsedSettings)) {
            setSettings(parsedSettings);
            form.reset(parsedSettings);
          } else {
            console.warn("Invalid chat widget settings format", parsedSettings);
          }
        }
      } catch (error) {
        console.error("Error loading settings:", error);
        toast.error("Failed to load chat widget settings");
      }
    };

    loadSettings();
  }, [form]);

  const isValidChatWidgetSettings = (settings: unknown): settings is ChatWidgetSettings => {
    if (typeof settings !== 'object' || !settings) return false;
    const s = settings as any;
    return (
      typeof s.theme === 'object' &&
      typeof s.theme.primaryColor === 'string' &&
      typeof s.theme.secondaryColor === 'string' &&
      typeof s.theme.textColor === 'string' &&
      typeof s.theme.backgroundColor === 'string' &&
      (s.position === 'bottom-right' || s.position === 'bottom-left') &&
      typeof s.welcomeMessage === 'string' &&
      typeof s.offlineMessage === 'string' &&
      typeof s.displayName === 'string' &&
      typeof s.enabled === 'boolean'
    );
  };

  const handleSave = async (values: ChatWidgetSettings) => {
    setLoading(true);
    try {
      const user = await supabase.auth.getUser();
      const settingsJson: Record<string, any> = {
        theme: values.theme,
        position: values.position,
        welcomeMessage: values.welcomeMessage,
        offlineMessage: values.offlineMessage,
        displayName: values.displayName,
        enabled: values.enabled
      };

      const { error } = await supabase
        .from("companies")
        .update({
          chat_widget_settings: settingsJson
        })
        .eq("id", user.data.user?.id);

      if (error) throw error;

      setSettings(values);
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error("Error saving settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSave)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ThemeSettings form={form} />
          <GeneralSettings form={form} />
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </Form>
  );
}
