// @ts-nocheck
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, UserCheck, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ServerTimeUtils } from '@/hooks/useServerTime';

interface QRCheckoutProps {
  onCheckoutComplete?: (visitorId: string) => void;
}

interface CheckoutData {
  badge_id: string;
  visitor_id: string; 
  type: 'checkout';
  issued_at: string;
  source: 'reception' | 'enhanced' | 'legacy';
  visitor_profile_id?: string | null;
  table_name: 'reception_visitors' | 'visitor_visits';
}

export function QRCheckout({ onCheckoutComplete }: QRCheckoutProps) {
  const [scanning, setScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState<string>('');
  const { toast } = useToast();

  const handleQRScan = async (qrData: string) => {
    if (qrData === lastScanned) return; // Prevent duplicate scans
    
    setLastScanned(qrData);
    setScanning(true);

    let badgeId: string;
    let visitorId: string;
    let checkoutSource: 'reception' | 'enhanced' | 'legacy' = 'reception';
    let visitorTable: 'reception_visitors' | 'visitor_visits' = 'reception_visitors';

    try {
      // Try to parse as JSON for enhanced format
      const checkoutData = JSON.parse(qrData) as CheckoutData;
      
      if (checkoutData.type !== 'checkout' || !checkoutData.badge_id || !checkoutData.visitor_id) {
        throw new Error('Invalid checkout QR format');
      }
      
      badgeId = checkoutData.badge_id;
      visitorId = checkoutData.visitor_id;
      checkoutSource = checkoutData.source || 'reception';
      visitorTable = checkoutData.table_name || 'reception_visitors';
      
      console.log('Enhanced QR checkout data:', {
        source: checkoutSource,
        table: visitorTable,
        visitorProfileId: checkoutData.visitor_profile_id
      });
      
    } catch (jsonError) {
      // Fallback to legacy format: CHECKOUT:{visitor_id}:{badge_id}
      if (qrData.startsWith('CHECKOUT:')) {
        const parts = qrData.split(':');
        if (parts.length === 3) {
          visitorId = parts[1];
          badgeId = parts[2];
          checkoutSource = 'legacy';
          visitorTable = 'reception_visitors';
          
          console.log('Legacy QR checkout format detected');
        } else {
          throw new Error('Invalid legacy checkout QR format');
        }
      } else {
        throw new Error('Invalid QR code format - not a checkout QR');
      }
    }

    // Proceed with checkout process
    await performCheckout(badgeId, visitorId, checkoutSource, visitorTable);
  };

  const performCheckout = async (
    badgeId: string, 
    visitorId: string, 
    source: string, 
    table: string
  ) => {
    try {
      console.log(`Starting atomic checkout for visitor ${visitorId}, badge ${badgeId}`);
      
      // Use atomic checkout RPC function
      const { data, error } = await supabase.rpc('checkout_visitor_atomic', {
        p_visit_id: visitorId,
        p_badge_id: badgeId,
        p_checkout_source: `qr_scan_${source}`
      });

      if (error) {
        console.error('Atomic checkout RPC error:', error);
        throw new Error(`Checkout failed: ${error.message}`);
      }

      // Check the result from the RPC function
      const result = data?.[0];
      if (!result?.success) {
        throw new Error(result?.message || 'Checkout operation failed');
      }

      console.log('Atomic checkout completed successfully:', result);

      toast({
        title: "Checkout Complete",
        description: `${result.visitor_name || 'Visitor'} has been checked out and badge returned successfully.`,
      });

      setScanning(false);
      onCheckoutComplete?.(result.visit_id);

    } catch (error) {
      console.error('Checkout process failed:', error);
      toast({
        title: "Checkout Failed", 
        description: error instanceof Error ? error.message : "An error occurred during checkout",
        variant: "destructive",
      });
      setScanning(false);
    }
  };

  const startQRScanner = () => {
    // For demo purposes, simulate QR scan
    // In production, this would integrate with a camera/QR scanner library
    const demoQRData = JSON.stringify({
      badge_id: 'VB-123456',
      visitor_id: 'demo-visitor-id',
      type: 'checkout',
      issued_at: new Date().toISOString()
    });
    
    handleQRScan(demoQRData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          QR Code Checkout
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center space-y-4">
          <div className="w-32 h-32 mx-auto border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
            {scanning ? (
              <div className="animate-pulse">
                <QrCode className="h-16 w-16 text-gray-400" />
              </div>
            ) : (
              <QrCode className="h-16 w-16 text-gray-400" />
            )}
          </div>
          
          <Button
            onClick={startQRScanner}
            disabled={scanning}
            className="w-full"
          >
            {scanning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Processing...
              </>
            ) : (
              <>
                <QrCode className="h-4 w-4 mr-2" />
                Scan Badge QR Code
              </>
            )}
          </Button>

          <div className="text-sm text-muted-foreground">
            Have visitor scan their badge QR code to check out
          </div>

          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-xs text-blue-800">
                <strong>Instructions:</strong>
                <br />
                1. Ask visitor to present their badge
                <br />
                2. Scan the QR code on the badge
                <br />
                3. System will automatically check out the visitor
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}