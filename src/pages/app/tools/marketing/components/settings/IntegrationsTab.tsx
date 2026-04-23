
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshCw, ArrowRight, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const IntegrationsTab: React.FC = () => {
  const [crmApiKey, setCrmApiKey] = useState('');
  const [zapierWebhook, setZapierWebhook] = useState('');
  const [analyticsId, setAnalyticsId] = useState('');
  const [paymentApiKey, setPaymentApiKey] = useState('');
  
  const [crmConnected, setCrmConnected] = useState(false);
  const [zapierConnected, setZapierConnected] = useState(false);
  const [analyticsConnected, setAnalyticsConnected] = useState(true);
  const [paymentConnected, setPaymentConnected] = useState(false);
  
  const handleCRMConnect = () => {
    if (!crmApiKey) {
      toast.error('Please enter API key');
      return;
    }
    
    setCrmConnected(true);
    toast.success('CRM connected successfully');
  };
  
  const handleZapierConnect = () => {
    if (!zapierWebhook) {
      toast.error('Please enter Zapier webhook URL');
      return;
    }
    
    setZapierConnected(true);
    toast.success('Zapier connected successfully');
  };
  
  const handlePaymentConnect = () => {
    if (!paymentApiKey) {
      toast.error('Please enter API key');
      return;
    }
    
    setPaymentConnected(true);
    toast.success('Payment processor connected successfully');
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Integrations</CardTitle>
        <CardDescription>
          Connect third-party services to enhance your marketing capabilities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-6">
          <div className="flex items-center justify-between py-3 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-full bg-purple-100">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-600"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" /></svg>
              </div>
              <div>
                <h4 className="font-medium">Analytics</h4>
                <p className="text-sm text-muted-foreground">Google Analytics</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800 mr-2">Connected</Badge>
              <Button variant="outline" size="sm">
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" /> Sync
              </Button>
            </div>
          </div>
          
          <div className="py-3 border-b space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                </div>
                <div>
                  <h4 className="font-medium">CRM</h4>
                  <p className="text-sm text-muted-foreground">{crmConnected ? 'Connected' : 'Not connected'}</p>
                </div>
              </div>
              <div>
                {crmConnected ? (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800 mr-2">
                      <Check className="h-3 w-3 mr-1" /> Connected
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setCrmConnected(false)}>Disconnect</Button>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => handleCRMConnect()}>Connect</Button>
                )}
              </div>
            </div>
            
            {!crmConnected && (
              <div className="grid gap-2 p-3 bg-gray-50 rounded-md">
                <Label htmlFor="crm-api-key">CRM API Key</Label>
                <div className="flex gap-2">
                  <Input 
                    id="crm-api-key" 
                    value={crmApiKey} 
                    onChange={(e) => setCrmApiKey(e.target.value)} 
                    placeholder="Enter your WorkCentral CRM API key"
                  />
                  <Button onClick={handleCRMConnect} size="sm">
                    Connect <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Connect to WorkCentral CRM to sync leads and contacts
                </p>
              </div>
            )}
          </div>
          
          <div className="py-3 border-b space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-orange-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-orange-600"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /></svg>
                </div>
                <div>
                  <h4 className="font-medium">Zapier</h4>
                  <p className="text-sm text-muted-foreground">{zapierConnected ? 'Connected' : 'Not connected'}</p>
                </div>
              </div>
              <div>
                {zapierConnected ? (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800 mr-2">
                      <Check className="h-3 w-3 mr-1" /> Connected
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setZapierConnected(false)}>Disconnect</Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => handleZapierConnect()}>Connect</Button>
                )}
              </div>
            </div>
            
            {!zapierConnected && (
              <div className="grid gap-2 p-3 bg-gray-50 rounded-md">
                <Label htmlFor="zapier-webhook">Zapier Webhook URL</Label>
                <div className="flex gap-2">
                  <Input 
                    id="zapier-webhook" 
                    value={zapierWebhook} 
                    onChange={(e) => setZapierWebhook(e.target.value)} 
                    placeholder="Enter your Zapier webhook URL"
                  />
                  <Button onClick={handleZapierConnect} size="sm">
                    Connect <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Connect Zapier to automate workflows between apps
                </p>
              </div>
            )}
          </div>
          
          <div className="py-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-full bg-green-100">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" /><path d="M3 5v14a2 2 0 0 0 2 2h16v-5" /><path d="M18 12a2 2 0 0 0 0 4h4v-4Z" /></svg>
                </div>
                <div>
                  <h4 className="font-medium">Payment Processor</h4>
                  <p className="text-sm text-muted-foreground">{paymentConnected ? 'Connected' : 'Not connected'}</p>
                </div>
              </div>
              <div>
                {paymentConnected ? (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-100 text-green-800 mr-2">
                      <Check className="h-3 w-3 mr-1" /> Connected
                    </Badge>
                    <Button variant="outline" size="sm" onClick={() => setPaymentConnected(false)}>Disconnect</Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={() => handlePaymentConnect()}>Connect</Button>
                )}
              </div>
            </div>
            
            {!paymentConnected && (
              <div className="grid gap-2 p-3 bg-gray-50 rounded-md">
                <Label htmlFor="payment-api-key">Payment API Key</Label>
                <div className="flex gap-2">
                  <Input 
                    id="payment-api-key" 
                    value={paymentApiKey} 
                    onChange={(e) => setPaymentApiKey(e.target.value)} 
                    placeholder="Enter your payment processor API key"
                  />
                  <Button onClick={handlePaymentConnect} size="sm">
                    Connect <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Connect a payment processor to handle transactions
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default IntegrationsTab;
