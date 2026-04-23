import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Smartphone, CheckCircle2, Apple, Chrome } from 'lucide-react';
import { installPWA, isStandalone, isPWAInstallable } from '@/utils/pwa';
import { useNavigate } from 'react-router-dom';

export default function InstallApp() {
  const navigate = useNavigate();
  const [isInstalling, setIsInstalling] = useState(false);
  const [alreadyInstalled, setAlreadyInstalled] = useState(false);
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    setAlreadyInstalled(isStandalone());
    setCanInstall(isPWAInstallable());
  }, []);

  const handleInstall = async () => {
    setIsInstalling(true);
    const installed = await installPWA();
    
    if (installed) {
      setAlreadyInstalled(true);
      setCanInstall(false);
    }
    setIsInstalling(false);
  };

  return (
    <>
      <Helmet>
        <title>Install WorkCentral App | Mobile & Desktop</title>
        <meta name="description" content="Install WorkCentral as a mobile or desktop app for the best experience with offline capabilities and faster performance." />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-12 px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-primary/10 rounded-2xl">
              <Download className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-4xl font-bold text-foreground">
              Install WorkCentral
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get the full app experience with offline access, faster performance, and native notifications
            </p>
          </div>

          {/* Installation Status */}
          {alreadyInstalled ? (
            <Card className="border-success/50 bg-success/5">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-success" />
                  <div>
                    <h3 className="font-semibold text-foreground">App Already Installed</h3>
                    <p className="text-sm text-muted-foreground">
                      You're using WorkCentral as an installed app!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : canInstall ? (
            <Card>
              <CardHeader>
                <CardTitle>Install on Your Device</CardTitle>
                <CardDescription>
                  Click the button below to install WorkCentral as an app on your device
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleInstall}
                  disabled={isInstalling}
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Download className="mr-2 h-5 w-5" />
                  {isInstalling ? 'Installing...' : 'Install App'}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Installation Instructions</CardTitle>
                <CardDescription>
                  Follow the steps below to install WorkCentral on your device
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* iOS Instructions */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Apple className="h-5 w-5 text-muted-foreground" />
                    <h4 className="font-semibold">iPhone / iPad (Safari)</h4>
                  </div>
                  <ol className="space-y-2 text-sm text-muted-foreground ml-7">
                    <li>1. Tap the Share button <span className="inline-block px-2 py-1 bg-muted rounded text-xs">⎼</span> at the bottom</li>
                    <li>2. Scroll down and tap "Add to Home Screen"</li>
                    <li>3. Tap "Add" in the top right corner</li>
                  </ol>
                </div>

                {/* Android Instructions */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Chrome className="h-5 w-5 text-muted-foreground" />
                    <h4 className="font-semibold">Android (Chrome)</h4>
                  </div>
                  <ol className="space-y-2 text-sm text-muted-foreground ml-7">
                    <li>1. Tap the menu button <span className="inline-block px-2 py-1 bg-muted rounded text-xs">⋮</span> in the top right</li>
                    <li>2. Tap "Add to Home screen" or "Install app"</li>
                    <li>3. Tap "Add" or "Install"</li>
                  </ol>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Benefits */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <Smartphone className="h-8 w-8 text-primary mx-auto" />
                <h3 className="font-semibold">Native Experience</h3>
                <p className="text-sm text-muted-foreground">
                  Feels like a native app with smooth animations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <Download className="h-8 w-8 text-primary mx-auto" />
                <h3 className="font-semibold">Offline Access</h3>
                <p className="text-sm text-muted-foreground">
                  Work even without an internet connection
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 text-center space-y-2">
                <CheckCircle2 className="h-8 w-8 text-primary mx-auto" />
                <h3 className="font-semibold">Faster Loading</h3>
                <p className="text-sm text-muted-foreground">
                  Cached content loads instantly
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Back Button */}
          <div className="text-center pt-4">
            <Button variant="outline" onClick={() => navigate('/')}>
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
