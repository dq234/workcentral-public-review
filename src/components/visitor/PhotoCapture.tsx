import React, { useState } from 'react';
import { Camera, Upload, X, RotateCcw, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Capacitor } from '@capacitor/core';
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { motion, AnimatePresence } from 'framer-motion';

interface PhotoCaptureProps {
  onPhotoCapture: (photoBlob: Blob, photoUrl: string) => void;
  onClear?: () => void;
  currentPhoto?: string | null;
  disabled?: boolean;
}

export const PhotoCapture: React.FC<PhotoCaptureProps> = ({
  onPhotoCapture,
  onClear,
  currentPhoto,
  disabled = false
}) => {
  const { toast } = useToast();
  const [isCapturing, setIsCapturing] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  // Check if we're running on mobile/native platform
  const isNative = Capacitor.isNativePlatform();

  const captureFromCamera = async () => {
    try {
      setIsCapturing(true);
      
      if (isNative) {
        // Use native camera on mobile devices
        const image = await CapacitorCamera.getPhoto({
          quality: 80,
          allowEditing: false,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Camera,
          width: 800,
          height: 600
        });

        if (image.dataUrl) {
          // Convert data URL to blob
          const response = await fetch(image.dataUrl);
          const blob = await response.blob();
          onPhotoCapture(blob, image.dataUrl);
        }
      } else {
        // Use web camera for desktop/web
        await captureFromWebCamera();
      }

      setShowOptions(false);
      toast({
        title: "Photo Captured",
        description: "Visitor photo has been captured successfully.",
      });
    } catch (error) {
      console.error('Error capturing photo:', error);
      toast({
        title: "Camera Error",
        description: "Failed to capture photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const captureFromWebCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: 800, 
          height: 600,
          facingMode: 'user' // Front camera for selfies
        } 
      });
      
      // Create video element to capture frame
      const video = document.createElement('video');
      video.srcObject = stream;
      video.autoplay = true;
      
      // Wait for video to be ready
      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      // Create canvas to capture frame
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) throw new Error('Could not get canvas context');
      
      // Draw video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Stop the video stream
      stream.getTracks().forEach(track => track.stop());
      
      // Convert canvas to blob
      canvas.toBlob((blob) => {
        if (blob) {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          onPhotoCapture(blob, dataUrl);
        }
      }, 'image/jpeg', 0.8);
      
    } catch (error) {
      throw new Error('Web camera access failed');
    }
  };

  const selectFromGallery = async () => {
    try {
      setIsCapturing(true);
      
      if (isNative) {
        // Use native photo library on mobile
        const image = await CapacitorCamera.getPhoto({
          quality: 80,
          allowEditing: true,
          resultType: CameraResultType.DataUrl,
          source: CameraSource.Photos,
          width: 800,
          height: 600
        });

        if (image.dataUrl) {
          const response = await fetch(image.dataUrl);
          const blob = await response.blob();
          onPhotoCapture(blob, image.dataUrl);
        }
      } else {
        // Use file input for web
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = () => {
              if (reader.result) {
                onPhotoCapture(file, reader.result as string);
              }
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
      }

      setShowOptions(false);
      toast({
        title: "Photo Selected",
        description: "Photo has been selected successfully.",
      });
    } catch (error) {
      console.error('Error selecting photo:', error);
      toast({
        title: "Selection Error",
        description: "Failed to select photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsCapturing(false);
    }
  };

  const clearPhoto = () => {
    onClear?.();
    setShowOptions(false);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-foreground">
        Visitor Photo (Optional)
      </label>
      
      <AnimatePresence>
        {currentPhoto ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative"
          >
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="relative aspect-[4/3] max-w-sm mx-auto">
                  <img 
                    src={currentPhoto} 
                    alt="Visitor" 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 flex space-x-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={clearPhoto}
                      className="h-8 w-8 p-0 rounded-full bg-red-500/80 hover:bg-red-600/90"
                      disabled={disabled}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="absolute bottom-2 left-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setShowOptions(true)}
                      className="bg-black/50 text-white hover:bg-black/70"
                      disabled={disabled}
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Retake
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Card className="border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors">
              <CardContent className="p-8">
                <div className="text-center space-y-4">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-16 h-16 mx-auto bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center"
                  >
                    <Camera className="h-8 w-8 text-primary" />
                  </motion.div>
                  
                  <div>
                    <h3 className="font-medium text-foreground mb-1">Add Visitor Photo</h3>
                    <p className="text-sm text-muted-foreground">
                      Capture or upload a photo for security purposes
                    </p>
                  </div>

                  <Button
                    onClick={() => setShowOptions(true)}
                    disabled={disabled || isCapturing}
                    className="space-x-2"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{isCapturing ? 'Processing...' : 'Add Photo'}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Photo Options Modal */}
      <AnimatePresence>
        {showOptions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowOptions(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-background rounded-xl p-6 space-y-4 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-center">Add Photo</h3>
              
              <div className="space-y-3">
                <Button
                  onClick={captureFromCamera}
                  disabled={isCapturing}
                  className="w-full justify-start space-x-3 h-12"
                  variant="outline"
                >
                  <Camera className="h-5 w-5" />
                  <span>Take Photo</span>
                </Button>
                
                <Button
                  onClick={selectFromGallery}
                  disabled={isCapturing}
                  className="w-full justify-start space-x-3 h-12"
                  variant="outline"
                >
                  <Upload className="h-5 w-5" />
                  <span>Choose from {isNative ? 'Gallery' : 'Files'}</span>
                </Button>
              </div>

              <Button
                onClick={() => setShowOptions(false)}
                variant="ghost"
                className="w-full"
              >
                Cancel
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};