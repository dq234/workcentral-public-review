import { supabase } from '@/integrations/supabase/client';
import jsPDF from 'jspdf';

export interface EvacuationVisitor {
  id: string;
  first_name: string;
  last_name: string;
  company: string;
  visitor_type: string;
  check_in_time: string;
  host_name?: string;
  location_context?: {
    locationName: string;
    locationCity: string;
  };
  badge_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
}

/**
 * Get current visitors for evacuation list
 */
export async function getCurrentVisitors(workspaceId?: string): Promise<EvacuationVisitor[]> {
  try {
    let query = supabase
      .from('reception_visitors')
      .select(`
        id,
        first_name,
        last_name,
        company,
        visitor_type,
        check_in_time,
        host_name,
        emergency_contact_name,
        emergency_contact_phone
      `)
      .eq('status', 'checked_in')
      .order('check_in_time', { ascending: false });

    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }

    const { data: visitors, error } = await query;
    if (error) throw error;

    // Get badge information separately
    const { data: badges } = await supabase
      .from('visitor_badges')
      .select('visitor_id, badge_number, is_active')
      .eq('is_active', true);

    return visitors?.map(visitor => ({
      ...visitor,
      badge_number: badges?.find(badge => badge.visitor_id === visitor.id)?.badge_number
    })) || [];
  } catch (error) {
    console.error('Error fetching current visitors:', error);
    throw error;
  }
}

/**
 * Generate evacuation list PDF
 */
export async function generateEvacuationListPDF(
  visitors: EvacuationVisitor[],
  workspaceName: string = 'WorkCentral'
): Promise<Blob> {
  const pdf = new jsPDF();
  
  try {
    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('EMERGENCY EVACUATION LIST', 105, 20, { align: 'center' });
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated: ${new Date().toLocaleString()}`, 105, 30, { align: 'center' });
    pdf.text(`Location: ${workspaceName}`, 105, 40, { align: 'center' });
    pdf.text(`Total Visitors: ${visitors.length}`, 105, 50, { align: 'center' });

    // Draw header line
    pdf.setLineWidth(0.5);
    pdf.line(20, 55, 190, 55);

    let yPosition = 70;
    const pageHeight = 280;
    const lineHeight = 20;

    if (visitors.length === 0) {
      pdf.setFontSize(14);
      pdf.text('No visitors currently checked in', 105, yPosition, { align: 'center' });
    } else {
      // Table headers
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Name', 20, yPosition);
      pdf.text('Company', 70, yPosition);
      pdf.text('Badge', 120, yPosition);
      pdf.text('Check-in', 140, yPosition);
      pdf.text('Host', 180, yPosition);
      
      yPosition += 5;
      pdf.line(20, yPosition, 190, yPosition);
      yPosition += 10;

      // Visitor data
      pdf.setFont('helvetica', 'normal');
      visitors.forEach((visitor, index) => {
        // Check if we need a new page
        if (yPosition > pageHeight) {
          pdf.addPage();
          yPosition = 20;
          
          // Repeat headers on new page
          pdf.setFont('helvetica', 'bold');
          pdf.text('Name', 20, yPosition);
          pdf.text('Company', 70, yPosition);
          pdf.text('Badge', 120, yPosition);
          pdf.text('Check-in', 140, yPosition);
          pdf.text('Host', 180, yPosition);
          yPosition += 5;
          pdf.line(20, yPosition, 190, yPosition);
          yPosition += 10;
          pdf.setFont('helvetica', 'normal');
        }

        // Visitor row
        const name = `${visitor.first_name} ${visitor.last_name}`;
        const company = visitor.company || 'N/A';
        const badge = visitor.badge_number || 'No Badge';
        const checkIn = new Date(visitor.check_in_time).toLocaleTimeString();
        const host = visitor.host_name || 'Walk-in';

        pdf.text(name.substring(0, 20), 20, yPosition);
        pdf.text(company.substring(0, 15), 70, yPosition);
        pdf.text(badge, 120, yPosition);
        pdf.text(checkIn, 140, yPosition);
        pdf.text(host.substring(0, 15), 180, yPosition);

        yPosition += lineHeight;

        // Add emergency contact if available
        if (visitor.emergency_contact_name || visitor.emergency_contact_phone) {
          pdf.setFontSize(8);
          pdf.setTextColor(100, 100, 100);
          const emergency = `Emergency: ${visitor.emergency_contact_name || 'N/A'} ${visitor.emergency_contact_phone || ''}`;
          pdf.text(emergency, 25, yPosition - 5);
          pdf.setFontSize(10);
          pdf.setTextColor(0, 0, 0);
        }
      });
    }

    // Footer
    const totalPages = (pdf as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.text(`Page ${i} of ${totalPages}`, 190, 290, { align: 'right' });
      pdf.text('CONFIDENTIAL - For Emergency Use Only', 20, 290);
    }

    return pdf.output('blob');
  } catch (error) {
    console.error('Failed to generate evacuation list PDF:', error);
    throw new Error('Evacuation list PDF generation failed');
  }
}

/**
 * Print evacuation list
 */
export async function printEvacuationList(visitors: EvacuationVisitor[], workspaceName?: string) {
  try {
    const pdfBlob = await generateEvacuationListPDF(visitors, workspaceName);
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
    console.error('Failed to print evacuation list:', error);
    throw error;
  }
}

/**
 * Download evacuation list as PDF
 */
export async function downloadEvacuationList(visitors: EvacuationVisitor[], workspaceName?: string) {
  try {
    const pdfBlob = await generateEvacuationListPDF(visitors, workspaceName);
    const url = URL.createObjectURL(pdfBlob);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const link = document.createElement('a');
    link.href = url;
    link.download = `evacuation-list-${timestamp}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Failed to download evacuation list:', error);
    throw error;
  }
}