/**
 * ServicePageShell — shared layout template for all service pages.
 * Mirrors the physical-office page section rhythm:
 *   Hero → Trust Badges → Offer Cards → Features → How It Works → Help Box → CTA
 *
 * Design system: uses semantic tokens only. No hardcoded colors.
 */
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NetworkAwareImage } from '@/components/performance/NetworkAwareImage';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle,
  Star,
  MessageSquare,
  Phone,
  MapPin,
  Calendar,
  Building2,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import AvailabilityModal from '@/components/booking/AvailabilityModal';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface ServiceHeroProps {
  title: string;
  titleAccent?: string;
  subtitle: string;
  primaryCta: { label: string; to: string };
  secondaryCta?: { label: string; href: string };
  trustBadges: { icon: LucideIcon; label: string }[];
  footnote?: string;
  heroImage?: string;
}

export interface OfferCard {
  title: string;
  description: string;
  features?: string[];
  priceLine?: string; // "From ₦X/hour" — ONLY if DB-derived
  ctaLabel: string;
  ctaTo: string;
  location?: string;
  capacity?: string;
  highlighted?: boolean;
  /** Resource-aware CTA fields (enable inline availability check) */
  resourceId?: string;
  locationId?: string;
  serviceCategory?: 'meeting-room' | 'training-room';
  hourlyRate?: number;
}

export interface FeatureItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
}

