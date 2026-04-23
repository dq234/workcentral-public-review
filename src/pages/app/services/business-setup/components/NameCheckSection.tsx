
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'sonner';
import { CheckCircle2, XCircle, AlertCircle, Search, Loader2 } from 'lucide-react';
import { checkBusinessName } from '../services/businessNameService';

// Form schema for business name
const formSchema = z.object({
  businessName: z.string()
    .min(3, { message: 'Business name must be at least 3 characters long' })
    .max(100, { message: 'Business name cannot exceed 100 characters' })
    // Use regex to ensure proper business name format
    .regex(/^[a-zA-Z0-9\s.,&'-]+$/, {
      message: 'Business name can only contain letters, numbers, spaces, and basic punctuation',
    }),
});

interface NameCheckSectionProps {
  onValidationSuccess: (businessName: string) => void;
}

const NameCheckSection: React.FC<NameCheckSectionProps> = ({ onValidationSuccess }) => {
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    isAvailable?: boolean;
    similarNames?: string[];
    message?: string;
  } | null>(null);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsChecking(true);
    setCheckResult(null);
    
    try {
      // Call the CAC API through our service
      const result = await checkBusinessName(values.businessName);
      setCheckResult(result);
      
      if (result.isAvailable) {
        onValidationSuccess(values.businessName);
      } else {
        toast.error('Business name is not available');
      }
    } catch (error) {
      console.error('Error checking business name:', error);
      toast.error('Failed to check business name availability. Please try again.');
      setCheckResult({
        isAvailable: false,
        message: 'Error connecting to name check service. Please try again later.'
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Business Name Check</CardTitle>
          <CardDescription>
            Verify if your desired business name is available for registration with the Corporate Affairs Commission (CAC)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter your desired business name"
                          className="flex-1"
                          {...field}
                        />
                        <Button 
                          type="submit" 
                          disabled={isChecking || !form.formState.isValid}
                        >
                          {isChecking ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Checking
                            </>
                          ) : (
                            <>
                              <Search className="mr-2 h-4 w-4" />
                              Check Availability
                            </>
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>

          {checkResult && (
            <div className={`mt-4 p-4 rounded-md ${
              checkResult.isAvailable ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start gap-2">
                {checkResult.isAvailable ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-medium">
                    {checkResult.isAvailable
                      ? 'This business name is available!'
                      : 'This business name is not available'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {checkResult.message}
                  </p>
                  
                  {!checkResult.isAvailable && checkResult.similarNames && checkResult.similarNames.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium">Similar registered names:</p>
                      <ul className="mt-1 space-y-1 text-sm">
                        {checkResult.similarNames.map((name, index) => (
                          <li key={index} className="flex items-center gap-1">
                            <span className="text-xs">•</span> {name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 bg-blue-50 p-4 rounded-md border border-blue-100">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Tips for business name registration</p>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• Business name should be unique and not similar to existing registered names</li>
                  <li>• Avoid using restricted words like "Federal," "National," or "Commission"</li>
                  <li>• Names containing "Nigeria" or "Nigerian" require special approval</li>
                  <li>• Consider checking trademark registrations for potential conflicts</li>
                  <li>• Business names should reflect the nature of your business</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Business Registration Process</CardTitle>
          <CardDescription>
            What to expect during your business registration journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center text-primary font-bold shrink-0">
                1
              </div>
              <div>
                <h3 className="font-medium">Name Availability Check</h3>
                <p className="text-sm text-muted-foreground">Verify your business name is available for registration</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center text-primary font-bold shrink-0">
                2
              </div>
              <div>
                <h3 className="font-medium">Select Registration Package</h3>
                <p className="text-sm text-muted-foreground">Choose the right business structure and registration package</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center text-primary font-bold shrink-0">
                3
              </div>
              <div>
                <h3 className="font-medium">Complete Payment</h3>
                <p className="text-sm text-muted-foreground">Securely pay for your selected registration package</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center text-primary font-bold shrink-0">
                4
              </div>
              <div>
                <h3 className="font-medium">Document Submission</h3>
                <p className="text-sm text-muted-foreground">Provide necessary documentation for processing</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 rounded-full h-8 w-8 flex items-center justify-center text-primary font-bold shrink-0">
                5
              </div>
              <div>
                <h3 className="font-medium">Registration Completion</h3>
                <p className="text-sm text-muted-foreground">Receive your business registration certificate and documentation</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NameCheckSection;
