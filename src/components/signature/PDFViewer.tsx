import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCw, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  FileText
} from 'lucide-react';

interface SignatureField {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
  type?: 'signature' | 'text' | 'date';
}

interface PDFViewerProps {
  fileUrl?: string;
  signatureFields?: SignatureField[];
  editable?: boolean;
  onFieldUpdate?: (fields: SignatureField[]) => void;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({
  fileUrl,
  signatureFields = [],
  editable = false,
  onFieldUpdate
}) => {
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(3); // Mock total pages
  const [rotation, setRotation] = useState(0);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  const handleDownload = () => {
    // Implement download functionality
    console.log('Downloading PDF...');
  };

  // Mock PDF content
  const renderPDFPage = () => (
    <div 
      className="relative bg-white border rounded-lg shadow-sm mx-auto"
      style={{ 
        width: `${(8.5 * zoom) / 100 * 96}px`, // 8.5 inches at current zoom
        height: `${(11 * zoom) / 100 * 96}px`, // 11 inches at current zoom
        transform: `rotate(${rotation}deg)`,
        transformOrigin: 'center'
      }}
    >
      {/* Mock document content */}
      <div className="p-8 text-sm leading-relaxed">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold">SAMPLE DOCUMENT</h2>
          <p className="text-gray-600">Service Agreement</p>
        </div>
        
        <div className="space-y-4">
          <p>
            This Service Agreement ("Agreement") is entered into on [DATE] between 
            WorkCentral Nigeria Limited ("Company") and [CLIENT NAME] ("Client").
          </p>
          
          <div className="mt-8">
            <h3 className="font-semibold mb-2">1. SERVICES</h3>
            <p>
              The Company agrees to provide the following services to the Client:
            </p>
            <ul className="list-disc ml-6 mt-2">
              <li>Virtual office services</li>
              <li>Meeting room facilities</li>
              <li>Business address services</li>
              <li>Mail handling and forwarding</li>
            </ul>
          </div>
          
          <div className="mt-8">
            <h3 className="font-semibold mb-2">2. TERM</h3>
            <p>
              This Agreement shall commence on [START DATE] and continue for a period 
              of [DURATION] unless terminated earlier in accordance with the terms herein.
            </p>
          </div>
          
          <div className="mt-8">
            <h3 className="font-semibold mb-2">3. PAYMENT</h3>
            <p>
              Client agrees to pay the Company the sum of ₦[AMOUNT] for the services 
              described herein. Payment shall be made in advance on a monthly basis.
            </p>
          </div>
          
          {currentPage === 1 && (
            <div className="mt-16 grid grid-cols-2 gap-8">
              <div>
                <p className="font-semibold mb-2">CLIENT SIGNATURE:</p>
                <div className="border-b border-gray-400 h-12 relative">
                  {/* Signature field overlay */}
                  {signatureFields
                    .filter(field => field.page === currentPage)
                    .map(field => (
                      <div
                        key={field.id}
                        className={`absolute border-2 border-dashed ${
                          editable ? 'border-blue-500 bg-blue-50' : 'border-green-500 bg-green-50'
                        } rounded`}
                        style={{
                          left: `${field.x}px`,
                          top: `${field.y}px`,
                          width: `${field.width}px`,
                          height: `${field.height}px`
                        }}
                      >
                        {!editable && (
                          <div className="w-full h-full flex items-center justify-center text-xs text-green-700">
                            Signature Required
                          </div>
                        )}
                      </div>
                    ))}
                </div>
                <p className="text-xs text-gray-600 mt-1">Print Name: _________________</p>
                <p className="text-xs text-gray-600">Date: _________________</p>
              </div>
              
              <div>
                <p className="font-semibold mb-2">COMPANY REPRESENTATIVE:</p>
                <div className="border-b border-gray-400 h-12"></div>
                <p className="text-xs text-gray-600 mt-1">Print Name: WorkCentral Team</p>
                <p className="text-xs text-gray-600">Date: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          )}
          
          {currentPage === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">4. CONFIDENTIALITY</h3>
                <p>
                  Both parties acknowledge that they may have access to confidential 
                  information during the course of this Agreement. Both parties agree 
                  to maintain the confidentiality of such information.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">5. TERMINATION</h3>
                <p>
                  Either party may terminate this Agreement with thirty (30) days 
                  written notice to the other party.
                </p>
              </div>
            </div>
          )}
          
          {currentPage === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">6. GOVERNING LAW</h3>
                <p>
                  This Agreement shall be governed by and construed in accordance 
                  with the laws of the Federal Republic of Nigeria.
                </p>
              </div>
              
              <div className="mt-8">
                <h3 className="font-semibold mb-2">7. ENTIRE AGREEMENT</h3>
                <p>
                  This Agreement constitutes the entire agreement between the parties 
                  and supersedes all prior negotiations, representations, or agreements.
                </p>
              </div>
              
              <div className="mt-16 text-center">
                <p className="text-sm text-gray-600">
                  --- END OF DOCUMENT ---
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Card className="w-full">
      <CardContent className="p-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleZoomOut} disabled={zoom <= 50}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[60px] text-center">{zoom}%</span>
            <Button variant="outline" size="sm" onClick={handleZoomIn} disabled={zoom >= 200}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleRotate}>
              <RotateCw className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrevPage} disabled={currentPage <= 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium">
              {currentPage} of {totalPages}
            </span>
            <Button variant="outline" size="sm" onClick={handleNextPage} disabled={currentPage >= totalPages}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {/* PDF Content */}
        <div className="p-4 bg-gray-50 min-h-[500px] flex items-center justify-center overflow-auto">
          {fileUrl ? (
            renderPDFPage()
          ) : (
            <div className="text-center text-muted-foreground">
              <FileText className="h-16 w-16 mx-auto mb-4" />
              <p>No document loaded</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};