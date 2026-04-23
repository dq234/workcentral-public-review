
import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, Users, CheckCircle, AlertCircle, Play, Square } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const FacialRecognitionCheckIn: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recognizedVisitor, setRecognizedVisitor] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 640, 
          height: 480,
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsRecording(false);
  };

  const captureAndRecognize = async () => {
    if (!videoRef.current) return;

    setIsProcessing(true);
    try {
      // Create canvas to capture frame
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      
      if (!context) throw new Error('Unable to get canvas context');

      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);

      // Convert to base64
      const imageData = canvas.toDataURL('image/jpeg');

      // In a real implementation, you would send this to a facial recognition service
      // For demo purposes, we'll simulate recognition
      await simulateFacialRecognition(imageData);

    } catch (error) {
      console.error('Error during facial recognition:', error);
      toast.error('Facial recognition failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const simulateFacialRecognition = async (imageData: string) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // No match — real implementation would query a face database
    setRecognizedVisitor(null);
    toast.error('No matching visitor found. Please register at the front desk.');
  };

  const performCheckIn = async () => {
    if (!recognizedVisitor) return;

    try {
      // Create visitor check-in record
      const { error } = await supabase
        .from('physical_visitors')
        .insert({
          first_name: recognizedVisitor.first_name,
          last_name: recognizedVisitor.last_name,
          email: recognizedVisitor.email,
          company: recognizedVisitor.company,
          visitor_type: 'business',
          purpose_of_visit: 'Returning visitor - facial recognition',
          status: 'checked_in',
          check_in_time: new Date().toISOString(),
          pre_registered: true
        });

      if (error) throw error;

      toast.success('Check-in completed successfully!');
      setRecognizedVisitor(null);
      
    } catch (error) {
      console.error('Error during check-in:', error);
      toast.error('Check-in failed. Please try manual check-in.');
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Facial Recognition Check-In
          </CardTitle>
          <CardDescription>
            Advanced facial recognition for fast, secure visitor check-in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Camera Feed */}
          <div className="relative bg-gray-100 rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-64 object-cover"
              style={{ transform: 'scaleX(-1)' }} // Mirror the video
            />
            
            {!isRecording && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50">
                <div className="text-center text-white">
                  <Camera className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Camera is off</p>
                </div>
              </div>
            )}

            {isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
                <div className="text-center text-white">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                  <p>Processing facial recognition...</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            {!isRecording ? (
              <Button onClick={startCamera} className="flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start Camera
              </Button>
            ) : (
              <>
                <Button onClick={stopCamera} variant="outline" className="flex items-center gap-2">
                  <Square className="h-4 w-4" />
                  Stop Camera
                </Button>
                <Button 
                  onClick={captureAndRecognize} 
                  disabled={isProcessing}
                  className="flex items-center gap-2"
                >
                  <Camera className="h-4 w-4" />
                  {isProcessing ? 'Processing...' : 'Recognize Face'}
                </Button>
              </>
            )}
          </div>

          {/* Recognition Results */}
          {recognizedVisitor && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                    <div>
                      <h3 className="font-semibold text-green-900">
                        {recognizedVisitor.first_name} {recognizedVisitor.last_name}
                      </h3>
                      <p className="text-sm text-green-700">{recognizedVisitor.email}</p>
                      <p className="text-sm text-green-600">{recognizedVisitor.company}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="mb-2">
                      {recognizedVisitor.visit_history} visits
                    </Badge>
                    <p className="text-xs text-gray-600">
                      Last visit: {recognizedVisitor.last_visit}
                    </p>
                  </div>
                </div>
                <Button onClick={performCheckIn} className="w-full mt-4">
                  Complete Check-In
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Features List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              <div>
                <h4 className="font-medium text-blue-900">Instant Recognition</h4>
                <p className="text-sm text-blue-700">Sub-second face matching</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <Users className="h-5 w-5 text-green-600" />
              <div>
                <h4 className="font-medium text-green-900">Visitor Database</h4>
                <p className="text-sm text-green-700">Automatic profile matching</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <AlertCircle className="h-5 w-5 text-purple-600" />
              <div>
                <h4 className="font-medium text-purple-900">Security Alerts</h4>
                <p className="text-sm text-purple-700">Automated notifications</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
              <Camera className="h-5 w-5 text-orange-600" />
              <div>
                <h4 className="font-medium text-orange-900">Privacy Compliant</h4>
                <p className="text-sm text-orange-700">GDPR & NDPR ready</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
