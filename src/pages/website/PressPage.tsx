import React, { useEffect, useState, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Award, ExternalLink, Calendar, Download, Newspaper, MapPin, Rocket, Monitor, Building2, Trophy, FileText, Image, Users, Phone, Mail, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AwardBadge from '@/components/shared/AwardBadge';
import { CONTACT_INFO } from '@/config/contact';

const pressItems = [
  {
    date: 'March 2026',
    title: 'WorkCentral Nigeria Receives Workspace Solutions Company of the Year 2026 Recognition in West Africa',
    source: 'Techpoint Africa',
    excerpt: 'WorkCentral has been recognized as the Workspace Solutions Company of the Year 2026 in the West African region, acknowledging its significant contributions to transforming how businesses access and utilize workspace infrastructure across Nigeria and the broader West African market.',
    url: 'https://techpoint.africa/brandpress/workcentral-nigeria-receives-workspace-solutions-company-of-the-year-2026-recognition-in-west-africa/',
    featured: true,
    image: 'https://techpoint.africa/wp-content/uploads/2026/03/feature.jpeg',
  },
];

const awards = [
  {
    year: '2026',
    title: 'Workspace Solutions Company of the Year — West Africa',
    body: 'Industry Recognition Awards',
    quote: '"This recognition validates our commitment to providing world-class workspace solutions that empower African businesses to thrive."',
    quotee: '— WorkCentral Leadership',
  },
];

const milestones = [
  { year: '2015', title: 'Founded in Lagos', description: 'WorkCentral launched its first workspace location in Surulere, Lagos.', icon: Building2 },
  { year: '2019', title: 'Regional Expansion', description: 'Expanded operations to Port Harcourt, broadening reach across Nigeria.', icon: MapPin },
  { year: '2023', title: 'Digital Tools Platform', description: 'Launched an integrated digital platform for workspace management and business services.', icon: Monitor },
  { year: '2025', title: '5 Locations Operational', description: 'Reached five premium locations across prime Nigerian business districts.', icon: Rocket },
  { year: '2026', title: 'Company of the Year', description: 'Recognised as Workspace Solutions Company of the Year in West Africa.', icon: Trophy },
];

const impactStats = [
  { target: 5, suffix: '', label: 'Premium Locations' },
  { target: 500, suffix: '+', label: 'Businesses Served' },
  { target: 10, suffix: '+', label: 'Years of Impact' },
  { target: 1, suffix: '', label: 'Industry Award' },
];

function useCountUp(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const startTime = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return { count, ref };
}

const StatCard: React.FC<{ target: number; suffix: string; label: string }> = ({ target, suffix, label }) => {
  const { count, ref } = useCountUp(target);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl font-bold text-primary mb-1">
        {count}{suffix}
      </div>
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
    </div>
  );
};

