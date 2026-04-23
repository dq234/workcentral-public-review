import React, { useRef, useEffect, useState } from 'react';
import { Canvas as FabricCanvas, Path } from 'fabric';
import { Button } from '@/components/ui/button';
import { NativeButton } from '@/components/mobile/enhanced/NativeButton';
import { TouchGestureHandler } from '@/components/mobile/TouchGestureHandler';
import { NativeFeatures } from '@/services/native/nativeFeatures';
import { isNativeApp } from '@/utils/capacitor/platformDetector';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Undo2, RotateCcw, Check, Palette } from 'lucide-react';
import { toast } from 'sonner';

interface MobileSignatureCanvasProps {
  onSignatureComplete: (dataUrl: string) => void;
  onCancel: () => void;
  className?: string;
  backgroundColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
}

export const MobileSignatureCanvas: React.FC<MobileSignatureCanvasProps> = ({
  onSignatureComplete,
  onCancel,
  className,
  backgroundColor = '#ffffff',
  strokeColor = '#000000',
  strokeWidth = 2
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [hasSignature, setHasSignature] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: isMobile ? window.innerWidth - 32 : 600,
      height: isMobile ? 300 : 400,
      backgroundColor,
      isDrawingMode: true,
      selection: false,
    });

    // Configure drawing brush for mobile
    canvas.freeDrawingBrush.color = strokeColor;
    canvas.freeDrawingBrush.width = strokeWidth;
    canvas.freeDrawingBrush.limitedToCanvasSize = true;

    // Mobile-specific optimizations
    if (isMobile) {
      canvas.freeDrawingBrush.width = strokeWidth + 1; // Slightly thicker for mobile
      
      // Prevent page scrolling while drawing
      canvas.on('path:created', () => {
        setHasSignature(true);
        if (isNativeApp()) {
          NativeFeatures.hapticFeedback('light');
        }
      });

      canvas.on('mouse:down', () => {
        setIsDrawing(true);
        document.body.style.overflow = 'hidden';
      });

      canvas.on('mouse:up', () => {
        setIsDrawing(false);
        document.body.style.overflow = '';
      });
    }

    setFabricCanvas(canvas);

    return () => {
      canvas.dispose();
      document.body.style.overflow = '';
    };
  }, [isMobile, backgroundColor, strokeColor, strokeWidth]);

  const handleClear = async () => {
    if (!fabricCanvas) return;
    
    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback('medium');
    }
    
    fabricCanvas.clear();
    fabricCanvas.backgroundColor = backgroundColor;
    fabricCanvas.renderAll();
    setHasSignature(false);
    toast.success('Signature cleared');
  };

  const handleUndo = async () => {
    if (!fabricCanvas) return;
    
    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback('light');
    }
    
    const objects = fabricCanvas.getObjects();
    if (objects.length > 0) {
      fabricCanvas.remove(objects[objects.length - 1]);
      setHasSignature(objects.length > 1);
    }
  };

  const handleComplete = async () => {
    if (!fabricCanvas || !hasSignature) {
      toast.error('Please provide your signature first');
      return;
    }

    if (isNativeApp()) {
      await NativeFeatures.hapticFeedback('medium');
    }

    try {
      const dataUrl = fabricCanvas.toDataURL({
        format: 'png',
        quality: 0.9,
        multiplier: 2 // Higher resolution for mobile
      });
      
      onSignatureComplete(dataUrl);
      toast.success('Signature captured successfully');
    } catch (error) {
      console.error('Error capturing signature:', error);
      toast.error('Failed to capture signature');
    }
  };

  const ButtonComponent = isMobile ? NativeButton : Button;

  return (
    <div className={cn('flex flex-col space-y-4', className)}>
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-2">Please sign below</h3>
        <p className="text-sm text-muted-foreground">
          {isMobile ? 'Use your finger to sign' : 'Click and drag to sign'}
        </p>
      </div>

      <TouchGestureHandler
        onLongPress={handleClear}
        className="flex justify-center"
      >
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-white">
          <canvas
            ref={canvasRef}
            className="border border-gray-200 rounded touch-none"
            style={{ 
              touchAction: 'none',
              maxWidth: '100%',
              height: 'auto'
            }}
          />
        </div>
      </TouchGestureHandler>

      <div className="flex flex-wrap gap-2 justify-center">
        <ButtonComponent
          variant="outline"
          size="sm"
          onClick={handleUndo}
          disabled={!hasSignature}
          className="flex-1 sm:flex-none"
        >
          <Undo2 className="h-4 w-4 mr-2" />
          Undo
        </ButtonComponent>
        
        <ButtonComponent
          variant="outline"
          size="sm"
          onClick={handleClear}
          disabled={!hasSignature}
          className="flex-1 sm:flex-none"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Clear
        </ButtonComponent>
        
        <ButtonComponent
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="flex-1 sm:flex-none"
        >
          Cancel
        </ButtonComponent>
        
        <ButtonComponent
          onClick={handleComplete}
          disabled={!hasSignature}
          className="flex-1 sm:flex-none"
          hapticStyle="medium"
        >
          <Check className="h-4 w-4 mr-2" />
          Complete
        </ButtonComponent>
      </div>

      {isMobile && (
        <div className="text-xs text-muted-foreground text-center">
          Tip: Long press to clear signature
        </div>
      )}
    </div>
  );
};