
import React from 'react';
import { Progress } from "@/components/ui/progress";

interface BusinessSetupProgressProps {
  progress: number;
}

const BusinessSetupProgress = ({ progress }: BusinessSetupProgressProps) => {
  return (
    <div className="mb-8">
      <Progress value={progress} className="h-2 animate-fade-in" />
    </div>
  );
};

export default BusinessSetupProgress;
