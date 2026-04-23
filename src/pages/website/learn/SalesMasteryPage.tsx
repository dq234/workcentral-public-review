import React from 'react';

import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Calendar, Clock, Users } from 'lucide-react';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { useAnalytics } from '@/hooks/useAnalytics';

const SalesMasteryPage: React.FC = () => {
  const location = useLocation();
  const { navigateWithTracking } = useAnalytics();
  const params = new URLSearchParams(location.search);
  params.set('intent', 'training');
  params.set('course', 'sales-mastery');
  const onboardingUrl = `/onboarding?${params.toString()}`;
  const utm = Object.fromEntries(new URLSearchParams(location.search).entries());

  return (
    <>
      <ComprehensiveSEO
        title="Sales Mastery Training | Recraft Learn"
        description="Lead with confidence: enterprise strategy, leadership, and advanced deal execution."
        keywords={["sales mastery","enterprise sales","sales leadership","recraft learn"]}
        canonicalUrl="https://workcentral.io/learn/sales/mastery"
        ogImage="/assets/images/ea5fa02f-7460-4241-bf03-ece3d90b2424.png"
        structuredData={{ '@context': 'https://schema.org', '@type': 'Course', name: 'Sales Mastery', url: 'https://workcentral.io/learn/sales/mastery' }}
      />

      <main className="min-h-screen bg-background">
        <header className="px-4 py-16 md:py-24 bg-gradient-to-br from-secondary/10 via-background to-primary/5">
          <div className="container mx-auto">
            <div className="max-w-4xl">
              <Badge variant="outline" className="mb-6 bg-secondary/5 border-secondary/20">Recraft Learn</Badge>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">Sales Mastery</h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-3xl">Lead enterprise pursuits, coach teams, forecast accurately, and drive consistent results at scale.</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-secondary hover:bg-secondary/90"
                  onClick={() => navigateWithTracking(onboardingUrl, 'sales_mastery_register_clicked', 'Register Now', { intent: 'training', course: 'sales-mastery', ...utm })}
                >
                  Register Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" asChild className="border-secondary/30">
                  <Link to="/contact">Talk to an advisor</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Calendar className="h-4 w-4" /> Cohort-based</span>
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Clock className="h-4 w-4" /> Duration: 6–8 weeks</span>
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Users className="h-4 w-4" /> Live + Projects</span>
              </div>
            </div>
          </div>
        </header>

        <section className="px-4 py-12 md:py-16">
          <div className="container mx-auto grid md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>What you’ll learn</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-muted-foreground">
                  <li>Enterprise pursuit strategies</li>
                  <li>Executive communication and storytelling</li>
                  <li>Coaching and team enablement</li>
                  <li>Forecast governance and deal reviews</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Next steps</CardTitle>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={() => navigateWithTracking(onboardingUrl, 'register-now-mastery', 'Start Onboarding', { intent: 'training', course: 'sales-mastery', ...utm })}>
                  Start Onboarding
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </>
  );
};

export default SalesMasteryPage;
