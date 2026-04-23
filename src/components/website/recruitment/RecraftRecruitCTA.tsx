import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Briefcase, 
  ArrowRight,
  Star,
  Target,
  CheckCircle
} from 'lucide-react';

export const RecraftRecruitCTA: React.FC = () => {
  return (
    <section className="py-16 px-4 bg-gradient-to-r from-primary/5 to-secondary/5">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-4">
            <Briefcase className="mr-2 h-4 w-4" />
            Recraft Recruit Integration
          </Badge>
          <h2 className="text-3xl font-bold mb-6">Learning That Leads to Employment</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Complete your courses and get direct access to job opportunities through our integrated recruitment platform
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* For Learners */}
          <Card className="hover:shadow-lg transition-all duration-300 border-primary/20">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl">For Course Graduates</CardTitle>
              <CardDescription>
                Your learning achievements unlock exclusive job opportunities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm">AI matches you to jobs requiring your exact skills</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm">Verified certificates fast-track your applications</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span className="text-sm">Direct access to hiring partners</span>
                </div>
              </div>
              
              <div className="pt-4 space-y-3">
                <Link to="/learn/jobs">
                  <Button className="w-full">
                    <Target className="mr-2 h-4 w-4" />
                    Browse Job Opportunities
                  </Button>
                </Link>
                <div className="text-center">
                  <span className="text-xs text-muted-foreground">2,500+ successful placements</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* For Employers */}
          <Card className="hover:shadow-lg transition-all duration-300 border-secondary/20">
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl">For Employers</CardTitle>
              <CardDescription>
                Hire skilled professionals with verified capabilities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  <span className="text-sm">Access pre-trained, job-ready talent</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  <span className="text-sm">Skills verified through our platform</span>
                </div>
                <div className="flex items-center gap-3">
                  <Star className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                  <span className="text-sm">Reduce hiring time by 75%</span>
                </div>
              </div>
              
              <div className="pt-4 space-y-3">
                <Link to="/learn/hire">
                  <Button variant="secondary" className="w-full">
                    <Users className="mr-2 h-4 w-4" />
                    Hire Our Graduates
                  </Button>
                </Link>
                <div className="text-center">
                  <span className="text-xs text-muted-foreground">500+ hiring partners</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <Link to="/learn/recruit">
            <Button size="lg" variant="outline" className="border-primary/20 hover:bg-primary/5">
              Explore Recraft Recruit Platform <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};