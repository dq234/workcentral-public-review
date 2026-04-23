
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ModuleRecommendation, CaseStudy, getSimilarBusinessRecommendations } from "../utils/recommendations";
import { Users, TrendingUp, MessageSquareQuote, BarChart, Award, Zap, ShieldCheck, LineChart, Calendar } from "lucide-react";

interface SocialProofSectionProps {
  industry: string;
  size: string;
  moduleId?: string;
  module?: ModuleRecommendation;
}

export const SocialProofSection = ({ industry, size, moduleId, module }: SocialProofSectionProps) => {
  // Get similar business recommendations
  const similarBusinessData = getSimilarBusinessRecommendations(industry, size);
  
  // If we have a specific module, show its social proof
  if (module?.socialProof) {
    return (
      <div className="space-y-4">
        {/* AI insights section */}
        {module.aiInsights && module.aiInsights.length > 0 && (
          <Card className="overflow-hidden border-purple-100 bg-purple-50/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Zap className="h-4 w-4 text-purple-500" />
                AI-Powered Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {module.aiInsights.map((insight, index) => (
                <div key={index} className="flex items-start gap-2">
                  {insight.type === 'criticality' ? (
                    <ShieldCheck className="h-4 w-4 text-purple-500 mt-0.5" />
                  ) : insight.type === 'seasonal' ? (
                    <Calendar className="h-4 w-4 text-green-500 mt-0.5" />
                  ) : insight.type === 'competitive' ? (
                    <LineChart className="h-4 w-4 text-blue-500 mt-0.5" />
                  ) : (
                    <Zap className="h-4 w-4 text-amber-500 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      {insight.type === 'criticality' ? 'Business Match' : 
                       insight.type === 'seasonal' ? 'Seasonal Relevance' : 
                       insight.type === 'competitive' ? 'Market Analysis' : 
                       'AI Insight'}
                    </p>
                    <p className="text-sm text-muted-foreground">{insight.message}</p>
                    
                    {insight.type === 'competitive' && insight.adoptionRate && (
                      <div className="mt-1 flex items-center gap-2">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-blue-500 h-1.5 rounded-full" 
                            style={{ width: `${insight.adoptionRate}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-muted-foreground">{insight.adoptionRate}%</span>
                      </div>
                    )}
                    
                    {insight.type === 'criticality' && insight.score && (
                      <div className="mt-1 flex items-center gap-2">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div 
                            className="bg-purple-500 h-1.5 rounded-full" 
                            style={{ width: `${insight.score}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-muted-foreground">{insight.score}%</span>
                      </div>
                    )}
                    
                    {insight.type === 'competitive' && insight.topUser && (
                      <p className="text-xs text-blue-600 mt-1">Used by: {insight.topUser}</p>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      
        {module.competitiveInsight && !module.aiInsights?.some(i => i.type === 'competitive') && (
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-blue-500" />
            <span>{module.competitiveInsight}</span>
          </div>
        )}
        
        {module.socialProof.adoptionRate && !module.competitiveInsight && (
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-blue-500" />
            <span><strong>{module.socialProof.adoptionRate}%</strong> of similar businesses use this service</span>
          </div>
        )}
        
        {module.socialProof.testimonials && module.socialProof.testimonials.length > 0 && (
          <Card className="overflow-hidden border-blue-100 bg-blue-50/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-blue-500" />
                Customer Testimonial
              </CardTitle>
            </CardHeader>
            <CardContent>
              <blockquote className="border-l-2 border-blue-300 pl-4 italic text-blue-950">
                "{module.socialProof.testimonials[0].quote}"
              </blockquote>
              <div className="mt-2 text-sm text-muted-foreground">
                — {module.socialProof.testimonials[0].author}, {module.socialProof.testimonials[0].position && `${module.socialProof.testimonials[0].position}, `}
                {module.socialProof.testimonials[0].company}
              </div>
            </CardContent>
          </Card>
        )}
        
        {module.socialProof.caseStudies && module.socialProof.caseStudies.length > 0 && (
          <Card className="overflow-hidden border-green-100 bg-green-50/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                Case Study: {module.socialProof.caseStudies[0].businessName}
              </CardTitle>
              <CardDescription>
                {module.socialProof.caseStudies[0].industry} Industry
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <strong className="text-sm">Challenge:</strong>
                <p className="text-sm text-muted-foreground">{module.socialProof.caseStudies[0].challenge}</p>
              </div>
              <div>
                <strong className="text-sm">Solution:</strong>
                <p className="text-sm text-muted-foreground">{module.socialProof.caseStudies[0].solution}</p>
              </div>
              <div>
                <strong className="text-sm">Results:</strong>
                <p className="text-sm text-muted-foreground">{module.socialProof.caseStudies[0].results}</p>
              </div>
              {module.socialProof.caseStudies[0].roi && (
                <Badge variant="outline" className="bg-green-100 text-green-800">
                  {module.socialProof.caseStudies[0].roi}% ROI
                </Badge>
              )}
            </CardContent>
          </Card>
        )}
        
        {module.socialProof.successMetrics && module.socialProof.successMetrics.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-2">
            {module.socialProof.successMetrics.map((metric, i) => (
              <Badge key={i} variant="outline" className="bg-purple-50 text-purple-800 flex items-center gap-1 py-1 px-2">
                <BarChart className="h-3 w-3" />
                <span>{metric.metric}: <strong>{metric.value}</strong></span>
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  }
  
  // If we have similar business data but no specific module
  if (similarBusinessData.contextInfo && similarBusinessData.caseStudies.length > 0) {
    return (
      <div className="space-y-4">
        {similarBusinessData.contextInfo && (
          <div className="border bg-amber-50/50 border-amber-200 rounded-md p-4">
            <h3 className="text-base font-medium flex items-center gap-2">
              <Award className="h-5 w-5 text-amber-500" />
              {similarBusinessData.contextInfo.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {similarBusinessData.contextInfo.description}
            </p>
            
            {similarBusinessData.recommendedModules.length > 0 && (
              <div className="mt-3">
                <div className="text-sm font-medium">Commonly adopted services:</div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {similarBusinessData.recommendedModules.map((moduleId) => (
                    <Badge key={moduleId} variant="outline" className="bg-amber-100 text-amber-800">
                      {moduleId.split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        
        {similarBusinessData.caseStudies.length > 0 && (
          <>
            <h3 className="text-sm font-medium mt-4">Success Stories from Similar Businesses</h3>
            <div className="space-y-3">
              {similarBusinessData.caseStudies.map((caseStudy, index) => (
                <Card key={index} className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{caseStudy.businessName}</CardTitle>
                    <CardDescription>{caseStudy.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-sm">
                      <strong>Results:</strong> {caseStudy.results}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {caseStudy.services.map((service) => (
                        <Badge key={service} variant="outline" className="bg-blue-50 text-blue-700">
                          {service.split('_').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }
  
  // Fallback if no data is available
  return null;
};
