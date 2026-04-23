import * as XLSX from 'xlsx';
import { format } from 'date-fns';

export const exportToCSV = (data: any[], filename: string) => {
  if (!data.length) {
    return;
  }

  // Convert data to CSV format
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values with commas, quotes, or line breaks
        if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToExcel = (data: any[], filename: string, sheetName: string = 'Sheet1') => {
  if (!data.length) {
    return;
  }

  // Create workbook and worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Auto-size columns
  const maxWidth = 50;
  const colWidths = Object.keys(data[0]).map(key => {
    const maxLength = Math.max(
      key.length,
      ...data.map(row => String(row[key] ?? '').length)
    );
    return { wch: Math.min(maxLength + 2, maxWidth) };
  });
  worksheet['!cols'] = colWidths;

  // Generate and download file
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export const prepareFeedbackDataForExport = (feedbackData: any[]) => {
  return feedbackData.map(feedback => ({
    'Date': format(new Date(feedback.created_at), 'yyyy-MM-dd HH:mm:ss'),
    'Service Type': feedback.service_type?.replace(/_/g, ' ') || '',
    'Person Type': feedback.person_type?.replace(/_/g, ' ') || '',
    'Overall Rating': feedback.overall_experience || 0,
    'NPS Score': feedback.likelihood_recommend || 0,
    'Business Impact Score': feedback.business_impact_score || 0,
    'Submission Method': feedback.submission_method || 'form',
    'Contact Email': feedback.contact_email || '',
    'Contact Phone': feedback.contact_phone || '',
    'Success Story': feedback.positive_feedback || '',
    'Improvement Suggestions': feedback.improvement_suggestions || '',
    'Feedback ID': feedback.id,
  }));
};
