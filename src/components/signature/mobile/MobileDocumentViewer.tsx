import React, { useState } from 'react';
import { NativeButton } from '@/components/mobile/enhanced/NativeButton';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { FileText, Eye, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Document {
  id: string;
  name: string;
  content: string;
  status: 'pending' | 'signed' | 'viewed';
}

interface MobileDocumentViewerProps {
  document: Document;
  onComplete: () => void;
  onCancel: () => void;
  currentIndex: number;
  totalDocuments: number;
}

export const MobileDocumentViewer: React.FC<MobileDocumentViewerProps> = ({
  document,
  onComplete,
  onCancel,
  currentIndex,
  totalDocuments
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasReadDocument, setHasReadDocument] = useState(false);

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.target as HTMLDivElement;
    const scrollPercentage = (target.scrollTop / (target.scrollHeight - target.clientHeight)) * 100;
    
    // Mark as read when scrolled 80% or more
    if (scrollPercentage >= 80 && !hasReadDocument) {
      setHasReadDocument(true);
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="space-y-4 p-4">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center space-x-2">
          <FileText className="h-6 w-6 text-primary" />
          <span className="text-sm text-muted-foreground">
            Document {currentIndex + 1} of {totalDocuments}
          </span>
        </div>
        <h2 className="text-xl font-semibold">{document.name}</h2>
        <Badge variant={hasReadDocument ? "default" : "secondary"}>
          {hasReadDocument ? "Read" : "Please Review"}
        </Badge>
      </div>

      {/* Document Content */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b">
          <button
            onClick={toggleExpanded}
            className="flex items-center justify-between w-full text-left"
          >
            <span className="font-medium">Document Content</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className={cn(
          "transition-all duration-300 overflow-hidden",
          isExpanded ? "max-h-96" : "max-h-32"
        )}>
          <ScrollArea 
            className="h-full p-4"
            onScrollCapture={handleScroll}
          >
            <div className="prose prose-sm max-w-none">
              {document.content.split('\n').map((paragraph, index) => (
                <p key={index} className="mb-3">
                  {paragraph}
                </p>
              ))}
            </div>
          </ScrollArea>
        </div>

        {!isExpanded && (
          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none" />
        )}
      </Card>

      {/* Reading Instructions */}
      {!hasReadDocument && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start space-x-3">
            <Eye className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900 mb-1">Please Review</h3>
              <p className="text-sm text-blue-700">
                {isExpanded 
                  ? "Scroll through the entire document to continue"
                  : "Expand and read the full document to proceed"
                }
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <NativeButton
          onClick={onComplete}
          disabled={!hasReadDocument}
          className="w-full"
          hapticStyle="medium"
        >
          {currentIndex + 1 < totalDocuments 
            ? `Continue to Document ${currentIndex + 2}`
            : "Proceed to Personal Information"
          }
        </NativeButton>

        <NativeButton
          variant="outline"
          onClick={onCancel}
          className="w-full"
        >
          Cancel Process
        </NativeButton>
      </div>

      {/* Progress Indicator */}
      <div className="text-center">
        <div className="flex justify-center space-x-2">
          {Array.from({ length: totalDocuments }, (_, index) => (
            <div
              key={index}
              className={cn(
                "w-2 h-2 rounded-full transition-colors",
                index <= currentIndex ? "bg-primary" : "bg-gray-300"
              )}
            />
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          {hasReadDocument ? "Document reviewed" : "Review required"}
        </p>
      </div>
    </div>
  );
};