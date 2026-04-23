import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAdvancedSupport } from '@/hooks/support/useAdvancedSupport';

const CustomerSatisfactionDashboard = () => {
  const { useSatisfactionSurveys } = useAdvancedSupport();
  const { data: surveys, isLoading } = useSatisfactionSurveys();

  if (isLoading) {
    return <div>Loading satisfaction surveys...</div>;
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Customer Satisfaction Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {surveys?.map((survey: any) => (
              <Card key={survey.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{survey.survey_name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Type: {survey.survey_type}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Date: {new Date(survey.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Active: {survey.is_active ? 'Yes' : 'No'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )) || []}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerSatisfactionDashboard;