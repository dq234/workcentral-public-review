import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { QrCode, Download, Copy, Sparkles, Info } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode';

interface QRCodeData {
  title: string;
  description: string;
  service: string;
  stage: string;
  url: string;
  qrDataUrl: string;
  deploymentLocation: string;
}

const FeedbackQRGenerator = () => {
  const [universalMode, setUniversalMode] = useState(true);
  const [service, setService] = useState('workspace_booking');
  const [stage, setStage] = useState('post_service');
  const [qrCodes, setQrCodes] = useState<QRCodeData[]>([]);

  const baseUrl = window.location.origin;

  const services = [
    { value: 'workspace_booking', label: 'Coworking Space', deployment: 'Coworking desk areas, hot desks' },
    { value: 'meeting_rooms', label: 'Meeting Rooms', deployment: 'Inside meeting rooms (table tents)' },
    { value: 'training_services', label: 'Training Services', deployment: 'Training rooms, workshop areas' },
    { value: 'private_office', label: 'Private Office', deployment: 'Private office areas' },
    { value: 'shared_spaces', label: 'Shared Spaces', deployment: 'Common areas, lounges' },
    { value: 'virtual_office', label: 'Virtual Office', deployment: 'Email signatures, digital channels' }
  ];

  const stages = [
    { value: 'post_service', label: 'After Service' },
    { value: 'post_booking', label: 'After Booking' },
    { value: 'follow_up', label: 'Follow-up' },
    { value: 'retention_check', label: 'Retention Check' }
  ];

  const generateUniversalQRCode = async () => {
    // Generate location-agnostic URL
    const feedbackUrl = `${baseUrl}/feedback?service=${service}&stage=${stage}`;

    try {
      const qrDataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: 400,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      const serviceData = services.find(s => s.value === service)!;
      const stageLabel = stages.find(st => st.value === stage)?.label || stage;

      const newQRCode: QRCodeData = {
        title: `${serviceData.label} Feedback`,
        description: `Universal QR Code - Works at all locations`,
        service: serviceData.label,
        stage: stageLabel,
        url: feedbackUrl,
        qrDataUrl,
        deploymentLocation: serviceData.deployment
      };

      setQrCodes(prev => [...prev, newQRCode]);
      toast.success('Universal QR code generated! Works at all locations.');
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code');
    }
  };

  const generateServiceSet = async () => {
    const allQRCodes: QRCodeData[] = [];

    for (const srv of services) {
      const feedbackUrl = `${baseUrl}/feedback?service=${srv.value}&stage=${stage}`;
      
      try {
        const qrDataUrl = await QRCode.toDataURL(feedbackUrl, {
          width: 400,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });

        const stageLabel = stages.find(st => st.value === stage)?.label || stage;

        allQRCodes.push({
          title: `${srv.label} Feedback`,
          description: 'Universal - All locations',
          service: srv.label,
          stage: stageLabel,
          url: feedbackUrl,
          qrDataUrl,
          deploymentLocation: srv.deployment
        });
      } catch (error) {
        console.error(`Error generating QR for ${srv.label}:`, error);
      }
    }

    setQrCodes(allQRCodes);
    toast.success(`Generated ${allQRCodes.length} universal QR codes!`);
  };

  const downloadQR = (qrCode: QRCodeData) => {
    const link = document.createElement('a');
    link.href = qrCode.qrDataUrl;
    link.download = `feedback-qr-${qrCode.service.replace(/\s/g, '-')}-${qrCode.stage.replace(/\s/g, '-')}.png`;
    link.click();
    toast.success('QR code downloaded!');
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard!');
  };

  const downloadAllAsZip = () => {
    qrCodes.forEach(qr => downloadQR(qr));
    toast.success('All QR codes downloaded!');
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-secondary/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" />
              <div>
                <CardTitle>Smart Universal QR Generator</CardTitle>
                <CardDescription>Generate location-agnostic QR codes that work everywhere</CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-background rounded-lg border">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Label className="text-base font-semibold">Universal Mode</Label>
                <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                  Recommended
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                QR codes without location - users select their hub on the form
              </p>
            </div>
            <Switch checked={universalMode} onCheckedChange={setUniversalMode} />
          </div>

          {!universalMode && (
            <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
              <Info className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-yellow-700">
                Old method: You'll need separate QR codes for each location (96 total). Consider using Universal Mode instead.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Service Type</Label>
              <Select value={service} onValueChange={setService}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {services.map(srv => (
                    <SelectItem key={srv.value} value={srv.value}>
                      {srv.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Feedback Stage</Label>
              <Select value={stage} onValueChange={setStage}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {stages.map(stg => (
                    <SelectItem key={stg.value} value={stg.value}>
                      {stg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={generateUniversalQRCode} className="flex-1">
              <QrCode className="w-4 h-4 mr-2" />
              Generate QR Code
            </Button>
            <Button onClick={generateServiceSet} variant="outline">
              <Sparkles className="w-4 h-4 mr-2" />
              Generate All Services
            </Button>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Benefits of Universal QR Codes
            </h4>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
              <li>✓ Print once, deploy everywhere (all 4+ hubs)</li>
              <li>✓ New locations? No new QR codes needed</li>
              <li>✓ 96 → 6-24 QR codes (95% reduction)</li>
              <li>✓ Address changes? QR codes still work</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {qrCodes.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated QR Codes ({qrCodes.length})</CardTitle>
              <Button onClick={downloadAllAsZip} variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Download All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {qrCodes.map((qr, index) => (
                <Card key={index} className="border-2">
                  <CardContent className="p-4 space-y-3">
                    <div className="bg-white p-4 rounded-lg">
                      <img 
                        src={qr.qrDataUrl} 
                        alt={qr.title}
                        className="w-full h-auto"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-semibold text-foreground">{qr.title}</h3>
                      <p className="text-xs text-muted-foreground">{qr.description}</p>
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="secondary">{qr.service}</Badge>
                        <Badge variant="outline">{qr.stage}</Badge>
                      </div>
                      
                      <div className="p-2 bg-blue-50 dark:bg-blue-950/20 rounded text-xs">
                        <span className="font-medium text-blue-900 dark:text-blue-100">Deploy at:</span>
                        <p className="text-blue-700 dark:text-blue-300 mt-1">{qr.deploymentLocation}</p>
                      </div>
                      
                      <div className="text-xs text-muted-foreground break-all bg-muted p-2 rounded font-mono">
                        {qr.url}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        onClick={() => downloadQR(qr)} 
                        size="sm" 
                        className="flex-1"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                      <Button 
                        onClick={() => copyUrl(qr.url)} 
                        variant="outline" 
                        size="sm"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FeedbackQRGenerator;
