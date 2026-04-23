import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Printer, QrCode } from 'lucide-react';
import QRCode from 'qrcode';

interface VisitorBadgePrintProps {
  visitorData: {
    firstName: string;
    lastName: string;
    company: string;
    visitorType: string;
    hostName?: string;
    checkInTime: Date;
    photoUrl?: string;
    qrCode?: string;
  };
  onPrint?: () => void;
}

export const VisitorBadgePrint: React.FC<VisitorBadgePrintProps> = ({
  visitorData,
  onPrint
}) => {
  const badgeRef = useRef<HTMLDivElement>(null);
  const [qrCodeUrl, setQrCodeUrl] = React.useState<string>('');

  React.useEffect(() => {
    if (visitorData.qrCode) {
      QRCode.toDataURL(visitorData.qrCode, { width: 120 })
        .then(setQrCodeUrl)
        .catch(console.error);
    }
  }, [visitorData.qrCode]);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const badgeHtml = badgeRef.current?.innerHTML || '';
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Visitor Badge - ${visitorData.firstName} ${visitorData.lastName}</title>
          <style>
            @page {
              size: 4in 6in;
              margin: 0;
            }
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: Arial, sans-serif;
              width: 4in;
              height: 6in;
              padding: 0.25in;
            }
            .badge-container {
              width: 100%;
              height: 100%;
              border: 3px solid #3b82f6;
              border-radius: 12px;
              padding: 20px;
              display: flex;
              flex-direction: column;
              align-items: center;
              background: linear-gradient(to bottom, #f0f9ff, #ffffff);
            }
            .header {
              text-align: center;
              margin-bottom: 20px;
              width: 100%;
              border-bottom: 2px solid #3b82f6;
              padding-bottom: 10px;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              color: #3b82f6;
            }
            .visitor-label {
              font-size: 14px;
              color: #64748b;
              margin-top: 5px;
            }
            .photo-container {
              width: 120px;
              height: 120px;
              border-radius: 50%;
              overflow: hidden;
              border: 3px solid #e2e8f0;
              margin: 10px 0;
              background: #f1f5f9;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .photo {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            .no-photo {
              font-size: 48px;
              color: #cbd5e1;
            }
            .name {
              font-size: 22px;
              font-weight: bold;
              color: #1e293b;
              text-align: center;
              margin: 10px 0 5px 0;
            }
            .company {
              font-size: 14px;
              color: #64748b;
              text-align: center;
              margin-bottom: 10px;
            }
            .details {
              width: 100%;
              margin: 15px 0;
              padding: 10px;
              background: white;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 5px 0;
              font-size: 11px;
            }
            .detail-label {
              color: #64748b;
              font-weight: 600;
            }
            .detail-value {
              color: #1e293b;
            }
            .qr-code {
              margin-top: auto;
              text-align: center;
            }
            .qr-code img {
              width: 100px;
              height: 100px;
            }
            .qr-label {
              font-size: 9px;
              color: #94a3b8;
              margin-top: 5px;
            }
            .footer {
              margin-top: auto;
              text-align: center;
              font-size: 10px;
              color: #94a3b8;
              width: 100%;
              border-top: 1px solid #e2e8f0;
              padding-top: 10px;
            }
          </style>
        </head>
        <body>
          ${badgeHtml}
          <script>
            window.onload = () => {
              setTimeout(() => {
                window.print();
                window.close();
              }, 250);
            };
          </script>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    onPrint?.();
  };

  return (
    <div className="space-y-4">
      <div ref={badgeRef} className="hidden">
        <div className="badge-container">
          <div className="header">
            <div className="logo">WorkCentral</div>
            <div className="visitor-label">VISITOR</div>
          </div>

          <div className="photo-container">
            {visitorData.photoUrl ? (
              <img src={visitorData.photoUrl} alt="Visitor" className="photo" />
            ) : (
              <div className="no-photo">👤</div>
            )}
          </div>

          <div className="name">
            {visitorData.firstName} {visitorData.lastName}
          </div>
          <div className="company">{visitorData.company}</div>

          <div className="details">
            <div className="detail-row">
              <span className="detail-label">Type:</span>
              <span className="detail-value">{visitorData.visitorType}</span>
            </div>
            {visitorData.hostName && (
              <div className="detail-row">
                <span className="detail-label">Host:</span>
                <span className="detail-value">{visitorData.hostName}</span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Check-in:</span>
              <span className="detail-value">
                {visitorData.checkInTime.toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Date:</span>
              <span className="detail-value">
                {visitorData.checkInTime.toLocaleDateString()}
              </span>
            </div>
          </div>

          {qrCodeUrl && (
            <div className="qr-code">
              <img src={qrCodeUrl} alt="QR Code" />
              <div className="qr-label">Scan to check out</div>
            </div>
          )}

          <div className="footer">
            Please wear this badge at all times
          </div>
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="font-semibold">Print Visitor Badge</h3>
            <p className="text-sm text-muted-foreground">
              Print a professional visitor badge for {visitorData.firstName}
            </p>
          </div>
          <Button onClick={handlePrint} size="lg" className="gap-2">
            <Printer className="h-4 w-4" />
            Print Badge
          </Button>
        </div>
      </Card>
    </div>
  );
};
