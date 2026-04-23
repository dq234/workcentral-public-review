import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, Check, MessageCircle, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { buildShareLink, copyToClipboard, shareViaWhatsApp } from '@/utils/shareLinks';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ResourceForSharing {
  id: string;
  name: string;
  location_id?: string | null;
  public_slug?: string | null;
  location_slug?: string | null;
}

interface LocationForSharing {
  id?: string;
  name?: string;
  slug?: string;
}

interface ShareResourceActionsProps {
  resource: ResourceForSharing;
  location?: LocationForSharing;
  variant?: 'default' | 'compact' | 'icon' | 'dropdown';
  className?: string;
}

/**
 * Reusable share actions component for resources
 * Shows Copy Link and WhatsApp share buttons
 */
export const ShareResourceActions: React.FC<ShareResourceActionsProps> = ({
  resource,
  location,
  variant = 'default',
  className = ''
}) => {
  const [copied, setCopied] = useState(false);

  const locationName = location?.name || 'Workcentral';
  const shareUrl = buildShareLink(resource, location);

  const handleCopyLink = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    
    const success = await copyToClipboard(shareUrl);
    
    if (success) {
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Failed to copy link');
    }
  };

  const handleWhatsAppShare = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    e?.preventDefault();
    shareViaWhatsApp(resource.name, locationName, shareUrl);
  };

  // Dropdown variant - single button with menu
  if (variant === 'dropdown') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className={className}>
            <Share2 className="h-4 w-4 mr-2" />
            Share
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleCopyLink}>
            {copied ? (
              <Check className="h-4 w-4 mr-2 text-green-600" />
            ) : (
              <Copy className="h-4 w-4 mr-2" />
            )}
            Copy Link
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleWhatsAppShare}>
            <MessageCircle className="h-4 w-4 mr-2" />
            Share via WhatsApp
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Icon variant - just icons, no text
  if (variant === 'icon') {
    return (
      <div className={`flex gap-1 ${className}`}>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleCopyLink}
          title="Copy Link"
          className="h-8 w-8"
        >
          {copied ? (
            <Check className="h-4 w-4 text-green-600" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleWhatsAppShare}
          title="Share via WhatsApp"
          className="h-8 w-8"
        >
          <MessageCircle className="h-4 w-4 text-green-600" />
        </Button>
      </div>
    );
  }

  // Compact variant - small buttons
  if (variant === 'compact') {
    return (
      <div className={`flex gap-2 ${className}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={handleCopyLink}
          className="text-xs h-7 px-2"
        >
          {copied ? (
            <Check className="h-3 w-3 mr-1 text-green-600" />
          ) : (
            <Copy className="h-3 w-3 mr-1" />
          )}
          {copied ? 'Copied!' : 'Copy'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleWhatsAppShare}
          className="text-xs h-7 px-2"
        >
          <MessageCircle className="h-3 w-3 mr-1 text-green-600" />
          WhatsApp
        </Button>
      </div>
    );
  }

  // Default variant
  return (
    <div className={`flex gap-2 ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={handleCopyLink}
      >
        {copied ? (
          <Check className="h-4 w-4 mr-2 text-green-600" />
        ) : (
          <Copy className="h-4 w-4 mr-2" />
        )}
        {copied ? 'Copied!' : 'Copy Link'}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleWhatsAppShare}
      >
        <MessageCircle className="h-4 w-4 mr-2 text-green-600" />
        WhatsApp
      </Button>
    </div>
  );
};

export default ShareResourceActions;
