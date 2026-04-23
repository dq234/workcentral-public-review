
import React from 'react';
import { Button } from "@/components/ui/button";
import { AlertCircle, ExternalLink } from 'lucide-react';

const DisclaimerInfo: React.FC = () => {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
      <div className="flex gap-3">
        <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-blue-800">
            We check your business name against the Corporate Affairs Commission (CAC) database. While we 
            strive for accuracy, the official registration process may have additional requirements.
          </p>
          <Button variant="link" className="text-blue-600 p-0 h-auto mt-2 flex items-center gap-1" asChild>
            <a href="https://pre-reg.cac.gov.ng" target="_blank" rel="noopener noreferrer">
              Visit CAC for official search <ExternalLink className="h-3 w-3" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerInfo;
