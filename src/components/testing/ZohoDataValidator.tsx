import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Database,
  FileText,
  Users,
  Building,
  DollarSign,
  Mail,
  Phone,
  Calendar,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ValidationRule {
  id: string;
  name: string;
  description: string;
  type: 'format' | 'required' | 'business' | 'custom';
  field: string;
  validator: (value: any, record: any, allRecords?: any[]) => { valid: boolean; message?: string };
  severity: 'error' | 'warning' | 'info';
}

interface ValidationResult {
  recordId: string;
  ruleId: string;
  ruleName: string;
  field: string;
  value: any;
  valid: boolean;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

interface ZohoDataValidatorProps {
  data?: any[];
  importType?: string;
  onValidationComplete?: (results: ValidationResult[]) => void;
}

const ZohoDataValidator: React.FC<ZohoDataValidatorProps> = ({
  data = [],
  importType = 'staff',
  onValidationComplete
}) => {
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);
  const [customRules, setCustomRules] = useState<ValidationRule[]>([]);

  // Predefined validation rules
  const validationRules: ValidationRule[] = [
    {
      id: 'email_format',
      name: 'Email Format',
      description: 'Validates email address format',
      type: 'format',
      field: 'email',
      validator: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
          valid: !value || emailRegex.test(value),
          message: value && !emailRegex.test(value) ? 'Invalid email format' : undefined
        };
      },
      severity: 'error'
    },
    {
      id: 'phone_format',
      name: 'Phone Format',
      description: 'Validates phone number format (Nigerian)',
      type: 'format',
      field: 'phone',
      validator: (value) => {
        const phoneRegex = /^(\+234|0)[789]\d{9}$/;
        return {
          valid: !value || phoneRegex.test(value.replace(/\s+/g, '')),
          message: value && !phoneRegex.test(value.replace(/\s+/g, '')) ? 'Invalid Nigerian phone format' : undefined
        };
      },
      severity: 'warning'
    },
    {
      id: 'required_email',
      name: 'Required Email',
      description: 'Email field is required',
      type: 'required',
      field: 'email',
      validator: (value) => ({
        valid: Boolean(value && value.trim()),
        message: !value || !value.trim() ? 'Email is required' : undefined
      }),
      severity: 'error'
    },
    {
      id: 'required_name',
      name: 'Required Name',
      description: 'Name field is required',
      type: 'required',
      field: 'name',
      validator: (value, record) => {
        const fullName = value || `${record.first_name || ''} ${record.last_name || ''}`.trim();
        return {
          valid: Boolean(fullName),
          message: !fullName ? 'Name is required' : undefined
        };
      },
      severity: 'error'
    },
    {
      id: 'date_format',
      name: 'Date Format',
      description: 'Validates date fields',
      type: 'format',
      field: 'date',
      validator: (value) => {
        if (!value) return { valid: true };
        const date = new Date(value);
        return {
          valid: !isNaN(date.getTime()),
          message: isNaN(date.getTime()) ? 'Invalid date format' : undefined
        };
      },
      severity: 'error'
    },
    {
      id: 'amount_format',
      name: 'Amount Format',
      description: 'Validates monetary amounts',
      type: 'format',
      field: 'amount',
      validator: (value) => {
        if (!value) return { valid: true };
        const amount = parseFloat(value);
        return {
          valid: !isNaN(amount) && amount >= 0,
          message: isNaN(amount) || amount < 0 ? 'Invalid amount format' : undefined
        };
      },
      severity: 'error'
    },
    {
      id: 'duplicate_email',
      name: 'Duplicate Email Check',
      description: 'Checks for duplicate email addresses within the dataset',
      type: 'business',
      field: 'email',
      validator: (value, record, allRecords) => {
        if (!value) return { valid: true };
        const duplicates = allRecords?.filter((r: any) => r.email === value) || [];
        return {
          valid: duplicates.length <= 1,
          message: duplicates.length > 1 ? `Duplicate email found ${duplicates.length} times` : undefined
        };
      },
      severity: 'warning'
    },
    {
      id: 'future_start_date',
      name: 'Future Start Date',
      description: 'Warns about future start dates',
      type: 'business',
      field: 'start_date',
      validator: (value) => {
        if (!value) return { valid: true };
        const startDate = new Date(value);
        const today = new Date();
        return {
          valid: startDate <= today,
          message: startDate > today ? 'Start date is in the future' : undefined
        };
      },
      severity: 'warning'
    },
    {
      id: 'reasonable_salary',
      name: 'Reasonable Salary Range',
      description: 'Validates salary is within reasonable range',
      type: 'business',
      field: 'salary',
      validator: (value) => {
        if (!value) return { valid: true };
        const salary = parseFloat(value);
        const minSalary = 30000; // Minimum wage in Nigeria
        const maxSalary = 50000000; // Reasonable maximum
        return {
          valid: salary >= minSalary && salary <= maxSalary,
          message: salary < minSalary ? 'Salary below minimum wage' : 
                   salary > maxSalary ? 'Salary seems unusually high' : undefined
        };
      },
      severity: 'warning'
    }
  ];

  useEffect(() => {
    // Auto-select relevant rules based on import type
    const relevantRules = getRelevantRules(importType);
    setSelectedRules(relevantRules.map(r => r.id));
  }, [importType]);

  const getRelevantRules = (type: string): ValidationRule[] => {
    switch (type) {
      case 'staff':
        return validationRules.filter(r => 
          ['email_format', 'phone_format', 'required_email', 'required_name', 'duplicate_email', 'future_start_date', 'reasonable_salary'].includes(r.id)
        );
      case 'leads':
        return validationRules.filter(r => 
          ['email_format', 'phone_format', 'required_email', 'required_name', 'duplicate_email'].includes(r.id)
        );
      case 'customers':
        return validationRules.filter(r => 
          ['email_format', 'phone_format', 'required_email', 'required_name', 'duplicate_email'].includes(r.id)
        );
      case 'invoices':
        return validationRules.filter(r => 
          ['required_name', 'date_format', 'amount_format'].includes(r.id)
        );
      case 'expenses':
        return validationRules.filter(r => 
          ['date_format', 'amount_format'].includes(r.id)
        );
      default:
        return validationRules;
    }
  };

  const runValidation = async () => {
    if (!data.length) {
      toast.error('No data to validate');
      return;
    }

    setIsValidating(true);
    const results: ValidationResult[] = [];
    const rulesToApply = validationRules.filter(r => selectedRules.includes(r.id));

    try {
      for (let i = 0; i < data.length; i++) {
        const record = data[i];
        
        for (const rule of rulesToApply) {
          let fieldValue = record[rule.field];
          
          // Handle multiple field patterns
          if (!fieldValue && rule.field === 'name') {
            fieldValue = record.name || `${record.first_name || ''} ${record.last_name || ''}`.trim();
          }
          if (!fieldValue && rule.field === 'amount') {
            fieldValue = record.amount || record.total_amount || record.salary;
          }
          if (!fieldValue && rule.field === 'date') {
            fieldValue = record.date || record.start_date || record.invoice_date || record.expense_date;
          }

          const validation = rule.validator(fieldValue, record, data);
          
          if (!validation.valid || validation.message) {
            results.push({
              recordId: record.id || `row_${i + 1}`,
              ruleId: rule.id,
              ruleName: rule.name,
              field: rule.field,
              value: fieldValue,
              valid: validation.valid,
              message: validation.message || 'Validation failed',
              severity: rule.severity
            });
          }
        }
      }

      setValidationResults(results);
      onValidationComplete?.(results);
      
      const errorCount = results.filter(r => r.severity === 'error').length;
      const warningCount = results.filter(r => r.severity === 'warning').length;
      
      if (errorCount === 0 && warningCount === 0) {
        toast.success('All validations passed!');
      } else {
        toast.warning(`Validation completed: ${errorCount} errors, ${warningCount} warnings`);
      }
      
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Validation failed');
    } finally {
      setIsValidating(false);
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'error': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const groupedResults = validationResults.reduce((acc, result) => {
    const key = result.severity;
    if (!acc[key]) acc[key] = [];
    acc[key].push(result);
    return acc;
  }, {} as Record<string, ValidationResult[]>);

  const relevantRules = getRelevantRules(importType);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          Zoho Data Validator
        </CardTitle>
        <CardDescription>
          Comprehensive validation for Zoho migration data to ensure data quality and compliance
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="rules" className="space-y-6">
          <TabsList>
            <TabsTrigger value="rules">Validation Rules</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="rules" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Validation Rules for {importType}</h3>
                <p className="text-sm text-muted-foreground">
                  Select rules to apply during validation
                </p>
              </div>
              <Button onClick={runValidation} disabled={isValidating || !data.length}>
                {isValidating ? 'Validating...' : 'Run Validation'}
              </Button>
            </div>

            <div className="grid gap-3">
              {relevantRules.map((rule) => (
                <Card key={rule.id} className="relative">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id={rule.id}
                        checked={selectedRules.includes(rule.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedRules([...selectedRules, rule.id]);
                          } else {
                            setSelectedRules(selectedRules.filter(id => id !== rule.id));
                          }
                        }}
                        className="rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{rule.name}</h4>
                          <Badge 
                            variant="outline" 
                            className={getSeverityColor(rule.severity)}
                          >
                            {rule.severity}
                          </Badge>
                          <Badge variant="outline">
                            {rule.field}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {rule.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {validationResults.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">
                    No validation results yet. Run validation to see results.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedResults).map(([severity, results]) => (
                  <Card key={severity}>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2">
                        {getSeverityIcon(severity)}
                        {severity.toUpperCase()} ({results.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        {results.slice(0, 10).map((result, index) => (
                          <div 
                            key={`${result.recordId}-${result.ruleId}`}
                            className="flex items-center justify-between p-3 bg-muted/30 rounded"
                          >
                            <div>
                              <p className="font-medium text-sm">{result.ruleName}</p>
                              <p className="text-xs text-muted-foreground">
                                Record: {result.recordId} • Field: {result.field}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Value: {JSON.stringify(result.value)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-medium">{result.message}</p>
                            </div>
                          </div>
                        ))}
                        {results.length > 10 && (
                          <p className="text-sm text-muted-foreground text-center">
                            ... and {results.length - 10} more
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Database className="h-8 w-8 text-blue-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total Records</p>
                      <p className="text-2xl font-bold">{data.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-8 w-8 text-red-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Errors</p>
                      <p className="text-2xl font-bold">
                        {groupedResults.error?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-8 w-8 text-yellow-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Warnings</p>
                      <p className="text-2xl font-bold">
                        {groupedResults.warning?.length || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="h-8 w-8 text-green-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Success Rate</p>
                      <p className="text-2xl font-bold">
                        {data.length > 0 
                          ? Math.round(((data.length - (groupedResults.error?.length || 0)) / data.length) * 100)
                          : 0}%
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {validationResults.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Validation Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <p>
                      <strong>Total Records Validated:</strong> {data.length}
                    </p>
                    <p>
                      <strong>Validation Rules Applied:</strong> {selectedRules.length}
                    </p>
                    <p>
                      <strong>Critical Errors:</strong> {groupedResults.error?.length || 0} 
                      {(groupedResults.error?.length || 0) > 0 && " (Must be fixed before import)"}
                    </p>
                    <p>
                      <strong>Warnings:</strong> {groupedResults.warning?.length || 0}
                      {(groupedResults.warning?.length || 0) > 0 && " (Should be reviewed)"}
                    </p>
                    <p>
                      <strong>Data Quality Score:</strong> 
                      <Badge className="ml-2" variant={
                        (groupedResults.error?.length || 0) === 0 ? "default" : "destructive"
                      }>
                        {data.length > 0 
                          ? Math.round(((data.length - (groupedResults.error?.length || 0)) / data.length) * 100)
                          : 0}%
                      </Badge>
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default ZohoDataValidator;