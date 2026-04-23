
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

interface PaymentStepProps {
  data: any;
  updateData: (data: any) => void;
}

const PaymentStep = ({ data, updateData }: PaymentStepProps) => {
  const plans = [
    {
      name: 'Free Trial',
      price: '₦0',
      period: '30 days',
      description: 'Perfect for getting started',
      features: [
        'Up to 5 job postings',
        'Up to 50 candidates',
        'Basic reporting',
        'Email support'
      ],
      recommended: true
    },
    {
      name: 'Professional',
      price: '₦15,000',
      period: 'per month',
      description: 'For growing teams',
      features: [
        'Unlimited job postings',
        'Unlimited candidates',
        'Advanced reporting',
        'Priority support',
        'Custom branding',
        'API access'
      ]
    },
    {
      name: 'Enterprise',
      price: 'Contact us',
      period: 'custom pricing',
      description: 'For large organizations',
      features: [
        'Everything in Professional',
        'SSO integration',
        'Advanced security',
        'Dedicated support',
        'Custom integrations',
        'Compliance features'
      ]
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-2">Choose Your Plan</h2>
        <p className="text-gray-600">
          Start with our free trial and upgrade anytime. No credit card required.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {plans.map((plan) => (
          <Card 
            key={plan.name} 
            className={`cursor-pointer transition-all ${
              plan.recommended ? 'ring-2 ring-primary' : 'hover:shadow-md'
            }`}
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {plan.name}
                    {plan.recommended && (
                      <Badge variant="default">Recommended</Badge>
                    )}
                  </CardTitle>
                  <p className="text-gray-600 text-sm mt-1">{plan.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">{plan.price}</div>
                  <div className="text-sm text-gray-500">{plan.period}</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">🎉 Special Launch Offer</h3>
        <p className="text-blue-800 text-sm">
          Start with our free trial and get 50% off your first 3 months when you upgrade to any paid plan.
        </p>
      </div>
    </div>
  );
};

export default PaymentStep;
