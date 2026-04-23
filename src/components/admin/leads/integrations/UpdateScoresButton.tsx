
import React from 'react';
import { Button } from "@/components/ui/button";
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { updateAllLeadScores } from '@/services/leadScoring';

interface UpdateScoresButtonProps {
  isUpdatingScores: boolean;
  setIsUpdatingScores: (isUpdating: boolean) => void;
}

const UpdateScoresButton: React.FC<UpdateScoresButtonProps> = ({
  isUpdatingScores,
  setIsUpdatingScores
}) => {
  const handleUpdateLeadScores = async () => {
    setIsUpdatingScores(true);
    try {
      await updateAllLeadScores();
      toast.success("Lead scores updated successfully");
    } catch (error) {
      console.error("Error updating lead scores:", error);
      toast.error("Failed to update lead scores");
    } finally {
      setIsUpdatingScores(false);
    }
  };

  return (
    <Button
      variant="outline"
      disabled={isUpdatingScores}
      onClick={handleUpdateLeadScores}
    >
      {isUpdatingScores ? (
        <>
          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
          Updating...
        </>
      ) : (
        <>
          <RefreshCw className="mr-2 h-4 w-4" />
          Update Lead Scores
        </>
      )}
    </Button>
  );
};

export default UpdateScoresButton;
