
import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const GeneralSettingsTab: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>General Settings</CardTitle>
        <CardDescription>
          Configure your marketing tool preferences and defaults
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="company-name">Company Name</Label>
          <Input id="company-name" defaultValue="Acme Inc." />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="brand-color">Brand Color</Label>
          <div className="flex gap-2">
            <Input 
              id="brand-color" 
              type="color" 
              defaultValue="#4f46e5" 
              className="w-16 h-9" 
            />
            <Input id="brand-color-hex" defaultValue="#4f46e5" className="flex-1" />
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="timezone">Default Timezone</Label>
          <Select defaultValue="america-new_york">
            <SelectTrigger id="timezone">
              <SelectValue placeholder="Select timezone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="america-new_york">America/New York (EDT)</SelectItem>
              <SelectItem value="america-chicago">America/Chicago (CDT)</SelectItem>
              <SelectItem value="america-denver">America/Denver (MDT)</SelectItem>
              <SelectItem value="america-los_angeles">America/Los Angeles (PDT)</SelectItem>
              <SelectItem value="europe-london">Europe/London (BST)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="default-email">Default From Email</Label>
          <Input id="default-email" type="email" defaultValue="marketing@acmeinc.com" />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="email-signature">Default Email Signature</Label>
          <Textarea 
            id="email-signature" 
            rows={3}
            defaultValue="Acme Inc. Marketing Team&#10;www.acmeinc.com&#10;1-800-555-1234"
          />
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

export default GeneralSettingsTab;
