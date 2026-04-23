import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface FeedbackQRCodeProps {
  visitorId: string;
  locationId: string;
  purposeOfVisit: string;
}

const mapPurposeToServiceType = (purpose: string): string => {
  const purposeLower = purpose?.toLowerCase() || '';
  if (purposeLower.includes('meeting')) return 'meeting_rooms';
  if (purposeLower.includes('training') || purposeLower.includes('workshop')) return 'training_services';
  if (purposeLower.includes('private') || purposeLower.includes('office')) return 'private_office';
  if (purposeLower.includes('tour') || purposeLower.includes('coworking')) return 'workspace_booking';
  if (purposeLower.includes('event')) return 'shared_spaces';
  return 'workspace_booking';
};

export const FeedbackQRCode: React.FC<FeedbackQRCodeProps> = ({ 
  visitorId, 
  locationId, 
  purposeOfVisit 
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  useEffect(() => {
    const generateQR = async () => {
      const service = mapPurposeToServiceType(purposeOfVisit);
      const feedbackUrl = `${window.location.origin}/visitor-feedback?visit=${visitorId}&name=${encodeURIComponent('')}`;
      
      const dataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: 100,
        margin: 2,
      });
      
      setQrCodeUrl(dataUrl);
    };

    generateQR();
  }, [visitorId, locationId, purposeOfVisit]);

  if (!qrCodeUrl) return null;

  return <img src={qrCodeUrl} alt="Feedback QR Code" />;
};
