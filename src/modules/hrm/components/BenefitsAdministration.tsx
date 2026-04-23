import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Heart, 
  Shield, 
  Wallet, 
  Users, 
  Plus, 
  FileText,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Building2,
  Calendar
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface HealthPlan {
  id: string;
  plan_name: string;
  provider_name: string;
  plan_type: string;
  coverage_tier: string;
  annual_premium: number;
  employer_contribution_pct: number;
  is_active: boolean;
}

interface PensionPlan {
  id: string;
  plan_name: string;
  pfa_name: string;
  pfa_code: string;
  employer_contribution_pct: number;
  employee_contribution_pct: number;
  is_active: boolean;
}

interface LifeInsurancePlan {
  id: string;
  plan_name: string;
  provider_name: string;
  plan_type: string;
  coverage_multiplier: number;
  employer_paid: boolean;
  is_active: boolean;
}

// Nigerian PFAs
const NIGERIAN_PFAS = [
  { code: 'ARM', name: 'ARM Pension Managers' },
  { code: 'AIICO', name: 'AIICO Pension Managers' },
  { code: 'CRUSADER', name: 'Crusader Sterling Pensions' },
  { code: 'FIDELITY', name: 'Fidelity Pension Managers' },
  { code: 'FIRST', name: 'First Guarantee Pension' },
  { code: 'IEI', name: 'IEI Anchor Pension Managers' },
  { code: 'LEADWAY', name: 'Leadway Pensure PFA' },
  { code: 'NLPC', name: 'NLPC Pension Fund Administrators' },
  { code: 'NPF', name: 'NPF Pensions' },
  { code: 'OAK', name: 'Oak Pensions' },
  { code: 'PENSIONS', name: 'Pensions Alliance' },
  { code: 'PREMIUM', name: 'Premium Pension' },
  { code: 'SIGMA', name: 'Sigma Pensions' },
  { code: 'STANBIC', name: 'Stanbic IBTC Pension Managers' },
  { code: 'TRUSTFUND', name: 'Trustfund Pensions' },
  { code: 'VERITAS', name: 'Veritas Glanvills Pensions' },
];

