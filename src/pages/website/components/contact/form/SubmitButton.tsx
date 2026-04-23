
import React from 'react';
import { Button } from "@/components/ui/button";

interface SubmitButtonProps {
  isDemoRequest: boolean;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ isDemoRequest }) => {
  return (
    <Button type="submit" className="w-full">
      {isDemoRequest ? 'Schedule Demo' : 'Send Message'}
    </Button>
  );
};

export default SubmitButton;
