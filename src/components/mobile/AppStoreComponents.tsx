
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Share2, Download, ExternalLink, Shield, FileText } from 'lucide-react';
import { toast } from 'sonner';

// Privacy Policy Modal
export const PrivacyPolicyModal: React.FC = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Shield className="h-4 w-4 mr-2" />
          Privacy Policy
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Privacy Policy</DialogTitle>
          <DialogDescription>
            Last updated: {new Date().toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <section>
            <h3 className="font-semibold mb-2">Information We Collect</h3>
            <p>We collect information you provide directly to us, such as when you create an account, use our services, or contact us for support.</p>
          </section>
          <section>
            <h3 className="font-semibold mb-2">How We Use Your Information</h3>
            <p>We use the information we collect to provide, maintain, and improve our services, process transactions, and communicate with you.</p>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Data Security</h3>
            <p>We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.</p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Terms of Service Modal
export const TermsOfServiceModal: React.FC = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileText className="h-4 w-4 mr-2" />
          Terms of Service
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Terms of Service</DialogTitle>
          <DialogDescription>
            Last updated: {new Date().toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <section>
            <h3 className="font-semibold mb-2">Acceptance of Terms</h3>
            <p>By accessing and using WorkCentral, you accept and agree to be bound by the terms and provision of this agreement.</p>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Use License</h3>
            <p>Permission is granted to temporarily download one copy of WorkCentral per device for personal, non-commercial transitory viewing only.</p>
          </section>
          <section>
            <h3 className="font-semibold mb-2">Disclaimer</h3>
            <p>The materials on WorkCentral are provided on an 'as is' basis. WorkCentral makes no warranties, expressed or implied.</p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// App Rating Prompt
export const AppRatingPrompt: React.FC = () => {
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const usageCount = parseInt(localStorage.getItem('appUsageCount') || '0');
    const hasRated = localStorage.getItem('hasRatedApp') === 'true';
    const lastPrompt = localStorage.getItem('lastRatingPrompt');
    
    if (usageCount >= 10 && !hasRated) {
      const daysSincePrompt = lastPrompt ? 
        Math.floor((Date.now() - parseInt(lastPrompt)) / (1000 * 60 * 60 * 24)) : 7;
      
      if (daysSincePrompt >= 7) {
        setShowPrompt(true);
      }
    }
  }, []);

  const handleRate = () => {
    localStorage.setItem('hasRatedApp', 'true');
    localStorage.setItem('lastRatingPrompt', Date.now().toString());
    toast.success('Thank you for rating our app!');
    setShowPrompt(false);
  };

  const handleLater = () => {
    localStorage.setItem('lastRatingPrompt', Date.now().toString());
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <Dialog open={showPrompt} onOpenChange={setShowPrompt}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enjoying WorkCentral?</DialogTitle>
          <DialogDescription>
            Your feedback helps us improve the app for everyone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col space-y-4">
          <div className="flex justify-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star key={star} className="h-8 w-8 text-yellow-400 fill-current" />
            ))}
          </div>
          <div className="flex space-x-2">
            <Button onClick={handleRate} className="flex-1">
              <ExternalLink className="h-4 w-4 mr-2" />
              Rate App
            </Button>
            <Button variant="outline" onClick={handleLater}>
              Later
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// App Update Prompt
export const AppUpdatePrompt: React.FC = () => {
  const [showUpdate, setShowUpdate] = useState(false);

  useEffect(() => {
    const currentVersion = localStorage.getItem('appVersion') || '1.0.0';
    const latestVersion = '1.1.0'; // This would come from your API
    
    if (currentVersion !== latestVersion) {
      setShowUpdate(true);
    }
  }, []);

  const handleUpdate = () => {
    window.location.reload();
    setShowUpdate(false);
  };

  if (!showUpdate) return null;

  return (
    <Dialog open={showUpdate} onOpenChange={setShowUpdate}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Available</DialogTitle>
          <DialogDescription>
            A new version of WorkCentral is available with improvements and bug fixes.
          </DialogDescription>
        </DialogHeader>
        <div className="flex space-x-2">
          <Button onClick={handleUpdate} className="flex-1">
            <Download className="h-4 w-4 mr-2" />
            Update Now
          </Button>
          <Button variant="outline" onClick={() => setShowUpdate(false)}>
            Later
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Share App Button
export const ShareAppButton: React.FC = () => {
  const handleShare = async () => {
    const shareData = {
      title: 'WorkCentral',
      text: 'Check out WorkCentral - Complete business setup and workspace solutions',
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareData.url);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleShare}>
      <Share2 className="h-4 w-4 mr-2" />
      Share App
    </Button>
  );
};
