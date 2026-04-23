
import React from 'react';
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Clock } from "lucide-react";

interface FormActionsProps {
  isSubmitting: boolean;
  onClose: () => void;
  isEditMode: boolean;
}

const FormActions: React.FC<FormActionsProps> = ({ 
  isSubmitting, 
  onClose, 
  isEditMode 
}) => {
  return (
    <DialogFooter>
      <Button 
        type="button" 
        variant="outline" 
        onClick={onClose}
        disabled={isSubmitting}
      >
        Cancel
      </Button>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Clock className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          isEditMode ? 'Update Deal' : 'Add Deal'
        )}
      </Button>
    </DialogFooter>
  );
};

export default FormActions;
