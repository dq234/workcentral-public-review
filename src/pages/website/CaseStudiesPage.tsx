import React from 'react';
import WebsiteLayout from '@/components/layout/WebsiteLayout';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Users, Clock } from 'lucide-react';

const CaseStudiesPage: React.FC = () => {
  return (
    <WebsiteLayout>
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Case Studies
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Real results for real businesses
              </p>
              <p className="text-lg max-w-3xl mx-auto">
                Explore how we've helped organizations achieve their goals through 
                innovative solutions and strategic partnerships.
              </p>
            </div>

            <div className="space-y-12">
              {/* Case Study 1 */}
              <div className="bg-card rounded-lg border p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm mb-4">
                      Technology • Workspace Solutions
                    </div>
                    <h3 className="text-2xl font-bold mb-4">TechCorp Digital Transformation</h3>
                    <p className="text-muted-foreground mb-6">
                      How we helped a growing tech company modernize their operations 
                      with integrated workspace and technology solutions.
                    </p>
                    <div className="flex flex-wrap gap-4 mb-6">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        <span className="font-semibold">40% productivity increase</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        <span className="font-semibold">200+ employees</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-orange-500" />
                        <span className="font-semibold">6 months implementation</span>
                      </div>
                    </div>
                    <Button variant="outline" className="group">
                      Read Full Case Study
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                  <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-8 text-center">
                    <div className="text-4xl font-bold text-primary mb-2">40%</div>
                    <div className="text-muted-foreground">Productivity Boost</div>
                  </div>
                </div>
              </div>

              {/* Case Study 2 */}
              <div className="bg-card rounded-lg border p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm mb-4">
                      HR • Consulting
                    </div>
                    <h3 className="text-2xl font-bold mb-4">HealthFirst Talent Acquisition</h3>
                    <p className="text-muted-foreground mb-6">
                      Comprehensive HR transformation and recruitment strategy for 
                      a rapidly expanding healthcare organization.
                    </p>
                    <div className="flex flex-wrap gap-4 mb-6">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        <span className="font-semibold">60% faster hiring</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        <span className="font-semibold">150+ new hires</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-orange-500" />
                        <span className="font-semibold">3 months setup</span>
                      </div>
                    </div>
                    <Button variant="outline" className="group">
                      Read Full Case Study
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                  <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-lg p-8 text-center">
                    <div className="text-4xl font-bold text-green-600 mb-2">60%</div>
                    <div className="text-muted-foreground">Faster Hiring</div>
                  </div>
                </div>
              </div>

              {/* Case Study 3 */}
              <div className="bg-card rounded-lg border p-8">
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm mb-4">
                      Training • Development
                    </div>
                    <h3 className="text-2xl font-bold mb-4">RetailMax Skills Enhancement</h3>
                    <p className="text-muted-foreground mb-6">
                      Custom training programs that transformed employee capabilities 
                      and customer service excellence.
                    </p>
                    <div className="flex flex-wrap gap-4 mb-6">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-green-500" />
                        <span className="font-semibold">85% satisfaction boost</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-500" />
                        <span className="font-semibold">500+ staff trained</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-orange-500" />
                        <span className="font-semibold">4 months program</span>
                      </div>
                    </div>
                    <Button variant="outline" className="group">
                      Read Full Case Study
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 rounded-lg p-8 text-center">
                    <div className="text-4xl font-bold text-blue-600 mb-2">85%</div>
                    <div className="text-muted-foreground">Satisfaction Increase</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-16">
              <h2 className="text-3xl font-bold mb-8">Ready to Create Your Success Story?</h2>
              <div className="flex gap-4 justify-center">
                <Button size="lg" asChild>
                  <Link to="/contact">Start Your Project</Link>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/clients">View All Clients</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </WebsiteLayout>
  );
};

export default CaseStudiesPage;