const PressPage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Press & Awards | WorkCentral – Award-Winning Workspace Solutions</title>
        <meta name="description" content="Read the latest news, press coverage, and awards for WorkCentral, recognized as Workspace Solutions Company of the Year 2026 in West Africa." />
        <link rel="canonical" href="https://workcentral.io/press" />
      </Helmet>

      <div className="flex flex-col min-h-screen">
        {/* Hero */}
        <section className="relative overflow-hidden py-24 bg-gradient-to-br from-warning/10 via-background to-primary/5">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--warning)/0.08),transparent_60%)]" />
          <div className="container mx-auto px-4 text-center max-w-3xl relative z-10">
            <AwardBadge variant="inline" className="mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 tracking-tight">
              Press & Awards
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-6">
              Stay up to date with WorkCentral's latest milestones, media coverage, and industry recognition.
            </p>
            <p className="text-sm font-medium text-primary">
              Serving 500+ businesses across West Africa since 2015
            </p>
            <div className="mt-8 h-1 w-24 mx-auto rounded-full bg-gradient-to-r from-warning to-primary" />
          </div>
        </section>

        {/* Impact Stats */}
        <section className="py-14 border-b border-border/50">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {impactStats.map((stat, i) => (
                <StatCard key={i} {...stat} />
              ))}
            </div>
          </div>
        </section>

        {/* As Seen In */}
        <section className="py-12 bg-muted/20">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-8">As Seen In</p>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
              <a href="https://techpoint.africa" target="_blank" rel="noopener noreferrer" className="grayscale hover:grayscale-0 opacity-60 hover:opacity-100 transition-all duration-300">
                <span className="text-xl font-bold text-foreground">Techpoint Africa</span>
              </a>
              <span className="text-lg font-semibold text-muted-foreground/40 cursor-default">BusinessDay</span>
              <span className="text-lg font-semibold text-muted-foreground/40 cursor-default">TechCabal</span>
              <span className="text-lg font-semibold text-muted-foreground/40 cursor-default">Guardian Nigeria</span>
            </div>
          </div>
        </section>

        {/* Featured Press */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
              <Newspaper className="h-6 w-6 text-primary" />
              Featured Coverage
            </h2>
            {pressItems.filter(p => p.featured).map((item, i) => (
              <Card key={i} className="overflow-hidden border-warning/30 shadow-lg">
                <div className="md:flex">
                  {item.image && (
                    <div className="md:w-2/5">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-64 md:h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                  <CardContent className="md:w-3/5 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <Calendar className="h-4 w-4" />
                        <span>{item.date}</span>
                        <span className="mx-1">•</span>
                        <Badge variant="secondary" className="text-xs">{item.source}</Badge>
                      </div>
                      <h3 className="text-xl font-bold mb-3 leading-tight">{item.title}</h3>
                      <p className="text-muted-foreground mb-4">{item.excerpt}</p>
                    </div>
                    <Button variant="outline" asChild className="w-fit">
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        Read on {item.source} <ExternalLink className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Awards */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
              <Award className="h-6 w-6 text-warning" />
              Awards & Recognition
            </h2>
            <div className="space-y-6">
              {awards.map((award, i) => (
                <Card key={i} className="border-2 border-warning/30 bg-gradient-to-r from-warning/5 to-transparent shadow-md">
                  <CardContent className="p-8">
                    <div className="flex items-start gap-6">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-warning/30 to-warning/10 flex items-center justify-center shrink-0 ring-2 ring-warning/20">
                        <Trophy className="h-8 w-8 text-warning" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-muted-foreground font-medium mb-1">{award.year} • {award.body}</p>
                        <h3 className="text-xl font-bold mb-3">{award.title}</h3>
                        <blockquote className="border-l-2 border-warning/40 pl-4 italic text-muted-foreground text-sm">
                          {award.quote}
                          <footer className="mt-1 not-italic font-medium text-foreground text-xs">{award.quotee}</footer>
                        </blockquote>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Company Milestones Timeline */}
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-bold mb-2 text-center">Our Journey</h2>
            <p className="text-muted-foreground text-center mb-12">Key milestones in WorkCentral's growth story</p>
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-warning via-primary to-primary/30 md:-translate-x-px" />
              <div className="space-y-10">
                {milestones.map((m, i) => {
                  const Icon = m.icon;
                  const isEven = i % 2 === 0;
                  return (
                    <div key={i} className={`relative flex items-start gap-4 md:gap-0 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                      {/* Content */}
                      <div className={`flex-1 pl-14 md:pl-0 ${isEven ? 'md:pr-12 md:text-right' : 'md:pl-12 md:text-left'}`}>
                        <Badge variant="outline" className="mb-2 text-xs font-bold">{m.year}</Badge>
                        <h3 className="text-lg font-bold">{m.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{m.description}</p>
                      </div>
                      {/* Dot */}
                      <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-background border-2 border-primary/30 flex items-center justify-center shadow-sm z-10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      {/* Spacer for other side */}
                      <div className="hidden md:block flex-1" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Media Kit */}
        <section className="py-16 bg-muted/20">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-bold mb-8 text-center">Media Kit</h2>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card className="text-center hover-scale">
                <CardContent className="p-6">
                  <div className="h-12 w-12 mx-auto mb-3 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Image className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-1">Logo Pack</h3>
                  <p className="text-xs text-muted-foreground">SVG, PNG & EPS formats in light and dark variants</p>
                </CardContent>
              </Card>
              <Card className="text-center hover-scale">
                <CardContent className="p-6">
                  <div className="h-12 w-12 mx-auto mb-3 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-1">Brand Guide</h3>
                  <p className="text-xs text-muted-foreground">Colours, typography, and usage guidelines</p>
                </CardContent>
              </Card>
              <Card className="text-center hover-scale">
                <CardContent className="p-6">
                  <div className="h-12 w-12 mx-auto mb-3 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-1">Leadership Photos</h3>
                  <p className="text-xs text-muted-foreground">High-resolution headshots and team photos</p>
                </CardContent>
              </Card>
            </div>
            <div className="text-center">
              <Button size="lg" asChild className="shadow-md">
                <a href="mailto:press@workcentral.io?subject=Media%20Kit%20Request">
                  <Download className="mr-2 h-5 w-5" />
                  Request Media Kit
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Press Contact */}
        <section className="py-16 bg-gradient-to-b from-primary/5 to-background">
          <div className="container mx-auto px-4 max-w-2xl text-center">
            <h2 className="text-2xl font-bold mb-4">Media Inquiries</h2>
            <p className="text-muted-foreground mb-8">
              For press inquiries, interviews, or partnership announcements, reach out to our communications team. We typically respond within 24 hours.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <a href="mailto:press@workcentral.io" className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <Mail className="h-4 w-4" /> press@workcentral.io
              </a>
              <span className="hidden sm:inline text-muted-foreground">•</span>
              <a href={`tel:${CONTACT_INFO.phone.primary}`} className="flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <Phone className="h-4 w-4" /> {CONTACT_INFO.phone.primary}
              </a>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              <span>{CONTACT_INFO.businessHours.weekdays} ({CONTACT_INFO.businessHours.timezone})</span>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default PressPage;
