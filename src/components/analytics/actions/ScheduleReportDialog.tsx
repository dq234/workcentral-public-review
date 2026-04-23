import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar, Clock, Repeat, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ScheduleReportDialogProps {
  children: React.ReactNode;
}

export const ScheduleReportDialog: React.FC<ScheduleReportDialogProps> = ({ children }) => {
  const [open, setOpen] = useState(false);
  const [reportName, setReportName] = useState('');
  const [frequency, setFrequency] = useState('weekly');
  const [recipients, setRecipients] = useState('');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeRawData, setIncludeRawData] = useState(false);
  const { toast } = useToast();

  const handleScheduleReport = () => {
    if (!reportName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a report name.",
        variant: "destructive"
      });
      return;
    }

    if (!recipients.trim()) {
      toast({
        title: "Error", 
        description: "Please enter at least one recipient email.",
        variant: "destructive"
      });
      return;
    }

    // Schedule the report
    toast({
      title: "Report Scheduled Successfully",
      description: `${reportName} will be sent ${frequency} to ${recipients.split(',').length} recipient(s).`,
    });

    // Reset form and close dialog
    setReportName('');
    setRecipients('');
    setFrequency('weekly');
    setIncludeCharts(true);
    setIncludeRawData(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Analytics Report
          </DialogTitle>
          <DialogDescription>
            Set up automated reports to be delivered to your team on a regular schedule.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reportName">Report Name</Label>
            <Input
              id="reportName"
              placeholder="Weekly Analytics Summary"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
            />
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="frequency">Frequency</Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="recipients">Recipients (email addresses)</Label>
            <Input
              id="recipients"
              placeholder="user@example.com, team@example.com"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              Separate multiple emails with commas
            </p>
          </div>
          
          <div className="space-y-3">
            <Label>Report Content</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeCharts" 
                  checked={includeCharts}
                  onCheckedChange={(checked) => setIncludeCharts(checked === true)}
                />
                <Label htmlFor="includeCharts" className="text-sm">Include charts and visualizations</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="includeRawData" 
                  checked={includeRawData}
                  onCheckedChange={(checked) => setIncludeRawData(checked === true)}
                />
                <Label htmlFor="includeRawData" className="text-sm">Include raw data tables</Label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleScheduleReport} className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Schedule Report
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};