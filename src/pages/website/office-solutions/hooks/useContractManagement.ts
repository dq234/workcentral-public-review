
import { useState, useRef, RefObject } from 'react';
import { toast } from "sonner";
import { BookingInfo, ContractTemplate } from '../types';
import { 
  clearSignaturePad, 
  getSignatureDataURL, 
  isSignatureEmpty
} from '../utils/signatureUtils';

export const useContractManagement = (
  bookingInfo: BookingInfo,
  setBookingInfo: React.Dispatch<React.SetStateAction<BookingInfo>>
) => {
  // Contract modal states
  const [isContractOpen, setIsContractOpen] = useState<boolean>(false);
  const [contractTemplate, setContractTemplate] = useState<ContractTemplate>({
    clientName: "",
    clientAddress: "",
    workspaceAddress: "",
    startDate: "",
    duration: "",
    capacity: "",
    signingDate: new Date().toISOString().split('T')[0],
    companyRepresentative: "",
    companyDesignation: ""
  });
  
  // Refs
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  
  // Handle contract signing
  const openContractModal = () => {
    console.log("Opening contract modal...");
    
    // Set up contract template with booking info
    if (bookingInfo.spaceName) {
      setContractTemplate({
        clientName: bookingInfo.company,
        clientAddress: bookingInfo.address,
        workspaceAddress: bookingInfo.location, // We might want to update this when we have more specific address
        startDate: new Date(bookingInfo.startDate).toLocaleDateString('en-NG'),
        duration: bookingInfo.duration,
        capacity: "", // Need to update this with the selected space capacity
        signingDate: new Date().toISOString().split('T')[0],
        companyRepresentative: bookingInfo.companyRepresentative || "",
        companyDesignation: bookingInfo.companyDesignation || ""
      });
    }
    
    // Open contract modal
    setIsContractOpen(true);
  };
  
  // Handle signature clear
  const handleSignatureClear = () => {
    console.log("Clearing signature...");
    
    if (signatureCanvasRef.current) {
      clearSignaturePad(signatureCanvasRef.current);
      
      // Update booking info to reflect cleared signature
      setBookingInfo(prev => ({
        ...prev,
        signatureData: undefined,
        contractSigned: false
      }));
    }
  };
  
  // Handle signature save
  const handleSignatureSave = () => {
    console.log("Saving signature...");
    
    if (signatureCanvasRef.current) {
      // Check if signature is empty
      if (isSignatureEmpty(signatureCanvasRef.current)) {
        console.warn("Signature pad is empty");
        toast.error("Please sign the contract before saving");
        return;
      }
      
      try {
        // Get signature data
        const signatureData = getSignatureDataURL(signatureCanvasRef.current);
        console.log("Signature data URL generated successfully");
        
        // Update booking info with signature data
        setBookingInfo(prev => ({
          ...prev,
          signatureData,
          contractSigned: true
        }));
        
        // Show success toast
        toast.success("Contract signed successfully");
        
        // Close contract modal after a brief delay to allow the success message to be seen
        setTimeout(() => {
          setIsContractOpen(false);
        }, 1000);
      } catch (error) {
        console.error("Error saving signature:", error);
        toast.error("Failed to save signature. Please try again.");
      }
    } else {
      console.error("Signature canvas reference is null");
      toast.error("Signature pad not available. Please try again.");
    }
  };

  return {
    isContractOpen,
    setIsContractOpen,
    contractTemplate,
    signatureCanvasRef,
    openContractModal,
    handleSignatureClear,
    handleSignatureSave
  };
};
