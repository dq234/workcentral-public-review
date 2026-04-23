import React, { useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, Download, Printer } from 'lucide-react';
import { format } from 'date-fns';

interface BadgeDisplayProps {
  visitorData: {
    firstName: string;
    lastName: string;
    company: string;
    photo?: string;
  };
  badgeData: {
    badge_number: string;
    qr_code_url?: string;
    valid_until?: string;
    access_areas?: string[];
  };
  locationName?: string;
  onPrint?: () => void;
  onDownload?: () => void;
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({
  visitorData,
  badgeData,
  locationName,
  onPrint,
  onDownload
}) => {
  const badgeRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    if (badgeRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Visitor Badge - ${visitorData.firstName} ${visitorData.lastName}</title>
              <style>
                @page { size: 4in 6in; margin: 0; }
                body { 
                  margin: 0; 
                  padding: 20px; 
                  font-family: Arial, sans-serif;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  min-height: 100vh;
                }
                .badge {
                  width: 3.5in;
                  height: 5.5in;
                  border: 2px solid #000;
                  border-radius: 12px;
                  padding: 20px;
                  text-align: center;
                  background: white;
                }
                .header { 
                  background: linear-gradient(135deg, #2563eb, #4f46e5);
                  color: white;
                  padding: 15px;
                  border-radius: 8px;
                  margin-bottom: 20px;
                }
                .photo {
                  width: 120px;
                  height: 120px;
                  border-radius: 60px;
                  object-fit: cover;
                  border: 3px solid #2563eb;
                  margin: 20px auto;
                  display: block;
                }
                .name { font-size: 24px; font-weight: bold; margin: 10px 0; }
                .company { font-size: 16px; color: #666; margin-bottom: 15px; }
                .qr-code { 
                  margin: 20px auto;
                  width: 200px;
                  height: 200px;
                }
                .badge-number { 
                  font-size: 14px; 
                  font-weight: bold;
                  color: #2563eb;
                  margin: 10px 0;
                }
                .instructions {
                  font-size: 12px;
                  color: #666;
                  margin-top: 15px;
                  border-top: 1px solid #e5e7eb;
                  padding-top: 15px;
                }
                .footer {
                  font-size: 10px;
                  color: #999;
                  margin-top: 10px;
                }
              </style>
            </head>
            <body>
              ${badgeRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.onload = () => {
          printWindow.print();
          printWindow.close();
        };
      }
    }
    onPrint?.();
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-primary shadow-lg">
        <CardContent className="p-0">
          <div ref={badgeRef} className="badge bg-white">
            {/* Header */}
            <div className="header bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 rounded-t-lg">
              <h2 className="text-2xl font-bold">VISITOR</h2>
              <p className="text-sm opacity-90">{locationName || 'WorkCentral'}</p>
            </div>

            {/* Photo */}
            {visitorData.photo && (
              <img 
                src={visitorData.photo} 
                alt={`${visitorData.firstName} ${visitorData.lastName}`}
                className="photo w-32 h-32 rounded-full mx-auto my-6 object-cover border-4 border-blue-600"
              />
            )}

            {/* Visitor Info */}
            <div className="px-6 py-4">
              <h3 className="name text-2xl font-bold text-gray-900">
                {visitorData.firstName} {visitorData.lastName}
              </h3>
              <p className="company text-lg text-gray-600 mb-4">
                {visitorData.company}
              </p>

              {/* Badge Number */}
              <div className="badge-number bg-blue-50 p-3 rounded-lg mb-4">
                <p className="text-xs text-gray-500 mb-1">Badge Number</p>
                <p className="text-lg font-bold text-blue-600">
                  {badgeData.badge_number}
                </p>
              </div>

              {/* QR Code for Checkout */}
              {badgeData.qr_code_url && (
                <div className="qr-code my-6">
                  <img 
                    src={badgeData.qr_code_url} 
                    alt="Checkout QR Code" 
                    className="w-48 h-48 mx-auto border-2 border-gray-200 rounded-lg p-2"
                  />
                  <p className="text-sm text-gray-600 mt-2 font-semibold">
                    Scan to Check Out
                  </p>
                </div>
              )}

              {/* Access Areas */}
              {badgeData.access_areas && badgeData.access_areas.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2">Authorized Areas</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {badgeData.access_areas.map((area, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Valid Until */}
              {badgeData.valid_until && (
                <p className="text-xs text-gray-500 mt-4">
                  Valid until {format(new Date(badgeData.valid_until), 'MMM dd, yyyy HH:mm')}
                </p>
              )}

              {/* Instructions */}
              <div className="instructions text-xs text-gray-600 border-t border-gray-200 pt-4 mt-4">
                <p className="font-semibold mb-2">Check-Out Instructions:</p>
                <ol className="text-left space-y-1 list-decimal list-inside">
                  <li>Present this badge when leaving</li>
                  <li>Scan QR code at checkout terminal</li>
                  <li>Return badge to reception</li>
                </ol>
              </div>

              {/* Footer */}
              <div className="footer text-xs text-gray-400 mt-4">
                <p>For security purposes, this badge must be worn visibly at all times</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-center">
        <Button
          onClick={handlePrint}
          variant="default"
          size="lg"
          className="flex items-center gap-2"
        >
          <Printer className="h-5 w-5" />
          Print Badge
        </Button>
        <Button
          onClick={onDownload}
          variant="outline"
          size="lg"
          className="flex items-center gap-2"
        >
          <Download className="h-5 w-5" />
          Download PDF
        </Button>
      </div>
    </div>
  );
};
