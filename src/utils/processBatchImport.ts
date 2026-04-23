// Utility to process the customer batch import
import { supabase } from '@/integrations/supabase/client';

export const processBatchImport = async (csvText: string) => {
  try {
    // Parse the CSV text into structured data
    const { data: parseResult, error: parseError } = await supabase.functions.invoke('customer-batch-import', {
      body: {
        action: 'parse_csv_text',
        data: { csvText }
      }
    });

    if (parseError) throw parseError;

    console.log('Parsed CSV data:', parseResult);

    // Process the parsed data in batches
    const { data: processResult, error: processError } = await supabase.functions.invoke('customer-batch-import', {
      body: {
        action: 'process_batch',
        data: {
          csvData: parseResult.records,
          batchNumber: 1
        }
      }
    });

    if (processError) throw processError;

    return {
      success: true,
      parseResult,
      processResult,
      message: `Successfully processed ${parseResult.count} customer records`
    };

  } catch (error) {
    console.error('Batch import error:', error);
    return {
      success: false,
      error: error.message || 'Import failed'
    };
  }
};