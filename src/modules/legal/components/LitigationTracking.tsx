import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Scale, 
  Plus, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Users,
  FileText,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';

const LitigationTracking: React.FC = () => {
  // Mock litigation data
  const litigationCases = [
    {
      id: '1',
      case_number: 'LIT-2025-001',
      title: 'Commercial Dispute - ABC Corp vs WorkCentral',
      case_type: 'Commercial Litigation',
      status: 'Discovery Phase',
      probability_of_success: 75,
      estimated_value: 500000,
      legal_spend: 45000,
      opposing_counsel: 'Smith & Associates',
      internal_counsel: 'John Doe',
      key_dates: [
        { type: 'Discovery Deadline', date: '2025-09-15' },
        { type: 'Mediation', date: '2025-10-20' }
      ]
    },
    {
      id: '2',
      case_number: 'LIT-2025-002',
      title: 'IP Infringement Claim',
      case_type: 'Intellectual Property',
      status: 'Settlement Negotiations',
      probability_of_success: 60,
      estimated_value: 250000,
      legal_spend: 28000,
      opposing_counsel: 'Tech Law Partners',
      internal_counsel: 'Jane Smith',
      key_dates: [
        { type: 'Settlement Conference', date: '2025-08-25' }
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'discovery phase': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'settlement negotiations': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'trial': return 'bg-red-100 text-red-800 border-red-200';
      case 'settled': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 70) return 'text-green-600';
    if (probability >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const totalEstimatedValue = litigationCases.reduce((sum, case_item) => sum + case_item.estimated_value, 0);
  const totalLegalSpend = litigationCases.reduce((sum, case_item) => sum + case_item.legal_spend, 0);
  const averageSuccessRate = litigationCases.reduce((sum, case_item) => sum + case_item.probability_of_success, 0) / litigationCases.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Litigation & Dispute Tracking</h2>
          <p className="text-muted-foreground">Monitor litigation progress, legal spend, and success predictions</p>
        </div>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          New Litigation Case
        </Button>
      </div>

      {/* Litigation Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cases</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{litigationCases.length}</div>
            <p className="text-xs text-muted-foreground">
              Ongoing litigation matters
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total at Stake</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(totalEstimatedValue / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground">
              Estimated case values
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Legal Spend</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(totalLegalSpend / 1000).toFixed(0)}K</div>
            <p className="text-xs text-muted-foreground">
              Total litigation costs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageSuccessRate.toFixed(0)}%</div>
            <p className="text-xs text-muted-foreground">
              Average probability
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Litigation Cases */}
      <div className="grid gap-4">
        {litigationCases.map((litigationCase) => (
          <Card key={litigationCase.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-semibold">{litigationCase.title}</h3>
                    <Badge className={getStatusColor(litigationCase.status)}>
                      {litigationCase.status}
                    </Badge>
                    <Badge variant="outline">
                      {litigationCase.case_type}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      {litigationCase.case_number}
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {litigationCase.internal_counsel}
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      ${litigationCase.estimated_value.toLocaleString()} at stake
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4" />
                      ${litigationCase.legal_spend.toLocaleString()} spent
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    Update Status
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Success Probability</h4>
                  <div className="flex items-center gap-2">
                    <Progress value={litigationCase.probability_of_success} className="flex-1" />
                    <span className={`text-sm font-medium ${getProbabilityColor(litigationCase.probability_of_success)}`}>
                      {litigationCase.probability_of_success}%
                    </span>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Opposing Counsel</h4>
                  <p className="text-sm text-muted-foreground">{litigationCase.opposing_counsel}</p>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">Key Dates</h4>
                  <div className="space-y-1">
                    {litigationCase.key_dates.map((date, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">{date.type}:</span>
                        <span>{new Date(date.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Litigation Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Litigation Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">Cost Analysis</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Total Legal Spend</span>
                  <span className="font-medium">${totalLegalSpend.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Average per Case</span>
                  <span className="font-medium">${(totalLegalSpend / litigationCases.length).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Projected Total Costs</span>
                  <span className="font-medium">${(totalLegalSpend * 1.3).toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="font-medium">Risk Assessment</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>High Probability Cases</span>
                  <span className="font-medium text-green-600">
                    {litigationCases.filter(c => c.probability_of_success >= 70).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Medium Risk Cases</span>
                  <span className="font-medium text-yellow-600">
                    {litigationCases.filter(c => c.probability_of_success >= 50 && c.probability_of_success < 70).length}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>High Risk Cases</span>
                  <span className="font-medium text-red-600">
                    {litigationCases.filter(c => c.probability_of_success < 50).length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LitigationTracking;