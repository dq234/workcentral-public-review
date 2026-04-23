import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar, TrendingDown, Clock, Gift } from 'lucide-react';

export interface LeaveBalance {
  id: string;
  employee_id: string;
  workspace_id: string;
  leave_type: string;
  annual_entitlement: number;
  used_days: number;
  pending_days: number;
  carried_over: number;
  year: number;
}

interface LeaveBalanceCardProps {
  balances: LeaveBalance[];
  employeeName?: string;
}

const LEAVE_TYPE_CONFIG: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  annual: { label: 'Annual Leave', icon: <Calendar className="h-4 w-4" />, color: 'bg-blue-500' },
  sick: { label: 'Sick Leave', icon: <TrendingDown className="h-4 w-4" />, color: 'bg-red-500' },
  maternity: { label: 'Maternity Leave', icon: <Gift className="h-4 w-4" />, color: 'bg-pink-500' },
  paternity: { label: 'Paternity Leave', icon: <Gift className="h-4 w-4" />, color: 'bg-indigo-500' },
  emergency: { label: 'Emergency Leave', icon: <Clock className="h-4 w-4" />, color: 'bg-orange-500' },
  unpaid: { label: 'Unpaid Leave', icon: <Calendar className="h-4 w-4" />, color: 'bg-gray-500' },
  vacation: { label: 'Vacation', icon: <Calendar className="h-4 w-4" />, color: 'bg-green-500' },
};

// Default leave entitlements for Nigeria
const DEFAULT_ENTITLEMENTS: Record<string, number> = {
  annual: 21,
  sick: 12,
  maternity: 90,
  paternity: 14,
  emergency: 5,
  unpaid: 30,
  vacation: 0,
};

const LeaveBalanceCard: React.FC<LeaveBalanceCardProps> = ({ balances, employeeName }) => {
  const currentYear = new Date().getFullYear();
  
  // Merge with defaults for leave types that don't have balances yet
  const allLeaveTypes = Object.keys(LEAVE_TYPE_CONFIG);
  const mergedBalances = allLeaveTypes.map(leaveType => {
    const existing = balances.find(b => b.leave_type === leaveType && b.year === currentYear);
    if (existing) return existing;
    
    return {
      id: `default-${leaveType}`,
      employee_id: '',
      workspace_id: '',
      leave_type: leaveType,
      annual_entitlement: DEFAULT_ENTITLEMENTS[leaveType] || 0,
      used_days: 0,
      pending_days: 0,
      carried_over: 0,
      year: currentYear,
    };
  });

  const calculateRemaining = (balance: LeaveBalance) => {
    const total = balance.annual_entitlement + balance.carried_over;
    return Math.max(0, total - balance.used_days - balance.pending_days);
  };

  const calculateProgress = (balance: LeaveBalance) => {
    const total = balance.annual_entitlement + balance.carried_over;
    if (total === 0) return 0;
    return Math.min(100, ((balance.used_days + balance.pending_days) / total) * 100);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Leave Balances {currentYear}</span>
          {employeeName && (
            <Badge variant="outline" className="font-normal">
              {employeeName}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mergedBalances.map((balance) => {
            const config = LEAVE_TYPE_CONFIG[balance.leave_type] || {
              label: balance.leave_type,
              icon: <Calendar className="h-4 w-4" />,
              color: 'bg-gray-500',
            };
            const remaining = calculateRemaining(balance);
            const progress = calculateProgress(balance);
            const total = balance.annual_entitlement + balance.carried_over;

            return (
              <div
                key={balance.id}
                className="p-4 border rounded-lg space-y-3 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-full ${config.color} text-white`}>
                      {config.icon}
                    </div>
                    <span className="font-medium text-sm">{config.label}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Used / Total</span>
                    <span className="font-medium">
                      {balance.used_days} / {total} days
                    </span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-muted rounded">
                    <div className="font-bold text-lg text-primary">{remaining}</div>
                    <div className="text-muted-foreground">Remaining</div>
                  </div>
                  <div className="p-2 bg-muted rounded">
                    <div className="font-bold text-lg text-warning">{balance.pending_days}</div>
                    <div className="text-muted-foreground">Pending</div>
                  </div>
                  <div className="p-2 bg-muted rounded">
                    <div className="font-bold text-lg text-success">{balance.carried_over}</div>
                    <div className="text-muted-foreground">Carried</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default LeaveBalanceCard;
