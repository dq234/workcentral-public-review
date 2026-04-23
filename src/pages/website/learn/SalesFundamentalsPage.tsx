import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, CheckCircle, Calendar, Clock, Users } from 'lucide-react';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';
import { useAnalytics } from '@/hooks/useAnalytics';

const SalesFundamentalsPage: React.FC = () => {
  const location = useLocation();
  const { navigateWithTracking } = useAnalytics();
  const params = new URLSearchParams(location.search);
  params.set('intent', 'training');
  params.set('course', 'sales-fundamentals');
  const onboardingUrl = `/onboarding?${params.toString()}`;
  const utm = Object.fromEntries(new URLSearchParams(location.search).entries());

  const courseStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    'name': 'Sales Fundamentals Training',
    'description': 'Master core sales skills including prospecting, discovery, objection handling, and closing. Practical, job-ready training under Recraft Learn.',
    'provider': {
      '@type': 'Organization',
      'name': 'WorkCentral / Recraft Learn',
      'url': 'https://workcentral.io'
    },
    'url': 'https://workcentral.io/learn/sales-fundamentals',
    'inLanguage': 'en',
    'educationalLevel': 'Beginner',
  } as const;

  const faqStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Who is this course for?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Aspiring or early-career sales professionals, founders selling their first product, and teams standardizing core sales practices.'
        }
      },
      {
        '@type': 'Question',
        name: 'What will I learn?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Prospecting, discovery, value propositions, consultative pitching, objection handling, negotiation, closing, and CRM basics.'
        }
      },
      {
        '@type': 'Question',
        name: 'What is the format and duration?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Live sessions, templates, role-plays, and a 4-week accountability track.'
        }
      },
      {
        '@type': 'Question',
        name: 'How do I register?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Click “Register Now” to start onboarding pre-configured for Sales Fundamentals.'
        }
      }
    ]
  } as const;

  return (
    <>
      <ComprehensiveSEO
        title="Sales Fundamentals Training | Recraft Learn"
        description="Master core sales skills: prospecting, discovery, objections, and closing. Practical, job-ready training under Recraft Learn."
        keywords={[
          'sales fundamentals',
          'sales training nigeria',
          'recraft learn',
          'prospecting',
          'objection handling',
          'closing techniques',
          'b2b sales',
          'sales onboarding course'
        ]}
        canonicalUrl="https://workcentral.io/learn/sales/fundamentals"
        structuredData={[courseStructuredData, faqStructuredData]}
        ogImage="/lovable-uploads/ea5fa02f-7460-4241-bf03-ece3d90b2424.png"
      />

      <Helmet>
        <title>Sales Fundamentals Training | Recraft Learn</title>
        <meta name="description" content="Master core sales skills: prospecting, discovery, objections, and closing. Practical, job-ready training under Recraft Learn." />
        <link rel="canonical" href="https://workcentral.io/learn/sales/fundamentals" />
      </Helmet>

      <main className="min-h-screen bg-background">
        {/* Hero */}
        <header className="px-4 py-16 md:py-24 bg-gradient-to-br from-secondary/10 via-background to-primary/5">
          <div className="container mx-auto grid md:grid-cols-2 gap-10 items-center">
            <div>
              <Badge variant="outline" className="mb-6 bg-secondary/5 border-secondary/20">Recraft Learn</Badge>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Sales Fundamentals Training
              </h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-3xl">
                Learn the essential, practical skills to start and grow a career in sales: prospecting, discovery, solution pitching, objection handling, and closing.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-secondary hover:bg-secondary/90"
                  onClick={() =>
                    navigateWithTracking(
                      onboardingUrl,
                      'sales_fundamentals_register_clicked',
                      'Register Now',
                      { intent: 'training', course: 'sales-fundamentals', ...utm }
                    )
                  }
                >
                  Register Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" asChild className="border-secondary/30">
                  <Link to="/contact">Talk to an advisor</Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Calendar className="h-4 w-4" /> Cohort-based</span>
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Clock className="h-4 w-4" /> Duration: 2–4 weeks</span>
                <span className="inline-flex items-center gap-2 text-muted-foreground"><Users className="h-4 w-4" /> Live + Projects</span>
              </div>
            </div>
            <div className="hidden md:block">
              <img
                src="/lovable-uploads/ea5fa02f-7460-4241-bf03-ece3d90b2424.png"
                alt="Sales Fundamentals training flyer – WorkCentral Recraft Learn"
                loading="eager"
                className="w-full rounded-lg border shadow-sm"
              />
            </div>
          </div>
        </header>

        {/* Overview */}
        <section className="px-4 py-12 md:py-16">
          <div className="container mx-auto grid lg:grid-cols-3 gap-8">
            <article className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>What you’ll learn</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {[
                      'Lead generation and prospecting frameworks',
                      'Discovery and needs analysis (SPICED/GPCT)',
                      'Crafting compelling value propositions',
                      'Consultative selling and solution pitching',
                      'Objection handling techniques',
                      'Negotiation and closing fundamentals',
                      'CRM hygiene and sales metrics basics',
                      'Personal productivity for sales reps'
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Who is this for?</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Aspiring or early-career sales professionals, founders selling their first product, and teams looking to standardize core sales practices.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Outcomes</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {[
                      'Confident prospecting and pipeline discipline',
                      'Structured discovery and problem qualification',
                      'Handling objections with confidence',
                      'Clear value proposition and storytelling',
                      'Negotiation basics and repeatable closing tactics',
                      'Better CRM hygiene and activity tracking'
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-secondary mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Format and dates</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>Live workshop + templates + role-plays</li>
                    <li>4-week accountability with weekly challenges</li>
                    <li>Time: evenings/weekends (Africa/West)</li>
                    <li>Next cohort: Open for registration</li>
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pricing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Early-bird and team pricing available.</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button asChild>
                      <Link to="/contact">Request pricing</Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link to="/training-consulting">See training services</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>What happens after I register?</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                    <li>Complete the quick onboarding form.</li>
                    <li>We confirm your seat and share cohort dates.</li>
                    <li>Get pre-work templates and reading.</li>
                    <li>Join live sessions and the accountability group.</li>
                  </ol>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>FAQs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <details className="group">
                    <summary className="cursor-pointer font-medium">Who is this course for?</summary>
                    <p className="mt-2 text-muted-foreground">Aspiring or early-career sales professionals, founders, and teams aiming to standardize core sales practices.</p>
                  </details>
                  <details className="group">
                    <summary className="cursor-pointer font-medium">What will I learn?</summary>
                    <p className="mt-2 text-muted-foreground">Prospecting, discovery, value propositions, consultative pitching, objection handling, negotiation, closing, and CRM basics.</p>
                  </details>
                  <details className="group">
                    <summary className="cursor-pointer font-medium">What is the format and duration?</summary>
                    <p className="mt-2 text-muted-foreground">Live sessions, practical templates, role-plays, and a 4-week accountability track.</p>
                  </details>
                  <details className="group">
                    <summary className="cursor-pointer font-medium">How do I register?</summary>
                    <p className="mt-2 text-muted-foreground">Click “Register Now” to start onboarding pre-configured for Sales Fundamentals.</p>
                  </details>
                </CardContent>
              </Card>
            </article>

            <aside className="space-y-6">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Next steps</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    className="w-full bg-secondary hover:bg-secondary/90"
                    onClick={() =>
                      navigateWithTracking(
                        onboardingUrl,
                        'register-now-aside',
                        'Start Onboarding',
                        { intent: 'training', course: 'sales-fundamentals', ...utm }
                      )
                    }
                  >
                    Start Onboarding
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    You’ll be guided through a quick onboarding to confirm your goals and secure your spot.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Share this course</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <img
                    src="/lovable-uploads/ea5fa02f-7460-4241-bf03-ece3d90b2424.png"
                    alt="Sales Fundamentals training flyer – WorkCentral Recraft Learn"
                    loading="lazy"
                    className="w-full rounded-md border"
                  />
                  <p className="text-sm text-muted-foreground">
                    Share this link: https://workcentral.io/learn/sales/fundamentals
                  </p>
                </CardContent>
              </Card>
            </aside>
          </div>
        </section>
      </main>
    </>
  );
};

export default SalesFundamentalsPage;