export interface ServicePageShellProps {
  seo: {
    title: string;
    description: string;
    canonical: string;
    keywords?: string;
  };
  hero: ServiceHeroProps;
  offerCards: OfferCard[];
  offerSectionTitle: string;
  offerSectionSubtitle: string;
  features?: FeatureItem[];
  featuresSectionTitle?: string;
  featuresSectionSubtitle?: string;
  howItWorks: HowItWorksStep[];
  howItWorksSectionTitle?: string;
  howItWorksSectionSubtitle?: string;
  assistedBox?: {
    title: string;
    description: string;
    whatsappMessage: string;
  };
  ctaSection: {
    title: string;
    subtitle: string;
    primaryCta: { label: string; to: string };
    secondaryCta?: { label: string; href: string };
  };
  children?: React.ReactNode; // extra sections injected before CTA
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const ServicePageShell: React.FC<ServicePageShellProps> = ({
  seo,
  hero,
  offerCards,
  offerSectionTitle,
  offerSectionSubtitle,
  features,
  featuresSectionTitle,
  featuresSectionSubtitle,
  howItWorks,
  howItWorksSectionTitle = 'How Booking Works',
  howItWorksSectionSubtitle = 'Book your space in minutes with live availability',
  assistedBox,
  ctaSection,
  children,
}) => {
  const [availabilityCard, setAvailabilityCard] = useState<OfferCard | null>(null);

  return (
    <>
      {/* SEO */}
      <head>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        {seo.keywords && <meta name="keywords" content={seo.keywords} />}
        <link rel="canonical" href={seo.canonical} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:url" content={seo.canonical} />
        <meta property="og:type" content="website" />
      </head>

      <div className="min-h-screen">
        {/* ===================== HERO ===================== */}
        <section className="relative min-h-[70vh] flex items-center py-20 overflow-hidden">
          {hero.heroImage && (
            <div className="absolute inset-0 z-0">
              <NetworkAwareImage
                src={hero.heroImage}
                alt={hero.title}
                className="w-full h-full object-cover"
                priority
                width={1920}
                height={1080}
              />
              <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/85 to-background/90" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 via-transparent to-secondary/10" />
            </div>
          )}
          {!hero.heroImage && (
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-secondary/5" />
          )}

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              {/* Premium Badge */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-md border border-primary/20 rounded-full px-4 py-2 mb-6"
              >
                <Star className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">WorkCentral</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight"
              >
                {hero.title}
                {hero.titleAccent && (
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mt-2">
                    {hero.titleAccent}
                  </span>
                )}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto"
              >
                {hero.subtitle}
              </motion.p>

              {/* Trust Badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex flex-wrap justify-center gap-3 mb-8"
              >
                {hero.trustBadges.map((badge, i) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={i}
                      className="flex items-center gap-2 glass-card px-4 py-2 text-sm"
                    >
                      <Icon className="h-4 w-4 text-primary" />
                      <span>{badge.label}</span>
                    </div>
                  );
                })}
              </motion.div>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="flex flex-col sm:flex-row gap-4 justify-center mb-6"
              >
                <EnhancedButton size="xl" variant="cta" className="group" asChild>
                  <Link to={hero.primaryCta.to}>
                    {hero.primaryCta.label}
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </EnhancedButton>

                {hero.secondaryCta && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="glass-card hover:bg-primary/10 hover:border-primary/30 transition-all duration-300"
                    asChild
                  >
                    <a href={hero.secondaryCta.href} target="_blank" rel="noopener noreferrer">
                      {hero.secondaryCta.label}
                    </a>
                  </Button>
                )}
              </motion.div>

              {hero.footnote && (
                <p className="text-sm text-muted-foreground">{hero.footnote}</p>
              )}
            </div>
          </div>
        </section>

        {/* ===================== OFFER CARDS ===================== */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">{offerSectionTitle}</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                {offerSectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {offerCards.map((card, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={`group h-full flex flex-col rounded-2xl border-2 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                      card.highlighted
                        ? 'border-primary shadow-lg relative'
                        : 'border-border hover:border-primary/30'
                    }`}
                  >
                    {card.highlighted && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                        <Badge className="bg-gradient-to-r from-primary to-secondary text-primary-foreground px-3 py-1 text-xs">
                          <Star className="h-3 w-3 mr-1" /> Popular
                        </Badge>
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {card.title}
                      </CardTitle>
                      {(card.location || card.capacity) && (
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          {card.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {card.location}
                            </span>
                          )}
                          {card.capacity && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3 w-3" /> {card.capacity}
                            </span>
                          )}
                        </div>
                      )}
                      <CardDescription className="text-base mt-2">
                        {card.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                      {card.features && card.features.length > 0 && (
                        <ul className="space-y-2 mb-6">
                          {card.features.map((f, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                              {f}
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-auto">
                        {card.priceLine && (
                          <p className="text-lg font-semibold text-primary mb-4">
                            {card.priceLine}
                          </p>
                        )}
                        {card.resourceId && card.serviceCategory ? (
                          <Button className="w-full" onClick={() => setAvailabilityCard(card)}>
                            {card.ctaLabel}
                          </Button>
                        ) : (
                          <Button className="w-full" asChild>
                            <Link to={card.ctaTo}>{card.ctaLabel}</Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===================== FEATURES ===================== */}
        {features && features.length > 0 && (
          <section className="py-20 bg-gradient-to-br from-muted/50 to-primary/5">
            <div className="container mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold mb-4">
                  {featuresSectionTitle || 'Included in Every Room'}
                </h2>
                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                  {featuresSectionSubtitle || 'Professional amenities for productive sessions'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group p-8 rounded-2xl bg-background/80 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                    >
                      <div className="mb-6">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <Icon className="h-8 w-8 text-primary" />
                        </div>
                      </div>
                      <h3 className="text-xl font-semibold mb-4 group-hover:text-primary transition-colors duration-300">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===================== HOW IT WORKS ===================== */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold mb-4">{howItWorksSectionTitle}</h2>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                {howItWorksSectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
              {howItWorks.map((step, index) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.15 }}
                  className="text-center"
                >
                  <div className="w-14 h-14 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold shadow-lg">
                    {step.step}
                  </div>
                  <h3 className="font-semibold mb-2 text-lg">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Assisted path */}
            {assistedBox && (
              <div className="mt-16 max-w-2xl mx-auto text-center p-8 rounded-2xl bg-muted/50 border border-border">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-secondary/10 flex items-center justify-center">
                  <MessageSquare className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{assistedBox.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {assistedBox.description}
                </p>
                <Button variant="outline" size="sm" asChild>
                  <a
                    href={`https://wa.me/2349162157000?text=${encodeURIComponent(assistedBox.whatsappMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Talk to a Workspace Advisor
                    <MessageSquare className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* ===================== INJECTED CHILDREN ===================== */}
        {children}

        {/* ===================== CTA ===================== */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-foreground" />

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-background/20 backdrop-blur-md border border-background/30 rounded-full px-4 py-2 mb-8"
              >
                <Star className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-background">WorkCentral</span>
              </motion.div>

              <h2 className="text-4xl md:text-5xl font-bold text-background mb-6">
                {ctaSection.title}
              </h2>
              <p className="text-xl text-background/90 mb-12 max-w-3xl mx-auto">
                {ctaSection.subtitle}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {/* Primary CTA */}
                <div className="md:col-span-1">
                  <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-2xl p-6 h-full">
                    <Calendar className="h-8 w-8 text-background mb-4 mx-auto" />
                    <h3 className="text-lg font-semibold text-background mb-2">Book Online</h3>
                    <p className="text-sm text-background/80 mb-4">View availability and book instantly</p>
                    <Button variant="secondary" size="lg" className="w-full" asChild>
                      <Link to={ctaSection.primaryCta.to}>
                        {ctaSection.primaryCta.label}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Speak to Sales */}
                <div className="md:col-span-1">
                  <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-2xl p-6 h-full">
                    <Phone className="h-8 w-8 text-background mb-4 mx-auto" />
                    <h3 className="text-lg font-semibold text-background mb-2">Speak to Sales</h3>
                    <p className="text-sm text-background/80 mb-4">Get personalized recommendations</p>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full bg-transparent border-background text-background hover:bg-background hover:text-foreground"
                      asChild
                    >
                      <a href="https://wa.me/2349162157000" target="_blank" rel="noopener noreferrer">
                        Chat on WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>

                {/* Browse Catalogue */}
                <div className="md:col-span-1">
                  <div className="bg-background/10 backdrop-blur-md border border-background/20 rounded-2xl p-6 h-full">
                    <MapPin className="h-8 w-8 text-background mb-4 mx-auto" />
                    <h3 className="text-lg font-semibold text-background mb-2">Browse Spaces</h3>
                    <p className="text-sm text-background/80 mb-4">Explore our full catalogue</p>
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full bg-transparent border-background text-background hover:bg-background hover:text-foreground"
                      asChild
                    >
                      <Link to="/spaces">View All Spaces</Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Trust row */}
              <div className="flex flex-wrap items-center justify-center gap-8 text-background/80">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-primary" />
                  <span className="text-sm">Secure Payments</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  <span className="text-sm">Support Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <span className="text-sm">3 Lagos Locations</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Inline Availability Modal for resource-aware cards */}
      {availabilityCard?.resourceId && availabilityCard?.serviceCategory && (
        <AvailabilityModal
          open={!!availabilityCard}
          onOpenChange={(open) => !open && setAvailabilityCard(null)}
          resourceId={availabilityCard.resourceId}
          resourceName={availabilityCard.title}
          locationId={availabilityCard.locationId || ''}
          serviceCategory={availabilityCard.serviceCategory}
          hourlyRate={availabilityCard.hourlyRate}
          source="services"
        />
      )}
    </>
  );
};

export default ServicePageShell;
