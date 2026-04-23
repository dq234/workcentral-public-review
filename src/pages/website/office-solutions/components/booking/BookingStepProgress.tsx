
import React from 'react';

interface BookingStepProgressProps {
  currentStep: number;
}

const BookingStepProgress: React.FC<BookingStepProgressProps> = ({ currentStep }) => {
  return (
    <div className="flex items-center justify-between mt-2">
      <div className="w-full flex items-center">
        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${
          currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>1</div>
        <div className={`flex-1 h-1 ${currentStep >= 2 ? 'bg-primary' : 'bg-muted'}`}></div>
        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${
          currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>2</div>
        <div className={`flex-1 h-1 ${currentStep >= 3 ? 'bg-primary' : 'bg-muted'}`}></div>
        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${
          currentStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>3</div>
        <div className={`flex-1 h-1 ${currentStep >= 4 ? 'bg-primary' : 'bg-muted'}`}></div>
        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${
          currentStep >= 4 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        }`}>4</div>
      </div>
    </div>
  );
};

export default BookingStepProgress;
