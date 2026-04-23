
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ServiceRequestForm from './ServiceRequestForm';

interface ServiceRequestDialogProps {
  isOpen: boolean;
  onClose: () => void;
  initialService?: string;
}

const ServiceRequestDialog: React.FC<ServiceRequestDialogProps> = ({ 
  isOpen, 
  onClose,
  initialService
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Request Recruitment Service</DialogTitle>
          <DialogDescription>
            Tell us about your recruitment needs and our team will contact you shortly.
          </DialogDescription>
        </DialogHeader>
        <ServiceRequestForm 
          initialService={initialService} 
          onSuccess={onClose}
          onCancel={onClose}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestDialog;
