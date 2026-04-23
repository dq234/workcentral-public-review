import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  MessageCircle, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Smartphone,
  QrCode,
  Link,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';

interface WhatsAppIntegrationProps {
  isConnected: boolean;
  onConnect: () => void;
  isLoading?: boolean;
}

const WhatsAppIntegration: React.FC<WhatsAppIntegrationProps> = ({
  isConnected,
  onConnect,
  isLoading = false
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showQR, setShowQR] = useState(false);

  const handlePhoneSubmit = () => {
    if (!phoneNumber.trim()) {
      toast.error("Please enter your phone number");
      return;
    }
    
    // Simulate phone verification
    setShowQR(true);
    toast.success("Verification code sent to " + phoneNumber);
  };

  const connectWithQR = () => {
    onConnect();
    setShowQR(false);
  };

  if (isConnected) {
    return (
      <Card className="premium-card border-green-200 bg-green-50/50 dark:bg-green-900/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-400">
            <CheckCircle className="h-5 w-5" />
            WhatsApp Connected
          </CardTitle>
          <CardDescription>
            Your AI assistant is active and monitoring your WhatsApp messages
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Shield className="h-5 w-5 text-green-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">End-to-End Encryption</p>
                <p className="text-xs text-muted-foreground">Your messages are secure and private</p>
              </div>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Active
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <MessageCircle className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                <p className="text-xs font-medium">Messages Today</p>
                <p className="text-lg font-bold text-blue-600">24</p>
              </div>
              <div className="text-center p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                <Settings className="h-5 w-5 mx-auto mb-1 text-purple-500" />
                <p className="text-xs font-medium">Auto Responses</p>
                <p className="text-lg font-bold text-purple-600">8</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Quick Actions</h4>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <MessageCircle className="h-3 w-3 mr-1" />
                  View Chat
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Settings className="h-3 w-3 mr-1" />
                  Settings
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="premium-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-primary" />
          Connect WhatsApp
        </CardTitle>
        <CardDescription>
          Connect your WhatsApp to enable AI-powered message assistance
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!showQR ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <Shield className="h-4 w-4 text-blue-500" />
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Your privacy is protected. We never store your messages.
              </p>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Phone Number</label>
                <div className="flex gap-2 mt-1">
                  <Input
                    placeholder="+1 (555) 123-4567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="premium-input"
                  />
                  <Button onClick={handlePhoneSubmit} className="premium-button">
                    Verify
                  </Button>
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-3">Or</p>
                <Button 
                  variant="outline" 
                  onClick={() => setShowQR(true)}
                  className="w-full"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  Scan QR Code
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-48 h-48 mx-auto bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center mb-4">
                <QrCode className="h-24 w-24 text-gray-400" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Scan this QR code with your WhatsApp to connect
              </p>
              <div className="space-y-2">
                <Button 
                  onClick={connectWithQR} 
                  disabled={isLoading}
                  className="premium-button w-full"
                >
                  {isLoading ? "Connecting..." : "I've Scanned the Code"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowQR(false)}
                  className="w-full"
                >
                  Back to Phone Verification
                </Button>
              </div>
            </div>
          </div>
        )}
        
        <div className="mt-6 pt-4 border-t">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5" />
            <div className="text-xs text-muted-foreground">
              <p>By connecting WhatsApp, you agree to:</p>
              <ul className="list-disc list-inside mt-1 space-y-1">
                <li>Allow the AI to read and respond to messages</li>
                <li>Automated responses during off-hours</li>
                <li>Data processing for improving AI accuracy</li>
              </ul>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default WhatsAppIntegration;