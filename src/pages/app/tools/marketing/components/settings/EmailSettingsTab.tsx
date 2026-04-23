
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Save } from "lucide-react";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const EmailSettingsTab: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Email Marketing Settings</CardTitle>
        <CardDescription>
          Configure your email marketing provider and default settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email-provider">Email Provider</Label>
          <Select defaultValue="mailchimp">
            <SelectTrigger id="email-provider">
              <SelectValue placeholder="Select provider" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mailchimp">Mailchimp</SelectItem>
              <SelectItem value="sendgrid">SendGrid</SelectItem>
              <SelectItem value="mailerlite">MailerLite</SelectItem>
              <SelectItem value="sendinblue">Sendinblue</SelectItem>
              <SelectItem value="custom">Custom SMTP</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="api-key">API Key</Label>
          <Input id="api-key" type="password" value="••••••••••••••••••••••" />
        </div>
        
        <Separator className="my-4" />
        
        <div className="space-y-2">
          <Label htmlFor="default-list">Default Recipient List</Label>
          <Select defaultValue="main-subscribers">
            <SelectTrigger id="default-list">
              <SelectValue placeholder="Select list" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="main-subscribers">Main Subscribers</SelectItem>
              <SelectItem value="newsletter">Newsletter Subscribers</SelectItem>
              <SelectItem value="leads">Leads</SelectItem>
              <SelectItem value="customers">Customers</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2 mt-4">
          <h4 className="text-sm font-medium mb-2">Sending Preferences</h4>
          <div className="flex items-center justify-between py-2">
            <div>
              <Label className="font-normal">Send test email before campaigns</Label>
              <p className="text-sm text-muted-foreground">
                Always send a test email before launching a campaign
              </p>
            </div>
            <Switch checked />
          </div>
          
          <div className="flex items-center justify-between py-2">
            <div>
              <Label className="font-normal">Campaign performance notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive email notifications about campaign performance
              </p>
            </div>
            <Switch checked />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end space-x-2">
        <Button variant="outline">Cancel</Button>
        <Button>
          <Save className="h-4 w-4 mr-2" /> Save Settings
        </Button>
      </CardFooter>
    </Card>
  );
};

export default EmailSettingsTab;