export default function BenefitsAdministration() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddPlanDialog, setShowAddPlanDialog] = useState(false);
  const [planType, setPlanType] = useState<'health' | 'pension' | 'life'>('health');

  // Get workspace
  const { data: profile } = useQuery({
    queryKey: ['user_profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  const workspaceId = profile?.workspace_id;

  // Fetch health plans
  const { data: healthPlans = [] } = useQuery({
    queryKey: ['benefit_health_plans', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('benefit_health_plans')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as HealthPlan[];
    },
    enabled: !!workspaceId,
  });

  // Fetch pension plans
  const { data: pensionPlans = [] } = useQuery({
    queryKey: ['benefit_pension_plans', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('benefit_pension_plans')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as PensionPlan[];
    },
    enabled: !!workspaceId,
  });

  // Fetch life insurance plans
  const { data: lifePlans = [] } = useQuery({
    queryKey: ['benefit_life_insurance_plans', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('benefit_life_insurance_plans')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as LifeInsurancePlan[];
    },
    enabled: !!workspaceId,
  });

  // Fetch enrollment counts
  const { data: enrollmentStats } = useQuery({
    queryKey: ['benefit_enrollment_stats', workspaceId],
    queryFn: async () => {
      const [healthEnrollments, pensionEnrollments, lifeEnrollments] = await Promise.all([
        supabase.from('benefit_health_enrollments').select('id', { count: 'exact' }).eq('workspace_id', workspaceId).eq('status', 'active'),
        supabase.from('benefit_pension_enrollments').select('id', { count: 'exact' }).eq('workspace_id', workspaceId).eq('status', 'active'),
        supabase.from('benefit_life_enrollments').select('id', { count: 'exact' }).eq('workspace_id', workspaceId).eq('status', 'active'),
      ]);
      return {
        health: healthEnrollments.count || 0,
        pension: pensionEnrollments.count || 0,
        life: lifeEnrollments.count || 0,
      };
    },
    enabled: !!workspaceId,
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold">Benefits Administration</h2>
          <p className="text-muted-foreground mt-1">
            Manage employee health insurance, pension, and life insurance benefits
          </p>
        </div>
        <Dialog open={showAddPlanDialog} onOpenChange={setShowAddPlanDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Benefit Plan</DialogTitle>
              <DialogDescription>
                Create a new benefit plan for your organization
              </DialogDescription>
            </DialogHeader>
            <AddPlanForm 
              workspaceId={workspaceId} 
              onSuccess={() => {
                setShowAddPlanDialog(false);
                queryClient.invalidateQueries({ queryKey: ['benefit'] });
              }} 
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Health Enrolled</p>
                <p className="text-2xl font-bold">{enrollmentStats?.health || 0}</p>
              </div>
              <div className="p-2 bg-rose-100 rounded-full">
                <Heart className="h-5 w-5 text-rose-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {healthPlans.filter(p => p.is_active).length} active plans
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pension Enrolled</p>
                <p className="text-2xl font-bold">{enrollmentStats?.pension || 0}</p>
              </div>
              <div className="p-2 bg-emerald-100 rounded-full">
                <Wallet className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {pensionPlans.filter(p => p.is_active).length} PFA partners
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Life Insurance</p>
                <p className="text-2xl font-bold">{enrollmentStats?.life || 0}</p>
              </div>
              <div className="p-2 bg-blue-100 rounded-full">
                <Shield className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {lifePlans.filter(p => p.is_active).length} active policies
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Plans</p>
                <p className="text-2xl font-bold">
                  {healthPlans.length + pensionPlans.length + lifePlans.length}
                </p>
              </div>
              <div className="p-2 bg-purple-100 rounded-full">
                <FileText className="h-5 w-5 text-purple-600" />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Across all benefit types
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="health">Health Insurance</TabsTrigger>
          <TabsTrigger value="pension">Pension/PFA</TabsTrigger>
          <TabsTrigger value="life">Life Insurance</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Health Plans Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-rose-500" />
                  Health Insurance Plans
                </CardTitle>
              </CardHeader>
              <CardContent>
                {healthPlans.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <Heart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No health plans configured</p>
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowAddPlanDialog(true)}>
                      Add Health Plan
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {healthPlans.slice(0, 3).map(plan => (
                      <div key={plan.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{plan.plan_name}</p>
                          <p className="text-sm text-muted-foreground">{plan.provider_name}</p>
                        </div>
                        <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                          {plan.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Pension Plans Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-emerald-500" />
                  Pension/PFA Plans
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pensionPlans.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <Wallet className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No pension plans configured</p>
                    <Button variant="outline" size="sm" className="mt-2" onClick={() => setShowAddPlanDialog(true)}>
                      Add PFA Plan
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pensionPlans.slice(0, 3).map(plan => (
                      <div key={plan.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{plan.pfa_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Employer: {plan.employer_contribution_pct}% | Employee: {plan.employee_contribution_pct}%
                          </p>
                        </div>
                        <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                          {plan.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="health">
          <HealthPlansTable plans={healthPlans} workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="pension">
          <PensionPlansTable plans={pensionPlans} workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="life">
          <LifeInsuranceTable plans={lifePlans} workspaceId={workspaceId} />
        </TabsContent>

        <TabsContent value="enrollments">
          <EnrollmentsManager workspaceId={workspaceId} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Sub-components
function AddPlanForm({ workspaceId, onSuccess }: { workspaceId: string | undefined; onSuccess: () => void }) {
  const [planType, setPlanType] = useState<'health' | 'pension' | 'life'>('health');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const table = planType === 'health' 
        ? 'benefit_health_plans' 
        : planType === 'pension' 
          ? 'benefit_pension_plans' 
          : 'benefit_life_insurance_plans';
      
      const { error } = await supabase.from(table).insert({
        ...data,
        workspace_id: workspaceId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Plan created successfully');
      queryClient.invalidateQueries({ queryKey: ['benefit'] });
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(`Failed to create plan: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    
    // Convert numeric fields
    if (data.annual_premium) data.annual_premium = parseFloat(data.annual_premium);
    if (data.employer_contribution_pct) data.employer_contribution_pct = parseFloat(data.employer_contribution_pct);
    if (data.employee_contribution_pct) data.employee_contribution_pct = parseFloat(data.employee_contribution_pct);
    if (data.coverage_multiplier) data.coverage_multiplier = parseFloat(data.coverage_multiplier);
    
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>Plan Type</Label>
        <Select value={planType} onValueChange={(v) => setPlanType(v as any)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="health">Health Insurance</SelectItem>
            <SelectItem value="pension">Pension/PFA</SelectItem>
            <SelectItem value="life">Life Insurance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {planType === 'health' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Plan Name</Label>
              <Input name="plan_name" required placeholder="e.g., Premium Health Plus" />
            </div>
            <div>
              <Label>Provider Name</Label>
              <Input name="provider_name" required placeholder="e.g., HMO Provider Ltd" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Plan Type</Label>
              <Select name="plan_type" defaultValue="hmo">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hmo">HMO</SelectItem>
                  <SelectItem value="ppo">PPO</SelectItem>
                  <SelectItem value="pos">POS</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Coverage Tier</Label>
              <Select name="coverage_tier" defaultValue="individual">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="couple">Couple</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Annual Premium (₦)</Label>
              <Input name="annual_premium" type="number" placeholder="0.00" />
            </div>
            <div>
              <Label>Employer Contribution (%)</Label>
              <Input name="employer_contribution_pct" type="number" placeholder="70" />
            </div>
          </div>
        </>
      )}

      {planType === 'pension' && (
        <>
          <div>
            <Label>Plan Name</Label>
            <Input name="plan_name" required placeholder="e.g., Standard Contributory Pension" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>PFA Provider</Label>
              <Select name="pfa_name" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select PFA" />
                </SelectTrigger>
                <SelectContent>
                  {NIGERIAN_PFAS.map(pfa => (
                    <SelectItem key={pfa.code} value={pfa.name}>
                      {pfa.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>PFA Code</Label>
              <Input name="pfa_code" placeholder="e.g., LEADWAY" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Employer Contribution (%)</Label>
              <Input name="employer_contribution_pct" type="number" defaultValue="10" required />
            </div>
            <div>
              <Label>Employee Contribution (%)</Label>
              <Input name="employee_contribution_pct" type="number" defaultValue="8" required />
            </div>
          </div>
        </>
      )}

      {planType === 'life' && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Plan Name</Label>
              <Input name="plan_name" required placeholder="e.g., Group Life Insurance" />
            </div>
            <div>
              <Label>Provider Name</Label>
              <Input name="provider_name" required placeholder="e.g., Insurance Provider Ltd" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Plan Type</Label>
              <Select name="plan_type" defaultValue="group_term">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="group_term">Group Term Life</SelectItem>
                  <SelectItem value="whole_life">Whole Life</SelectItem>
                  <SelectItem value="ad_d">AD&D</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Coverage Multiplier (x salary)</Label>
              <Input name="coverage_multiplier" type="number" step="0.5" defaultValue="2" />
            </div>
          </div>
        </>
      )}

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Creating...' : 'Create Plan'}
        </Button>
      </div>
    </form>
  );
}

function HealthPlansTable({ plans, workspaceId }: { plans: HealthPlan[]; workspaceId?: string }) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Health Insurance Plans</CardTitle>
        <CardDescription>Manage HMO and health coverage options</CardDescription>
      </CardHeader>
      <CardContent>
        {plans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No health plans configured yet
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan Name</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Annual Premium</TableHead>
                <TableHead>Employer Pays</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map(plan => (
                <TableRow key={plan.id}>
                  <TableCell className="font-medium">{plan.plan_name}</TableCell>
                  <TableCell>{plan.provider_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{plan.plan_type.toUpperCase()}</Badge>
                  </TableCell>
                  <TableCell>{formatCurrency(plan.annual_premium)}</TableCell>
                  <TableCell>{plan.employer_contribution_pct}%</TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function PensionPlansTable({ plans, workspaceId }: { plans: PensionPlan[]; workspaceId?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Pension/PFA Plans</CardTitle>
        <CardDescription>Manage employee pension fund administration</CardDescription>
      </CardHeader>
      <CardContent>
        {plans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No pension plans configured yet
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan Name</TableHead>
                <TableHead>PFA Provider</TableHead>
                <TableHead>PFA Code</TableHead>
                <TableHead>Employer %</TableHead>
                <TableHead>Employee %</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map(plan => (
                <TableRow key={plan.id}>
                  <TableCell className="font-medium">{plan.plan_name}</TableCell>
                  <TableCell>{plan.pfa_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{plan.pfa_code}</Badge>
                  </TableCell>
                  <TableCell>{plan.employer_contribution_pct}%</TableCell>
                  <TableCell>{plan.employee_contribution_pct}%</TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function LifeInsuranceTable({ plans, workspaceId }: { plans: LifeInsurancePlan[]; workspaceId?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Life Insurance Plans</CardTitle>
        <CardDescription>Manage group life and AD&D coverage</CardDescription>
      </CardHeader>
      <CardContent>
        {plans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No life insurance plans configured yet
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan Name</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Coverage</TableHead>
                <TableHead>Paid By</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map(plan => (
                <TableRow key={plan.id}>
                  <TableCell className="font-medium">{plan.plan_name}</TableCell>
                  <TableCell>{plan.provider_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{plan.plan_type.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>{plan.coverage_multiplier}x Salary</TableCell>
                  <TableCell>{plan.employer_paid ? 'Employer' : 'Employee'}</TableCell>
                  <TableCell>
                    <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                      {plan.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function EnrollmentsManager({ workspaceId }: { workspaceId?: string }) {
  const { data: employees } = useQuery({
    queryKey: ['employees_for_benefits', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('id, first_name, last_name, department, position')
        .eq('workspace_id', workspaceId)
        .eq('employment_status', 'full_time');
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  const { data: healthEnrollments } = useQuery({
    queryKey: ['health_enrollments', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('benefit_health_enrollments')
        .select(`
          *,
          employees:employee_id (first_name, last_name),
          plans:plan_id (plan_name, provider_name)
        `)
        .eq('workspace_id', workspaceId);
      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Employee Enrollments</CardTitle>
        <CardDescription>View and manage employee benefit enrollments</CardDescription>
      </CardHeader>
      <CardContent>
        {(!healthEnrollments || healthEnrollments.length === 0) ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No enrollments yet</p>
            <p className="text-sm mt-1">Enroll employees in benefit plans to get started</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Coverage Tier</TableHead>
                <TableHead>Effective Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {healthEnrollments.map((enrollment: any) => (
                <TableRow key={enrollment.id}>
                  <TableCell className="font-medium">
                    {enrollment.employees?.first_name} {enrollment.employees?.last_name}
                  </TableCell>
                  <TableCell>{enrollment.plans?.plan_name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{enrollment.coverage_tier}</Badge>
                  </TableCell>
                  <TableCell>{new Date(enrollment.effective_date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={enrollment.status === 'active' ? 'default' : 'secondary'}>
                      {enrollment.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
