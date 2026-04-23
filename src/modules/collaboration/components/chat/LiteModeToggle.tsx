import { Zap, ZapOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useLiteMode } from '../../hooks/useLiteMode';

export function LiteModeToggle() {
  const { isLiteMode, toggleLiteMode } = useLiteMode();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant={isLiteMode ? 'secondary' : 'ghost'}
            size="sm"
            onClick={toggleLiteMode}
            className="h-8 gap-1.5"
          >
            {isLiteMode ? (
              <>
                <ZapOff className="h-4 w-4" />
                <span className="hidden sm:inline">Lite</span>
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                <span className="hidden sm:inline">Full</span>
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{isLiteMode ? 'Lite mode ON - saving bandwidth' : 'Click to enable lite mode'}</p>
          <p className="text-xs text-muted-foreground">
            {isLiteMode 
              ? 'Disables GIFs, compresses images, lazy-loads attachments'
              : 'Full previews and high-quality uploads'}
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
