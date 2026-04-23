import React, { useRef } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Printer, QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import QRCode from 'qrcode';

interface GenerateBadgeProps {
  open: boolean;
  onClose: () => void;
  visitorData: {
    first_name: string;
    last_name: string;
    company?: string;
    visitor_type: string;
    photo_url?: string;
  };
}

export const GenerateBadge: React.FC<GenerateBadgeProps> = ({ open, onClose, visitorData }) => {
  const { toast } = useToast();
  const badgeRef = useRef<HTMLDivElement>(null);
  const [qrCodeUrl, setQrCodeUrl] = React.useState<string>('');

  React.useEffect(() => {
    if (open) {
      // Generate QR code with visitor ID
      const badgeId = `VISITOR-${Date.now()}-${crypto.randomUUID().substring(0, 8)}`;
      QRCode.toDataURL(badgeId, { width: 150, margin: 1 })
        .then(url => setQrCodeUrl(url))
        .catch(() => toast({
          title: "QR Code Error",
          description: "Failed to generate QR code",
          variant: "destructive"
        }));
    }
  }, [open, toast]);

  const handlePrint = () => {
    window.print();
    toast({
      title: "Printing Badge",
      description: "Badge sent to printer"
    });
  };

  const handleDownload = async () => {
    if (badgeRef.current) {
      try {
        const html2canvas = (await import('html2canvas')).default;
        const canvas = await html2canvas(badgeRef.current, {
          scale: 2,
          backgroundColor: '#ffffff'
        });
        
        const link = document.createElement('a');
        link.download = `badge-${visitorData.first_name}-${visitorData.last_name}.png`;
        link.href = canvas.toDataURL();
        link.click();
        
        toast({
          title: "Badge Downloaded",
          description: "Badge image saved successfully"
        });
      } catch (error) {
        toast({
          title: "Download Error",
          description: "Failed to download badge",
          variant: "destructive"
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Visitor Badge</DialogTitle>
          <DialogDescription>
            Print or download the visitor badge
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center py-4">
          <div
            ref={badgeRef}
            className="w-80 bg-white border-4 border-primary rounded-xl p-6 shadow-lg print:shadow-none"
          >
            {/* Header */}
            <div className="text-center border-b-2 border-primary pb-4 mb-4">
              <h2 className="text-2xl font-bold text-primary">VISITOR</h2>
              <p className="text-xs text-muted-foreground">WorkCentral Reception</p>
            </div>

            {/* Photo */}
            {visitorData.photo_url ? (
              <div className="flex justify-center mb-4">
                <img
                  src={visitorData.photo_url}
                  alt="Visitor"
                  className="w-32 h-32 rounded-full object-cover border-4 border-primary"
                />
              </div>
            ) : (
              <div className="flex justify-center mb-4">
                <div className="w-32 h-32 rounded-full bg-muted flex items-center justify-center border-4 border-primary">
                  <span className="text-4xl font-bold text-muted-foreground">
                    {visitorData.first_name[0]}{visitorData.last_name[0]}
                  </span>
                </div>
              </div>
            )}

            {/* Visitor Info */}
            <div className="text-center space-y-2 mb-4">
              <h3 className="text-xl font-bold">
                {visitorData.first_name} {visitorData.last_name}
              </h3>
              {visitorData.company && (
                <p className="text-sm text-muted-foreground font-medium">
                  {visitorData.company}
                </p>
              )}
              <div className="inline-block px-3 py-1 bg-primary/10 rounded-full">
                <p className="text-xs font-semibold text-primary uppercase">
                  {visitorData.visitor_type}
                </p>
              </div>
            </div>

            {/* QR Code */}
            {qrCodeUrl && (
              <div className="flex justify-center border-t-2 border-primary pt-4">
                <img src={qrCodeUrl} alt="QR Code" className="w-24 h-24" />
              </div>
            )}

            {/* Footer */}
            <div className="text-center mt-4 text-xs text-muted-foreground">
              <p>{new Date().toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-2" />
            Print Badge
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
