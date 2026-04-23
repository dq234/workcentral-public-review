
import React from 'react';
import UpdateScoresButton from './UpdateScoresButton';

interface IntegrationsHeaderProps {
  isUpdatingScores: boolean;
  setIsUpdatingScores: (isUpdating: boolean) => void;
}

const IntegrationsHeader: React.FC<IntegrationsHeaderProps> = ({
  isUpdatingScores,
  setIsUpdatingScores
}) => {
  return (
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold">Lead Integrations</h2>
      <UpdateScoresButton 
        isUpdatingScores={isUpdatingScores}
        setIsUpdatingScores={setIsUpdatingScores}
      />
    </div>
  );
};

export default IntegrationsHeader;
