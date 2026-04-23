import QRCode from 'qrcode';
import jsPDF from 'jspdf';

export interface BadgeData {
  visitorName: string;
  company: string;
  hostName?: string;
  badgeNumber: string;
  validFrom: string;
  validUntil?: string;
  accessAreas?: string[];
  photoUrl?: string;
  qrData: string;
  // Feedback integration fields
  feedbackUrl?: string;
  visitorId: string;
  locationId: string;
  purposeOfVisit: string;
}

/**
 * Map visitor purpose to service type for feedback
 */
const mapPurposeToServiceType = (purpose: string): string => {
  const purposeLower = purpose?.toLowerCase() || '';
  if (purposeLower.includes('meeting')) return 'meeting_rooms';
  if (purposeLower.includes('training') || purposeLower.includes('workshop')) return 'training_services';
  if (purposeLower.includes('private') || purposeLower.includes('office')) return 'private_office';
  if (purposeLower.includes('tour') || purposeLower.includes('coworking')) return 'workspace_booking';
  if (purposeLower.includes('event')) return 'shared_spaces';
  return 'workspace_booking'; // Default fallback
};

/**
 * Generate QR code data URL for visitor badge
 */
export async function generateQRCode(data: string): Promise<string> {
  try {
    return await QRCode.toDataURL(data, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    throw new Error('QR code generation failed');
  }
}

/**
 * Generate badge PDF for printing
 */
export async function generateBadgePDF(badgeData: BadgeData): Promise<Blob> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [54, 86] // Standard ID card size
  });

  try {
    // Generate access control QR code
    const qrCodeUrl = await generateQRCode(badgeData.qrData);
    
    // Generate feedback QR code if feedbackUrl is provided
    let feedbackQrCodeUrl: string | null = null;
    if (badgeData.feedbackUrl) {
      feedbackQrCodeUrl = await generateQRCode(badgeData.feedbackUrl);
    } else if (badgeData.visitorId && badgeData.locationId) {
      // Auto-generate feedback URL if not provided
      const service = mapPurposeToServiceType(badgeData.purposeOfVisit);
      const feedbackUrl = `${window.location.origin}/feedback?service=${service}&locationId=${badgeData.locationId}&stage=post_service&visitorId=${badgeData.visitorId}`;
      feedbackQrCodeUrl = await generateQRCode(feedbackUrl);
    }

    // Background
    pdf.setFillColor(248, 250, 252);
    pdf.rect(0, 0, 54, 86, 'F');

    // Header
    pdf.setFillColor(59, 130, 246);
    pdf.rect(0, 0, 54, 15, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.text('VISITOR', 27, 6, { align: 'center' });
    pdf.text('BADGE', 27, 12, { align: 'center' });

    // Badge Number
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(6);
    pdf.text(`#${badgeData.badgeNumber}`, 2, 19);

    // Visitor Name
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    const nameLines = pdf.splitTextToSize(badgeData.visitorName, 50);
    pdf.text(nameLines, 27, 25, { align: 'center' });

    // Company
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    const companyLines = pdf.splitTextToSize(badgeData.company, 50);
    pdf.text(companyLines, 27, 35, { align: 'center' });

    // Host
    if (badgeData.hostName) {
      pdf.setFontSize(7);
      pdf.text(`Host: ${badgeData.hostName}`, 27, 43, { align: 'center' });
    }

    // Access QR Code (moved up slightly to make room for feedback QR)
    pdf.addImage(qrCodeUrl, 'PNG', 17, 45, 20, 20);

    // Valid dates
    pdf.setFontSize(6);
    pdf.text(`Valid: ${new Date(badgeData.validFrom).toLocaleDateString()}`, 27, 68, { align: 'center' });
    if (badgeData.validUntil) {
      pdf.text(`Until: ${new Date(badgeData.validUntil).toLocaleDateString()}`, 27, 71, { align: 'center' });
    }

    // Feedback QR Code (new)
    if (feedbackQrCodeUrl) {
      pdf.setFontSize(5);
      pdf.setFont('helvetica', 'normal');
      pdf.text('📱 Scan for feedback after your visit', 27, 76, { align: 'center' });
      pdf.addImage(feedbackQrCodeUrl, 'PNG', 19.5, 77, 15, 15); // Smaller QR code
    }

    // Access areas
    if (badgeData.accessAreas && badgeData.accessAreas.length > 0) {
      pdf.setFontSize(5);
      const startY = feedbackQrCodeUrl ? 94 : 82;
      pdf.text('Access:', 2, startY);
      const areas = badgeData.accessAreas.join(', ');
      const areaLines = pdf.splitTextToSize(areas, 45);
      pdf.text(areaLines, 12, startY);
    }

    return pdf.output('blob');
  } catch (error) {
    console.error('Failed to generate badge PDF:', error);
    throw new Error('Badge PDF generation failed');
  }
}

/**
 * Print badge directly
 */
export async function printBadge(badgeData: BadgeData): Promise<void> {
  try {
    const pdfBlob = await generateBadgePDF(badgeData);
    const url = URL.createObjectURL(pdfBlob);
    
    const printWindow = window.open(url, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
        setTimeout(() => {
          printWindow.close();
          URL.revokeObjectURL(url);
        }, 1000);
      };
    }
  } catch (error) {
    console.error('Failed to print badge:', error);
    throw error;
  }
}

/**
 * Download badge as PDF
 */
export async function downloadBadge(badgeData: BadgeData): Promise<void> {
  try {
    const pdfBlob = await generateBadgePDF(badgeData);
    const url = URL.createObjectURL(pdfBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `visitor-badge-${badgeData.badgeNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download badge:', error);
    throw error;
  }
}