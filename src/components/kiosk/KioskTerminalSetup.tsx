import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Monitor, MapPin, Palette } from 'lucide-react';
import { WorkspaceSelector } from '@/components/visitor/WorkspaceSelector';
import { KioskTerminal } from '@/hooks/useKioskLocation';

interface KioskTerminalSetupProps {
  onComplete: (terminal: KioskTerminal) => void;
}

export const KioskTerminalSetup: React.FC<KioskTerminalSetupProps> = ({ onComplete }) => {
  const [step, setStep] = useState<'location' | 'terminal'>('location');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [terminalName, setTerminalName] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('Welcome to our workspace!');

  const handleLocationSelect = (locationId: string) => {
    setSelectedLocationId(locationId);
    setStep('terminal');
  };

  const handleComplete = () => {
    const terminal: KioskTerminal = {
      id: `terminal_${Date.now()}`,
      locationId: selectedLocationId,
      terminalName: terminalName || 'Main Kiosk',
      branding: {
        welcomeMessage
      }
    };

    onComplete(terminal);
  };

  if (step === 'location') {
    return <WorkspaceSelector onWorkspaceSelect={handleLocationSelect} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <Monitor className="h-8 w-8" />
            <div>
              <CardTitle className="text-2xl">Configure Kiosk Terminal</CardTitle>
              <p className="text-blue-100 text-sm mt-1">
                Set up this kiosk terminal
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">Location Selected</p>
              <p className="text-sm text-blue-700">
                This kiosk is assigned to the selected workspace location
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="terminal-name">Terminal Name</Label>
              <Input
                id="terminal-name"
                placeholder="e.g., Main Entrance Kiosk, Reception Desk"
                value={terminalName}
                onChange={(e) => setTerminalName(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Helps identify this specific kiosk terminal
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="welcome-message">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4" />
                  Welcome Message
                </div>
              </Label>
              <Input
                id="welcome-message"
                placeholder="Welcome to our workspace!"
                value={welcomeMessage}
                onChange={(e) => setWelcomeMessage(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Custom greeting shown to visitors
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('location')} className="flex-1">
              Back
            </Button>
            <Button 
              onClick={handleComplete} 
              className="flex-1"
              disabled={!terminalName.trim()}
            >
              Complete Setup
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
