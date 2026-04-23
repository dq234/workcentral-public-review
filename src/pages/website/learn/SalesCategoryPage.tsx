import React from 'react';

import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight } from 'lucide-react';
import { ComprehensiveSEO } from '@/components/seo/ComprehensiveSEO';

const SalesCategoryPage: React.FC = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const utm = Object.fromEntries(params.entries());

  return (
    <>
      <ComprehensiveSEO
        title="Sales Training Tracks | Recraft Learn"
        description="Choose your sales training track: Fundamentals, Advanced, or Mastery. Cohort-based, practical workshops."
        keywords={["sales training","fundamentals","advanced","mastery","recraft learn"]}
        canonicalUrl="https://workcentral.io/learn/sales"
        ogImage="/lovable-uploads/ea5fa02f-7460-4241-bf03-ece3d90b2424.png"
        structuredData={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Sales Training Tracks',
          hasPart: [
            { '@type': 'Course', name: 'Sales Fundamentals', url: 'https://workcentral.io/learn/sales/fundamentals' },
            { '@type': 'Course', name: 'Sales Advanced', url: 'https://workcentral.io/learn/sales/advanced' },
            { '@type': 'Course', name: 'Sales Mastery', url: 'https://workcentral.io/learn/sales/mastery' }
          ]
        }}
      />

      <main className="min-h-screen bg-background">
        <header className="px-4 py-16 md:py-24 bg-gradient-to-br from-secondary/10 via-background to-primary/5">
          <div className="container mx-auto text-center max-w-3xl">
            <Badge variant="outline" className="mb-4 bg-secondary/5 border-secondary/20">Recraft Learn</Badge>
            <h1 className="text-4xl md:text-5xl font-bold">Sales Training Tracks</h1>
            <p className="mt-4 text-muted-foreground">Start with Fundamentals, then level up to Advanced and Mastery. Pick the track that fits your experience.</p>
          </div>
        </header>

        <section className="px-4 py-12 md:py-16">
          <div className="container mx-auto grid md:grid-cols-3 gap-6">
            {[{
              title: 'Fundamentals',
              description: 'Prospecting, discovery, objections, closing basics.',
              href: `/learn/sales/fundamentals${location.search}`
            },{
              title: 'Advanced',
              description: 'Complex deals, multi-threading, advanced negotiation.',
              href: `/learn/sales/advanced${location.search}`
            },{
              title: 'Mastery',
              description: 'Leadership, forecasting, enterprise strategy, coaching.',
              href: `/learn/sales/mastery${location.search}`
            }].map(track => (
              <Card key={track.title} className="flex flex-col">
                <CardHeader>
                  <CardTitle>{track.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-4">
                  <p className="text-muted-foreground">{track.description}</p>
                  <Button asChild className="mt-auto">
                    <Link to={track.href}>
                      Explore {track.title} <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </>
  );
};

export default SalesCategoryPage;
