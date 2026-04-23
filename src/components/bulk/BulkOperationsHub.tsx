import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, RefreshCw, Zap, Upload, Download, Clock, CheckCircle, AlertCircle, Pause, Play } from "lucide-react";
import MassSendingPanel from './MassSendingPanel';
import BulkStatusUpdates from './BulkStatusUpdates';
import BatchProcessingManager from './BatchProcessingManager';

const BulkOperationsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState("mass-send");
  const [importFile, setImportFile] = useState<File | null>(null);

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
    }
  };

  const exportTemplate = (type: 'email' | 'sms' | 'status-update') => {
    const templates = {
      email: [
        { name: 'John Doe', email: 'john@example.com' },
        { name: 'Jane Smith', email: 'jane@example.com' }
      ],
      sms: [
        { name: 'John Doe', phone: '+1234567890' },
        { name: 'Jane Smith', phone: '+0987654321' }
      ],
      'status-update': [
        { id: 'item1', type: 'order', currentStatus: 'pending', newStatus: 'processing' },
        { id: 'item2', type: 'task', currentStatus: 'in_progress', newStatus: 'completed' }
      ]
    };

    const data = templates[type];
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-template.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Enhanced Bulk Operations</h1>
          <p className="text-muted-foreground">Mass operations with advanced features: rate limiting, queue management, retry mechanisms, and result export</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Upload className="h-4 w-4 mr-2" />
            Import Operations
            <input
              type="file"
              accept=".json,.csv"
              onChange={handleImportFile}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </Button>
          <Select onValueChange={(value) => exportTemplate(value as any)}>
            <SelectTrigger className="w-48">
              <Download className="h-4 w-4 mr-2" />
              Export Templates
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="email">Email Template</SelectItem>
              <SelectItem value="sms">SMS Template</SelectItem>
              <SelectItem value="status-update">Status Update Template</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Enhanced Feature Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              <div>
                <p className="font-medium">Rate Limiting</p>
                <p className="text-sm text-muted-foreground">Provider-aware limits</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-500" />
              <div>
                <p className="font-medium">Priority Queues</p>
                <p className="text-sm text-muted-foreground">Urgent/High/Normal/Low</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 text-green-500" />
              <div>
                <p className="font-medium">Auto Retry</p>
                <p className="text-sm text-muted-foreground">Exponential backoff</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Download className="h-5 w-5 text-orange-500" />
              <div>
                <p className="font-medium">Export Results</p>
                <p className="text-sm text-muted-foreground">JSON/CSV reports</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="mass-send" value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 max-w-md mx-auto">
          <TabsTrigger value="mass-send" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Mass Send
          </TabsTrigger>
          <TabsTrigger value="bulk-updates" className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" />
            Bulk Updates
          </TabsTrigger>
          <TabsTrigger value="batch-processing" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Batch Processing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mass-send" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Enhanced Mass Sending Operations
              </CardTitle>
              <CardDescription>
                Send emails and SMS with rate limiting, priority queues, retry mechanisms, and detailed reporting
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MassSendingPanel />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk-updates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5" />
                Enhanced Bulk Status Updates
              </CardTitle>
              <CardDescription>
                Update item statuses with priority processing, automatic retries, and comprehensive logging
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BulkStatusUpdates />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="batch-processing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Enhanced Batch Processing Manager
              </CardTitle>
              <CardDescription>
                Manage complex batch operations with advanced queuing, monitoring, and error handling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BatchProcessingManager />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BulkOperationsHub;