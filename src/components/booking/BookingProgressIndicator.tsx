
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Save, RotateCcw } from 'lucide-react';
import { useBookingProgress } from '@/hooks/useBookingProgress';
import { useTranslation } from 'react-i18next';

interface BookingProgressIndicatorProps {
  currentStep: number;
  currentData: any;
  onRestoreProgress: (step: number, data: any) => void;
}

export const BookingProgressIndicator: React.FC<BookingProgressIndicatorProps> = ({
  currentStep,
  currentData,
  onRestoreProgress
}) => {
  const { t } = useTranslation();
  const { progress, saveProgress, clearProgress, hasProgress } = useBookingProgress();

  const handleSaveProgress = () => {
    saveProgress(currentStep, currentData);
  };

  const handleRestoreProgress = () => {
    if (progress) {
      onRestoreProgress(progress.step, progress.data);
    }
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveProgress}
            >
              <Save className="w-4 h-4 mr-2" />
              {t('booking.save_progress')}
            </Button>
            
            {hasProgress() && (
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">
                  {t('booking.saved_at_step', { step: progress?.step })}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRestoreProgress}
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  {t('booking.restore')}
                </Button>
              </div>
            )}
          </div>
          
          {hasProgress() && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearProgress}
            >
              {t('booking.clear_saved')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};