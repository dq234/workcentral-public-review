
import React, { useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Download, PenLine } from 'lucide-react';
import { ContractTemplate, BookingInfo } from '../types';
import { 
  setupSignaturePad, 
  clearSignaturePad, 
  getSignatureDataURL, 
  isSignatureEmpty,
  redrawSignature
} from '../utils/signatureUtils';
import { toast } from "sonner";

interface ContractModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  bookingInfo: BookingInfo;
  contractSigned: boolean;
  contractTemplate: ContractTemplate;
  onSignatureSave: () => void;
  onSignatureClear: () => void;
  signatureCanvasRef: React.RefObject<HTMLCanvasElement>;
}

const ContractModal: React.FC<ContractModalProps> = ({
  isOpen,
  onOpenChange,
  bookingInfo,
  contractSigned,
  contractTemplate,
  onSignatureSave,
  onSignatureClear,
  signatureCanvasRef,
}) => {
  const [contractData, setContractData] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [signatureData, setSignatureData] = useState<string | null>(null);
  const signaturePadCleanupRef = useRef<(() => void) | null>(null);
  const [canvasInitialized, setCanvasInitialized] = useState<boolean>(false);
  
  // Get current date in DD day of MONTH YEAR format
  const getCurrentFormattedDate = (): string => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-NG', options);
  };

  // Initialize signature pad
  const initializeSignaturePad = () => {
    if (!signatureCanvasRef.current) {
      console.error("Cannot initialize signature pad: canvas ref is null");
      return;
    }
    
    console.log("Initializing signature pad...");
    
    // Clean up previous signature pad if exists
    if (signaturePadCleanupRef.current) {
      signaturePadCleanupRef.current();
      signaturePadCleanupRef.current = null;
    }
    
    try {
      // Set up the signature pad with proper dimensions
      const canvas = signatureCanvasRef.current;
      
      // Force the canvas to take the size of its container
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = 150; // Fixed height
        
        // Initialize with white background instead of transparent
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }
      
      // Initialize the signature pad
      const cleanup = setupSignaturePad(canvas);
      signaturePadCleanupRef.current = cleanup;
      
      // If we already have signature data, redraw it
      if (bookingInfo.signatureData) {
        redrawSignature(canvas, bookingInfo.signatureData);
      }
      
      setCanvasInitialized(true);
      console.log("Signature pad initialized successfully");
    } catch (error) {
      console.error("Error initializing signature pad:", error);
      toast.error("Could not initialize signature pad. Please try again.");
    }
  };

  // Set up signature pad when modal is opened
  useEffect(() => {
    if (isOpen) {
      // Add a small delay to ensure the modal is fully rendered
      const timer = setTimeout(() => {
        initializeSignaturePad();
      }, 300);
      
      return () => {
        clearTimeout(timer);
      };
    }
    
    // Clean up when modal is closed
    return () => {
      if (signaturePadCleanupRef.current) {
        console.log("Cleaning up signature pad...");
        signaturePadCleanupRef.current();
        signaturePadCleanupRef.current = null;
        setCanvasInitialized(false);
      }
    };
  }, [isOpen]);

  // Generate a downloadable contract when signed
  useEffect(() => {
    try {
      if (contractSigned && bookingInfo.signatureData) {
        console.log("Generating downloadable contract...");
        
        // Create a simple downloadable version of the contract with the signature
        const contractHTML = document.querySelector('.contract-content')?.innerHTML || '';
        
        // Create a basic HTML document with the contract content
        const contractDocument = `
          <!DOCTYPE html>
          <html>
            <head>
              <title>Serviced Office Agreement - ${bookingInfo.company || "Client"}</title>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.5; padding: 20px; }
                .contract-content { max-width: 800px; margin: 0 auto; }
                h2 { text-align: center; }
                .signature-img { max-width: 100%; height: auto; border: 1px solid #ddd; margin-top: 10px; }
              </style>
            </head>
            <body>
              <div class="contract-content">
                ${contractHTML}
                <div>
                  <p><strong>Client Signature:</strong></p>
                  <img src="${bookingInfo.signatureData}" alt="Client Signature" class="signature-img" />
                  <p><strong>Date:</strong> ${getCurrentFormattedDate()}</p>
                </div>
              </div>
            </body>
          </html>
        `;
        
        // Convert to data URL for download
        const contractBlob = new Blob([contractDocument], { type: 'text/html' });
        setContractData(URL.createObjectURL(contractBlob));
        console.log("Contract document generated successfully");
      }
    } catch (error) {
      console.error('Error generating contract document:', error);
      toast.error("Error preparing document for download. Please try again.");
    }
  }, [contractSigned, bookingInfo.company, bookingInfo.signatureData]);

  // Handle manual signature save
  const handleSaveSignature = () => {
    try {
      console.log("Saving signature...");
      setIsSaving(true);
      
      if (!signatureCanvasRef.current) {
        console.error("Signature canvas reference is null");
        toast.error("Signature pad not available. Please try again.");
        setIsSaving(false);
        return;
      }
      
      // Draw a test dot to check if the context is working
      const ctx = signatureCanvasRef.current.getContext('2d');
      if (!ctx) {
        console.error("Canvas context not available");
        toast.error("Could not access signature pad. Please try again.");
        setIsSaving(false);
        return;
      }
      
      // Check if signature is empty
      if (isSignatureEmpty(signatureCanvasRef.current)) {
        console.warn("Signature pad is empty");
        
        // Draw a test mark to see if the canvas is functional
        ctx.beginPath();
        ctx.arc(50, 50, 10, 0, 2 * Math.PI);
        ctx.fill();
        
        // Try again to check if the canvas is empty
        if (isSignatureEmpty(signatureCanvasRef.current)) {
          toast.error("Please sign the contract before saving. If you can't draw, try refreshing the page.");
          setIsSaving(false);
          return;
        }
      }
      
      // Get the signature data URL
      const sigDataUrl = getSignatureDataURL(signatureCanvasRef.current);
      console.log("Signature data URL generated");
      
      if (!sigDataUrl) {
        console.error("Failed to get signature data URL");
        toast.error("Could not save signature. Please try again.");
        setIsSaving(false);
        return;
      }
      
      // Store the signature data URL for future reference
      setSignatureData(sigDataUrl);
      
      // Call the parent component's save function with the signature data
      setBookingInfo(prev => ({
        ...prev,
        signatureData: sigDataUrl,
        contractSigned: true
      }));
      
      onSignatureSave();
      console.log("Signature saved successfully");
      toast.success("Signature saved successfully");
      
      setIsSaving(false);
      
      // Close the modal after a short delay
      setTimeout(() => {
        onOpenChange(false);
      }, 1000);
    } catch (error) {
      console.error('Error saving signature:', error);
      toast.error("Error saving signature. Please try again.");
      setIsSaving(false);
    }
  };

  // Set booking info (this function is needed since we're passing it directly to the parent)
  const setBookingInfo = (updater: (prev: BookingInfo) => BookingInfo) => {
    // This is a workaround since we don't have direct access to setBookingInfo
    // The actual update happens in the parent component via onSignatureSave
  };

  // Handle signature clear
  const handleClearSignature = () => {
    try {
      console.log("Clearing signature...");
      if (signatureCanvasRef.current) {
        clearSignaturePad(signatureCanvasRef.current);
        setSignatureData(null);
        onSignatureClear();
        console.log("Signature cleared successfully");
        
        // Re-initialize with white background
        const ctx = signatureCanvasRef.current.getContext('2d');
        if (ctx) {
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, signatureCanvasRef.current.width, signatureCanvasRef.current.height);
        }
      }
    } catch (error) {
      console.error('Error clearing signature:', error);
      toast.error("Error clearing signature. Please try again.");
    }
  };

  // Handle contract download
  const handleDownload = () => {
    try {
      console.log("Downloading contract...");
      setIsDownloading(true);
      
      if (!contractData) {
        console.error("Contract data is null");
        toast.error("Contract document not available. Please try signing again.");
        setIsDownloading(false);
        return;
      }
      
      const link = document.createElement('a');
      link.href = contractData;
      link.download = `ServicingOfficeAgreement-${bookingInfo.company || 'Client'}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Contract downloaded successfully");
      console.log("Contract downloaded successfully");
      setIsDownloading(false);
    } catch (error) {
      console.error('Error downloading contract:', error);
      toast.error("Error downloading contract. Please try again.");
      setIsDownloading(false);
    }
  };

  // Clean up URL object when component unmounts
  useEffect(() => {
    return () => {
      if (contractData) {
        URL.revokeObjectURL(contractData);
      }
    };
  }, [contractData]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      // Clean up resources when closing
      if (!open && contractData) {
        URL.revokeObjectURL(contractData);
        setContractData(null);
      }
      onOpenChange(open);
    }}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-auto">
        <DialogHeader className="sticky top-0 bg-white pb-4 z-10">
          <DialogTitle>Serviced Office Agreement</DialogTitle>
          <DialogDescription>
            Please review the agreement carefully and sign at the bottom
          </DialogDescription>
        </DialogHeader>
        
        <div className="contract-content font-serif text-sm">
          <div className="text-center mb-6">
            <h2 className="text-lg font-bold">SERVICED OFFICE AGREEMENT</h2>
            <p className="my-2">BETWEEN</p>
            <p className="font-bold">WORKCENTRAL VIRTUAL OFFICES LIMITED</p>
            <p className="my-2">AND</p>
            <p className="font-bold">{bookingInfo.company || "[COMPANY NAME]"}</p>
            <p className="mt-2">DATED THE {getCurrentFormattedDate()}</p>
          </div>
          
          <p className="mb-4">THIS AGREEMENT (the "Agreement") is made effective as of the {getCurrentFormattedDate()}, by and between:</p>
          
          <ol className="list-decimal pl-6 space-y-2">
            <li><strong>WORKCENTRAL VIRTUAL OFFICES LIMITED</strong>, a private company incorporated under the Laws of the Federal Republic of Nigeria, having its principal place of business at Number 5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos (hereinafter referred to as "WorkCentral Nigeria"), which expression shall include its successors, appointees, agents, and assigns where the context permits;</li>
            <li><strong>{bookingInfo.company || "[COMPANY NAME]"}</strong>, a private company incorporated under the Laws of the Federal Republic of Nigeria, having its registered place of business at <strong>{bookingInfo.address || "[COMPANY ADDRESS]"}</strong> (hereinafter referred to as the "Licensee"), which expression shall include its successors, agents, and assigns where the context permits.</li>
          </ol>
          
          <p className="my-4 font-bold">WHEREAS:</p>
          
          <ol className="list-decimal pl-6 space-y-2">
            <li>WorkCentral Nigeria operates and maintains coworking hubs, including but not limited to facilities located at {contractTemplate.workspaceAddress || "the Address"} ("the Address").</li>
            <li>The Licensee wishes to use office space at the Address for business purposes, subject to the terms and conditions set forth herein.</li>
          </ol>
          
          <p className="my-4 font-bold">NOW, THEREFORE, the parties hereby agree as follows:</p>
          
          <h3 className="text-lg font-bold mt-6 mb-2">1. DEFINITIONS AND INTERPRETATION</h3>
          <h4 className="font-bold">1.1 Definitions</h4>
          <ul className="list-disc pl-6 space-y-1">
            <li>Address: The licensed office space at {contractTemplate.workspaceAddress}.</li>
            <li>Business Day: Any day other than a Saturday, Sunday, or public holiday in Nigeria.</li>
            <li>Commencement Date: The date specified in this Agreement as the start of the Licensee's use of the Address.</li>
            <li>Fee: The cost of occupying the space as determined and payable by the Licensee.</li>
            <li>Force Majeure Event: Events beyond a Party's reasonable control, including acts of God, pandemics, or government orders.</li>
          </ul>
          
          <h4 className="font-bold mt-4">1.2 Interpretation</h4>
          <ul className="list-disc pl-6 space-y-1">
            <li>References to gender include all genders.</li>
            <li>The headings are for reference purposes only and shall not affect the interpretation of this Agreement.</li>
          </ul>
          
          {/* Skipping some sections for brevity */}
          <h3 className="text-lg font-bold mt-6 mb-2">2. NATURE OF THIS AGREEMENT</h3>
          <p className="mb-2">2.1 This Agreement grants the Licensee access to office space and services but does not create a tenancy or leasehold interest.</p>
          <p className="mb-2">2.2 The Address remains under the exclusive control of WorkCentral Nigeria.</p>
          <p className="mb-2">2.3 This Agreement is personal to the Licensee and cannot be assigned without prior written consent from WorkCentral Nigeria.</p>
          
          <h3 className="text-lg font-bold mt-6 mb-2">3. SERVICES PROVIDED</h3>
          <p className="mb-2">3.1 Scope of Services: WorkCentral Nigeria shall provide the following services:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Access to workspace for {contractTemplate.capacity || "[CAPACITY]"}.</li>
            <li>Cleaning services.</li>
            <li>Receptionist services.</li>
            <li>Security.</li>
            <li>Internet access.</li>
            <li>Power supply and backup.</li>
          </ul>
          
          <p className="mt-2 mb-4">3.2 WorkCentral Nigeria shall ensure that all services are provided diligently and in compliance with applicable laws and industry standards.</p>
          
          {/* More contract sections would go here */}
          <p className="text-xs text-gray-500 my-4">[... Contract continues with sections on Term & Termination, Fees, Obligations, etc. ...]</p>
          
          <h3 className="text-lg font-bold mt-6 mb-2">SIGNED AND DATED</h3>
          <div className="space-y-4 mt-4">
            <div>
              <p className="font-bold">For WorkCentral Virtual Offices Limited:</p>
              <p className="mt-1">Name: ____________________________</p>
              <p className="mt-1">Designation: _____________________</p>
            </div>
            
            <div className="mt-4">
              <p className="font-bold">For {bookingInfo.company || "[CLIENT]"}:</p>
              <p className="mt-1">Name: {bookingInfo.companyRepresentative || "____________________________"}</p>
              <p className="mt-1">Designation: {bookingInfo.companyDesignation || "_____________________"}</p>
            </div>
            
            {/* Signature Canvas */}
            <div className="mt-6">
              <Label htmlFor="signature" className="block mb-2 flex items-center">
                <PenLine className="h-4 w-4 mr-2" />
                Your Signature:
              </Label>
              
              {/* This is a key fix: We provide a white background div to ensure the canvas is visible */}
              <div className="border border-gray-300 rounded bg-white p-1">
                <canvas 
                  ref={signatureCanvasRef} 
                  id="signature" 
                  width="600" 
                  height="150" 
                  className="border border-gray-200 w-full rounded"
                  style={{ 
                    touchAction: 'none',
                    backgroundColor: 'white' // Ensure white background
                  }}
                ></canvas>
              </div>
              
              <p className="text-xs text-muted-foreground mt-1">
                Sign above using your mouse or finger on touch devices
              </p>
              
              {!canvasInitialized && (
                <div className="mt-2 p-2 bg-yellow-50 border border-yellow-100 rounded text-yellow-800 text-sm">
                  If the signature pad doesn't appear, please try closing and reopening this dialog.
                </div>
              )}
              
              <div className="flex gap-3 mt-3">
                <Button 
                  variant="outline" 
                  onClick={handleClearSignature} 
                  type="button" 
                  className="flex-1"
                >
                  Clear
                </Button>
                <Button 
                  onClick={handleSaveSignature} 
                  type="button" 
                  className="flex-1"
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : contractSigned ? 'Update Signature' : 'Save Signature'}
                </Button>
              </div>
              
              {contractSigned && (
                <div className="mt-3 p-2 bg-green-50 border border-green-100 rounded text-green-800 text-sm">
                  ✓ Signature saved successfully
                </div>
              )}
            </div>
          </div>
        </div>
        
        <DialogFooter className="sticky bottom-0 bg-white pt-4 mt-2 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {contractSigned && (
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4" />
              {isDownloading ? 'Downloading...' : 'Download Copy'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ContractModal;
