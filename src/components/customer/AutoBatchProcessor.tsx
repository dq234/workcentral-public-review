import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Play, CheckCircle, XCircle } from 'lucide-react';

const customerData = `Created Time	Last Modified Time	Customer ID	Customer Name	Display Name	Company Name	First Name	Last Name	EmailID	Phone	MobilePhone	Skype Identity	Facebook	Twitter	Payment Terms	Currency Code	Notes	Website	Contact Type	Customer Sub Type	Customer Address ID	Billing Attention	Billing Address	Billing Street2	Billing City	Billing State	Billing Country	Billing Code	Billing Fax	Billing Phone	Shipping Attention	Shipping Address	Shipping Street2	Shipping City	Shipping State	Shipping Country	Shipping Code	Shipping Fax	Shipping Phone	Source	Reference ID	Payment Reminder	Last Sync Time	Status	Tax Rule	Created By	Primary Contact ID	Bank Account Payment	CF.Sign Agreement
2021-09-19 16:16:51	2022-03-13 23:43:42	2857894000000083133	RETECH ENERGY	RETECH ENERGY	Retech Energy	Ronye	Egborge	ronye.egborge@retechenergy.com	 	+447723078156	 	 	 	0	NGN	 	http://www.retechenergy.com	customer	business	2857894000000083133	Retech Energy	3rd Floor, Fortune Towers,	Adeyemo Alakija Street,	Victoria Island	Lagos	Nigeria	 	 	 	Retech Energy	5 Alhaji Tokan Street	Alaka Estate	Surulere	Lagos	Nigeria	101283	 	 	1	 	TRUE	 	active	 	Ilupeju Hub	2857894000000083135	FALSE	FALSE
2021-09-19 16:36:09	2022-05-14 16:13:29	2857894000000083259	AZTECH TECHNOLOGIES LIMITED	AZTECH TECHNOLOGIES LIMITED	Aztech Technologies Limited	Ben	Utulu	ben.utulu@aztech.com.ng	 	+234 802 742 4967	 	 	 	-2	NGN	 	aztech.com.ng	customer	business	2857894000000083259	Aztech Technologies Limited	72B, Adebisi Popoola Crescent,	 	Lekki Phase1	Lagos	Nigeria	 	 	 	Aztech Technologies Limited	5 Alhaji Tokan	Alaka Estate	Surulere	Lagos	Nigeria	101283	 	 	1	 	TRUE	 	active	Tax Rule for VAT	Ilupeju Hub	2857894000000083261	TRUE	FALSE
2021-09-19 17:26:53	2022-02-03 17:28:59	2857894000000083376	MRMAVERICKE	MRMAVERICKE	MRMavericke	Esther	John	ea@mrmavericke.com	 	+2348135112189	 	 	 	0	NGN	 	mrmavericke.com	customer	business	2857894000000083376	MR Mavericke	Apostolic Church Street	 	 	Lagos	Nigeria	 	 	 	MR Mavericke	5 Alhaji Tokan Street	Alaka Estate	Surulere	Lagos	Nigeria	101283	 	 	1	 	TRUE	 	active	Tax Rule for VAT	Ilupeju Hub	2857894000000083378	TRUE	FALSE`;

interface ProcessResult {
  success: boolean;
  parseResult?: any;
  processResult?: any;
  error?: string;
}

const AutoBatchProcessor: React.FC = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessResult | null>(null);

  const processCustomerBatch = async () => {
    setIsProcessing(true);
    setResult(null);

    try {
      console.log('Starting customer batch import...');
      
      // Parse the CSV data
      const { data: parseResult, error: parseError } = await supabase.functions.invoke('customer-batch-import', {
        body: {
          action: 'parse_csv_text',
          data: { csvText: customerData }
        }
      });

      if (parseError) throw parseError;

      console.log('Parse result:', parseResult);
      toast.success(`Parsed ${parseResult.count} customer records`);

      // Process the batch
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

      console.log('Process result:', processResult);
      
      setResult({
        success: true,
        parseResult,
        processResult
      });

      toast.success(`Successfully processed ${parseResult.count} customer records!`);

    } catch (error) {
      console.error('Batch import error:', error);
      setResult({
        success: false,
        error: error.message || 'Import failed'
      });
      toast.error(`Import failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Play className="h-5 w-5" />
          Customer Batch Processor
        </CardTitle>
        <CardDescription>
          Process the customer batch data you provided. This will import all customer records into the system.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Button 
            onClick={processCustomerBatch} 
            disabled={isProcessing}
            className="flex items-center gap-2"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Processing...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Process Customer Batch
              </>
            )}
          </Button>

          {result && (
            <div className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              <span className={result.success ? 'text-green-600' : 'text-red-600'}>
                {result.success ? 'Import completed successfully' : 'Import failed'}
              </span>
            </div>
          )}
        </div>

        {result?.parseResult && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Import Summary</h4>
            <div className="text-sm space-y-1">
              <div>Records parsed: <span className="font-medium">{result.parseResult.count}</span></div>
              {result.processResult && (
                <>
                  <div>Batch number: <span className="font-medium">{result.processResult.batchNumber}</span></div>
                  <div>Status: <span className="font-medium text-green-600">Completed</span></div>
                </>
              )}
            </div>
          </div>
        )}

        {result?.error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="font-medium text-red-800 mb-2">Error Details</h4>
            <p className="text-sm text-red-600">{result.error}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AutoBatchProcessor;