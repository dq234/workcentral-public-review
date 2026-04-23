import React, { useRef, useEffect, useState } from 'react';
import { Canvas as FabricCanvas } from 'fabric';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Save, Pen } from 'lucide-react';

interface SignatureCanvasProps {
  onSave: (signatureData: string) => void;
  disabled?: boolean;
  initialSignature?: string;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  onSave,
  disabled = false,
  initialSignature
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fabricCanvas, setFabricCanvas] = useState<FabricCanvas | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || disabled) return;

    const canvas = new FabricCanvas(canvasRef.current, {
      width: 400,
      height: 200,
      backgroundColor: 'white',
      isDrawingMode: true,
    });

    // Configure drawing brush
    canvas.freeDrawingBrush.width = 2;
    canvas.freeDrawingBrush.color = '#000000';

    // Load initial signature if provided
    if (initialSignature) {
      canvas.loadFromJSON(initialSignature, () => {
        canvas.renderAll();
      });
    }

    setFabricCanvas(canvas);

    // Track drawing state
    canvas.on('path:created', () => setIsDrawing(false));
    canvas.on('mouse:down', () => setIsDrawing(true));

    return () => {
      canvas.dispose();
    };
  }, [disabled, initialSignature]);

  const clearCanvas = () => {
    if (fabricCanvas) {
      fabricCanvas.clear();
      fabricCanvas.backgroundColor = 'white';
      fabricCanvas.renderAll();
    }
  };

  const saveSignature = () => {
    if (fabricCanvas) {
      const signatureData = fabricCanvas.toJSON();
      onSave(JSON.stringify(signatureData));
    }
  };

  const isEmpty = () => {
    return fabricCanvas ? fabricCanvas.getObjects().length === 0 : true;
  };

  if (disabled) {
    return (
      <Card className="p-4">
        <div className="w-full h-48 bg-muted rounded border-2 border-dashed border-muted-foreground/25 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <Pen className="h-8 w-8 mx-auto mb-2" />
            <p>Signature capture disabled</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            Please sign in the box below
          </p>
          <div className="border-2 border-dashed border-muted-foreground/25 rounded p-2 bg-background">
            <canvas
              ref={canvasRef}
              className="border border-border rounded cursor-crosshair"
            />
          </div>
        </div>
        
        <div className="flex gap-2 justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={clearCanvas}
            disabled={isEmpty()}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear
          </Button>
          
          <Button
            size="sm"
            onClick={saveSignature}
            disabled={isEmpty()}
            className="bg-primary hover:bg-primary/90"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Signature
          </Button>
        </div>
      </div>
    </Card>
  );
};