
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface DocumentAnalysis {
  documentType: string;
  extractedData: Record<string, any>;
  validationErrors: string[];
  recommendations: string[];
  confidence: number;
}

export const useSmartDocumentUpload = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);

  const analyzeDocument = async (file: File): Promise<DocumentAnalysis | null> => {
    setIsAnalyzing(true);
    
    try {
      // Upload file to Supabase storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `documents/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      // Analyze document based on file type and content
      const documentAnalysis = await performDocumentAnalysis(file, publicUrl);
      
      setAnalysis(documentAnalysis);
      return documentAnalysis;
    } catch (error) {
      console.error('Document analysis error:', error);
      toast.error('Failed to analyze document');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const performDocumentAnalysis = async (file: File, url: string): Promise<DocumentAnalysis> => {
    // This is a mock implementation. In production, you'd integrate with
    // OCR services or AI document analysis APIs
    const fileName = file.name.toLowerCase();
    
    let documentType = 'unknown';
    let extractedData = {};
    let validationErrors: string[] = [];
    let recommendations: string[] = [];
    
    // Determine document type based on filename patterns
    if (fileName.includes('certificate') || fileName.includes('cac')) {
      documentType = 'business_certificate';
      recommendations.push('Ensure certificate is current and not expired');
      recommendations.push('Verify business name matches your application');
    } else if (fileName.includes('id') || fileName.includes('passport')) {
      documentType = 'identification';
      recommendations.push('Ensure ID is valid and clearly readable');
      recommendations.push('Check that names match across all documents');
    } else if (fileName.includes('address') || fileName.includes('utility')) {
      documentType = 'address_proof';
      recommendations.push('Document should be dated within last 3 months');
      recommendations.push('Address should match your business address');
    } else if (fileName.includes('memorandum') || fileName.includes('articles')) {
      documentType = 'company_documents';
      recommendations.push('Ensure all required signatures are present');
      recommendations.push('Verify document is properly notarized if required');
    }

    // Mock validation based on file size and type
    if (file.size > 10 * 1024 * 1024) {
      validationErrors.push('File size too large (max 10MB)');
    }
    
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(file.name.split('.').pop()?.toLowerCase() || '')) {
      validationErrors.push('Unsupported file format. Please use PDF, JPG, or PNG');
    }

    return {
      documentType,
      extractedData,
      validationErrors,
      recommendations,
      confidence: validationErrors.length === 0 ? 0.85 : 0.6
    };
  };

  const getDocumentRequirements = (businessType: string, step: string): string[] => {
    const requirements: Record<string, Record<string, string[]>> = {
      'business-registration': {
        'company-limited-by-shares': [
          'Completed CAC Form 2 (Application for Registration)',
          'Completed CAC Form 2A (Statement of Nominal Capital)',
          'Completed CAC Form 4 (Particulars of Directors)',
          'Completed CAC Form 7 (Particulars of Company Secretary)',
          'Certified true copy of Memorandum and Articles of Association',
          'Evidence of payment of registration fees'
        ],
        'business-name': [
          'Completed CAC Form 1 (Application for Registration of Business Name)',
          'Evidence of payment of registration fees',
          'Passport photograph of proprietor(s)',
          'Copy of valid identification (National ID, International Passport, etc.)'
        ]
      }
    };

    return requirements[step]?.[businessType] || [];
  };

  return {
    analyzeDocument,
    isAnalyzing,
    analysis,
    getDocumentRequirements,
    setAnalysis
  };
};
