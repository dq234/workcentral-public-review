
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Upload, FileText } from 'lucide-react';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { CameraSource } from '@capacitor/camera';

interface NativeCameraUploadProps {
  onImageCapture: (imageData: string) => void;
  title?: string;
  description?: string;
}

export const NativeCameraUpload: React.FC<NativeCameraUploadProps> = ({
  onImageCapture,
  title = "Upload Document",
  description = "Take a photo or select from gallery"
}) => {
  const [isUploading, setIsUploading] = useState(false);

  const handleTakePhoto = async () => {
    if (!isNativeApp()) {
      // Fallback for web - use file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            onImageCapture(reader.result as string);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
      return;
    }

    setIsUploading(true);
    try {
      const image = await NativeFeatures.takePicture({
        source: CameraSource.Camera,
        quality: 90
      });
      
      if (image.dataUrl) {
        onImageCapture(image.dataUrl);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectFromGallery = async () => {
    if (!isNativeApp()) {
      // Fallback for web - use file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            onImageCapture(reader.result as string);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
      return;
    }

    setIsUploading(true);
    try {
      const image = await NativeFeatures.takePicture({
        source: CameraSource.Photos,
        quality: 90
      });
      
      if (image.dataUrl) {
        onImageCapture(image.dataUrl);
      }
    } catch (error) {
      console.error('Error selecting from gallery:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={handleTakePhoto}
          disabled={isUploading}
          className="w-full"
          variant="default"
        >
          <Camera className="h-4 w-4 mr-2" />
          {isUploading ? 'Taking Photo...' : 'Take Photo'}
        </Button>
        
        <Button
          onClick={handleSelectFromGallery}
          disabled={isUploading}
          className="w-full"
          variant="outline"
        >
          <Upload className="h-4 w-4 mr-2" />
          {isUploading ? 'Selecting...' : 'Select from Gallery'}
        </Button>
      </CardContent>
    </Card>
  );
};
