/**
 * Coworking Check-In Page
 * Route: /app/coworking/check-in
 * Generate QR code or numeric code for check-in
 * 
 * Enhancement 5: Regenerate button disabled temporarily after generation
 * Enhancement 6: Clipboard copy wrapped in try/catch
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowLeft,
  Clock,
  Loader2,
  MapPin,
  QrCode,
  RefreshCcw,
  Hash,
  CheckCircle,
  XCircle,
  History,
  Copy
} from 'lucide-react';
import { useCoworkingAccess } from '@/hooks/coworking/useCoworkingAccess';
import { useCoworkingCheckins } from '@/hooks/coworking/useCoworkingCheckins';
import QRCode from 'qrcode';
import { toast } from 'sonner';

const CountdownTimer = ({ expiresAt, onExpire }: { expiresAt: string; onExpire: () => void }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const expires = new Date(expiresAt);
      const diff = expires.getTime() - now.getTime();

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft('Expired');
        onExpire();
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  return (
    <div className={`flex items-center gap-2 ${isExpired ? 'text-destructive' : 'text-muted-foreground'}`}>
      <Clock className="h-4 w-4" />
      <span className="font-mono text-lg">{timeLeft}</span>
    </div>
  );
};

const QRCodeDisplay = ({ payload }: { payload: string }) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    const generateQR = async () => {
      try {
        const url = await QRCode.toDataURL(payload, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#ffffff'
          }
        });
        setQrDataUrl(url);
      } catch (error) {
        console.error('QR generation failed:', error);
      }
    };
    generateQR();
  }, [payload]);

  if (!qrDataUrl) {
    return (
      <div className="w-64 h-64 bg-muted rounded-xl flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <img 
      src={qrDataUrl} 
      alt="Check-in QR Code" 
      className="w-64 h-64 rounded-xl shadow-lg"
    />
  );
};

// Enhancement 6: Safe clipboard copy with try/catch
const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success('Code copied to clipboard!');
    return true;
  } catch (error) {
    console.error('Clipboard copy failed:', error);
    toast.error('Failed to copy. Please copy manually: ' + text);
    return false;
  }
};

const CoworkingCheckInPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasActiveAccess, activePass, activeMembership, isLoading: isLoadingAccess } = useCoworkingAccess();
  const { 
    activeToken, 
    createToken, 
    isCreatingToken, 
    clearToken,
    recentCheckins,
    isLoadingHistory,
    // Enhancement 5: Cooldown state
    isRegenerateDisabled,
    getRegenerateCooldownSeconds
  } = useCoworkingCheckins();

  const [method, setMethod] = useState<'qr' | 'code'>('qr');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  // Enhancement 5: Force re-render for cooldown countdown
  const [, setTick] = useState(0);

  // Enhancement 5: Update cooldown display every second
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Get available locations from active access
  const availableLocations = React.useMemo(() => {
    const locations: { id: string; name: string }[] = [];
    
    if (activePass?.location) {
      const loc = activePass.location as any;
      if (loc.id && !locations.find(l => l.id === loc.id)) {
        locations.push({ id: loc.id, name: loc.name });
      }
    }
    
    if (activeMembership?.location) {
      const loc = activeMembership.location as any;
      if (loc.id && !locations.find(l => l.id === loc.id)) {
        locations.push({ id: loc.id, name: loc.name });
      }
    }
    
    return locations;
  }, [activePass, activeMembership]);

  // Auto-select first location
  useEffect(() => {
    if (availableLocations.length > 0 && !selectedLocationId) {
      setSelectedLocationId(availableLocations[0].id);
    }
  }, [availableLocations, selectedLocationId]);

  const handleGenerateCode = async () => {
    if (!selectedLocationId) return;
    // Enhancement 5: Client-side check (server also enforces)
    if (isRegenerateDisabled()) {
      toast.info(`Please wait ${getRegenerateCooldownSeconds()} seconds before regenerating`);
      return;
    }
    await createToken({ locationId: selectedLocationId, method });
  };

  const handleExpire = () => {
    clearToken();
  };

  // Enhancement 6: Copy code handler with try/catch
  const handleCopyCode = () => {
    if (activeToken?.checkinCode) {
      copyToClipboard(activeToken.checkinCode);
    }
  };

  if (isLoadingAccess) {
    return (
      <div className="min-h-screen bg-background p-4">
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-64 w-full rounded-xl mb-4" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    );
  }

  if (!hasActiveAccess) {
    return (
      <div className="min-h-screen bg-background p-4">
        <Helmet>
          <title>Check In | WorkCentral</title>
        </Helmet>
        
        <Link to="/app/coworking">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>

        <Card className="border-0 shadow-lg text-center">
          <CardContent className="py-12">
            <XCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-bold mb-2">No Active Access</h2>
            <p className="text-muted-foreground mb-6">
              You need an active pass or membership to check in.
            </p>
            <Link to="/services/coworking">
              <Button>Get Access</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Check In | WorkCentral</title>
        <meta name="description" content="Check in to your coworking space" />
      </Helmet>

      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/app/coworking">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <h1 className="text-lg font-bold">Check In</h1>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Location Selector */}
          {availableLocations.length > 1 && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Location</label>
              <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {availableLocations.map((loc) => (
                    <SelectItem key={loc.id} value={loc.id}>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {loc.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Active Token Display */}
          {activeToken && (
            <Card className="border-0 shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/80 p-3 text-primary-foreground">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm font-medium">{activeToken.locationName}</span>
                  </div>
                  <CountdownTimer 
                    expiresAt={activeToken.expiresAt} 
                    onExpire={handleExpire}
                  />
                </div>
              </div>
              
              <CardContent className="p-6 flex flex-col items-center">
                {activeToken.method === 'qr' ? (
                  <QRCodeDisplay payload={activeToken.qrPayload} />
                ) : (
                  <div className="py-8">
                    <p className="text-sm text-muted-foreground mb-2 text-center">
                      Show this code to reception
                    </p>
                    <div className="bg-muted rounded-xl px-8 py-6">
                      <p className="text-4xl font-mono font-bold tracking-widest text-center">
                        {activeToken.checkinCode}
                      </p>
                    </div>
                  </div>
                )}

                <p className="text-sm text-muted-foreground mt-4 text-center">
                  {activeToken.method === 'qr' 
                    ? 'Scan this code at the kiosk or reception'
                    : 'Tell this code to reception'}
                </p>

                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={handleGenerateCode}
                  disabled={isCreatingToken || isRegenerateDisabled()}
                >
                  {isRegenerateDisabled() ? (
                    <>
                      <Clock className="h-4 w-4 mr-2" />
                      Wait {getRegenerateCooldownSeconds()}s
                    </>
                  ) : (
                    <>
                      <RefreshCcw className="h-4 w-4 mr-2" />
                      Generate New Code
                    </>
                  )}
                </Button>
                
                {/* Enhancement 6: Copy code button */}
                {activeToken.method === 'code' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2"
                    onClick={handleCopyCode}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Code
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Generate Token UI */}
          {!activeToken && (
            <Card className="border-0 shadow-lg">
              <CardHeader className="text-center">
                <CardTitle>Generate Check-in Code</CardTitle>
                <CardDescription>
                  Choose how you want to check in
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs value={method} onValueChange={(v) => setMethod(v as 'qr' | 'code')}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="qr" className="gap-2">
                      <QrCode className="h-4 w-4" />
                      QR Code
                    </TabsTrigger>
                    <TabsTrigger value="code" className="gap-2">
                      <Hash className="h-4 w-4" />
                      Numeric
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="py-8 flex flex-col items-center">
                  <div className="w-48 h-48 bg-muted rounded-xl flex items-center justify-center mb-4">
                    {method === 'qr' ? (
                      <QrCode className="h-20 w-20 text-muted-foreground/50" />
                    ) : (
                      <Hash className="h-20 w-20 text-muted-foreground/50" />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground text-center">
                    {method === 'qr' 
                      ? 'Tap below to generate a QR code'
                      : 'Tap below to generate a check-in code'}
                  </p>
                </div>

                <Button 
                  size="lg" 
                  className="w-full h-14 text-base"
                  onClick={handleGenerateCode}
                  disabled={isCreatingToken || !selectedLocationId}
                >
                  {isCreatingToken ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      {method === 'qr' ? <QrCode className="h-5 w-5 mr-2" /> : <Hash className="h-5 w-5 mr-2" />}
                      Generate {method === 'qr' ? 'QR Code' : 'Check-in Code'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Recent Check-ins */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <History className="h-4 w-4 text-primary" />
                Recent Check-ins
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingHistory ? (
                <div className="space-y-2">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : recentCheckins.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No check-ins yet
                </p>
              ) : (
                <div className="space-y-2">
                  {recentCheckins.map((checkin) => (
                    <div key={checkin.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          checkin.checkin_status === 'approved' 
                            ? 'bg-secondary/20' 
                            : checkin.checkin_status === 'rejected'
                            ? 'bg-destructive/20'
                            : 'bg-muted'
                        }`}>
                          {checkin.checkin_status === 'approved' ? (
                            <CheckCircle className="h-4 w-4 text-secondary" />
                          ) : checkin.checkin_status === 'rejected' ? (
                            <XCircle className="h-4 w-4 text-destructive" />
                          ) : (
                            <Clock className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {(checkin.location as any)?.name || 'Unknown Location'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(checkin.created_at).toLocaleDateString('en-NG', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <Badge variant={
                        checkin.checkin_status === 'approved' ? 'secondary' :
                        checkin.checkin_status === 'rejected' ? 'destructive' :
                        'outline'
                      } className="text-xs capitalize">
                        {checkin.checkin_status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default CoworkingCheckInPage;
