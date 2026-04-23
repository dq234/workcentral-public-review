import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, CameraOff, AlertCircle, CheckCircle, QrCode } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QRScannerProps {
  onScan: (decodedText: string, decodedData: any) => void;
  onError?: (error: string) => void;
  isActive?: boolean;
  className?: string;
}

export const QRScanner: React.FC<QRScannerProps> = ({ 
  onScan, 
  onError,
  isActive = true,
  className = '' 
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState<string>('');
  const [lastScan, setLastScan] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerIdRef = useRef<string>(`qr-reader-${Date.now()}`);

  useEffect(() => {
    if (isActive && !isScanning) {
      startScanner();
    } else if (!isActive && isScanning) {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isActive]);

  const startScanner = async () => {
    try {
      setScannerError('');
      
      // Create scanner instance
      const scanner = new Html5Qrcode(scannerIdRef.current);
      scannerRef.current = scanner;

      // Configure scanner
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      };

      // Start scanning
      await scanner.start(
        { facingMode: 'environment' }, // Use back camera on mobile
        config,
        (decodedText, decodedResult) => {
          // Prevent duplicate scans
          if (decodedText !== lastScan) {
            setLastScan(decodedText);
            onScan(decodedText, decodedResult);
            
            // Stop scanner after successful scan
            stopScanner();
          }
        },
        (errorMessage) => {
          // Ignore common scanning errors (no QR code in frame)
          if (!errorMessage.includes('No MultiFormat Readers')) {
            console.debug('QR Scan error:', errorMessage);
          }
        }
      );

      setIsScanning(true);
    } catch (error: any) {
      console.error('Failed to start QR scanner:', error);
      const errorMsg = error.message || 'Failed to access camera';
      setScannerError(errorMsg);
      
      if (onError) {
        onError(errorMsg);
      }
    }
  };

  const stopScanner = async () => {
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      }
      setIsScanning(false);
    } catch (error) {
      console.error('Error stopping scanner:', error);
    }
  };

  const handleRetry = () => {
    setScannerError('');
    startScanner();
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5" />
          QR Code Scanner
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Scanner View */}
        <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '1' }}>
          <div id={scannerIdRef.current} className="w-full h-full" />
          
          {/* Scanning Indicator */}
          <AnimatePresence>
            {isScanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10"
              >
                <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg">
                  <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-blue-600 animate-pulse" />
                    <span className="text-sm font-medium">Scanning...</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scan Frame Animation */}
          {isScanning && (
            <motion.div
              className="absolute inset-0 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
                animate={{
                  scale: [1, 1.05, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <div className="w-64 h-64 border-4 border-blue-500 rounded-2xl opacity-50" />
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Error Alert */}
        {scannerError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>{scannerError}</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleRetry}
                className="ml-4"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <QrCode className="h-4 w-4 text-white" />
              </div>
            </div>
            <div className="space-y-1">
              <h4 className="font-semibold text-sm text-blue-900">How to scan:</h4>
              <ul className="text-xs text-blue-700 space-y-1">
                <li>• Position the QR code within the frame</li>
                <li>• Hold steady for automatic scanning</li>
                <li>• Ensure good lighting for best results</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Scanner Controls */}
        <div className="flex gap-2">
          {isScanning ? (
            <Button
              variant="outline"
              onClick={stopScanner}
              className="flex-1"
            >
              <CameraOff className="h-4 w-4 mr-2" />
              Stop Scanner
            </Button>
          ) : (
            <Button
              onClick={startScanner}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Camera className="h-4 w-4 mr-2" />
              Start Scanner
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
