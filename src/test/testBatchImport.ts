// Test script to process the customer batch import
import { supabase } from '@/integrations/supabase/client';

const customerBatchData = `Created Time	Last Modified Time	Customer ID	Customer Name	Display Name	Company Name	First Name	Last Name	EmailID	Phone	MobilePhone	Skype Identity	Facebook	Twitter	Payment Terms	Currency Code	Notes	Website	Contact Type	Customer Sub Type	Customer Address ID	Billing Attention	Billing Address	Billing Street2	Billing City	Billing State	Billing Country	Billing Code	Billing Fax	Billing Phone	Shipping Attention	Shipping Address	Shipping Street2	Shipping City	Shipping State	Shipping Country	Shipping Code	Shipping Fax	Shipping Phone	Source	Reference ID	Payment Reminder	Last Sync Time	Status	Tax Rule	Created By	Primary Contact ID	Bank Account Payment	CF.Sign Agreement
2021-09-19 16:16:51	2022-03-13 23:43:42	2857894000000083133	RETECH ENERGY	RETECH ENERGY	Retech Energy	Ronye	Egborge	ronye.egborge@retechenergy.com	 	+447723078156	 	 	 	0	NGN	 	http://www.retechenergy.com	customer	business	2857894000000083133	Retech Energy	3rd Floor, Fortune Towers,	Adeyemo Alakija Street,	Victoria Island	Lagos	Nigeria	 	 	 	Retech Energy	5 Alhaji Tokan Street	Alaka Estate	Surulere	Lagos	Nigeria	101283	 	 	1	 	TRUE	 	active	 	Ilupeju Hub	2857894000000083135	FALSE	FALSE
2021-09-19 16:36:09	2022-05-14 16:13:29	2857894000000083259	AZTECH TECHNOLOGIES LIMITED	AZTECH TECHNOLOGIES LIMITED	Aztech Technologies Limited	Ben	Utulu	ben.utulu@aztech.com.ng	 	+234 802 742 4967	 	 	 	-2	NGN	 	aztech.com.ng	customer	business	2857894000000083259	Aztech Technologies Limited	72B, Adebisi Popoola Crescent,	 	Lekki Phase1	Lagos	Nigeria	 	 	 	Aztech Technologies Limited	5 Alhaji Tokan	Alaka Estate	Surulere	Lagos	Nigeria	101283	 	 	1	 	TRUE	 	active	Tax Rule for VAT	Ilupeju Hub	2857894000000083261	TRUE	FALSE`;

export const testBatchImport = async () => {
  console.log('Starting customer batch import test...');
  
  try {
    // First, parse the CSV data
    console.log('Parsing CSV data...');
    const { data: parseResult, error: parseError } = await supabase.functions.invoke('customer-batch-import', {
      body: {
        action: 'parse_csv_text',
        data: { csvText: customerBatchData }
      }
    });

    if (parseError) {
      console.error('Parse error:', parseError);
      return;
    }

    console.log('Parse result:', parseResult);
    console.log(`Parsed ${parseResult.count} records`);

    // Then process the batch
    console.log('Processing batch...');
    const { data: processResult, error: processError } = await supabase.functions.invoke('customer-batch-import', {
      body: {
        action: 'process_batch',
        data: {
          csvData: parseResult.records,
          batchNumber: 1
        }
      }
    });

    if (processError) {
      console.error('Process error:', processError);
      return;
    }

    console.log('Process result:', processResult);
    console.log('Batch import completed successfully!');

  } catch (error) {
    console.error('Batch import test failed:', error);
  }
};

// Auto-run the test when this file is imported
if (typeof window !== 'undefined') {
  testBatchImport();
}