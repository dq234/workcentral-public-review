import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  BarChart, 
  ExternalLink, 
  Star, 
  Package,
  Users,
  MessageSquareQuote,
  TrendingUp,
  Award,
  Zap,
  LineChart,
  TrendingDown,
  ShieldCheck,
  Lightbulb
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState } from "react";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import ModuleDetailsDialog from "./ModuleDetailsDialog";

interface ModuleCardProps {
  module: ModuleRecommendation;
  billingCycle: "monthly" | "annual";
  isSelected: boolean;
  onToggle: (id: string) => void;
  formatPrice: (amount: number) => string;
  industry: string;
  size: string;
  setSelectedModuleDetails: (id: string | null) => void;
  findSimilarModules?: (moduleId: string) => ModuleRecommendation[];
}

export const ModuleCard = ({ 
  module, 
  billingCycle, 
  isSelected, 
  onToggle, 
  formatPrice,
  industry,
  size,
  setSelectedModuleDetails,
  findSimilarModules = () => []
}: ModuleCardProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const isBundle = module.id.includes('_');
  const hasSocialProof = module.socialProof?.testimonials?.length || 
                         module.socialProof?.caseStudies?.length || 
                         module.socialProof?.adoptionRate;
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600 bg-red-50";
      case "medium":
        return "text-orange-600 bg-orange-50";
      case "low":
        return "text-blue-600 bg-blue-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getTimelineIcon = (timeline: string) => {
    switch (timeline) {
      case "immediate":
        return <Clock className="h-4 w-4" />;
      case "short-term":
        return <CalendarIcon className="h-4 w-4" />;
      case "long-term":
        return <BarChart className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getTimelineLabel = (timeline: string) => {
    switch (timeline) {
      case "immediate":
        return "Implement now";
      case "short-term":
        return "Within weeks";
      case "long-term":
        return "Future roadmap";
      default:
        return "Flexible";
    }
  };

  // Helper function for AI Insight icons
  const getAIInsightIcon = (type: string) => {
    switch (type) {
      case "criticality":
        return <ShieldCheck className="h-4 w-4 text-purple-500" />;
      case "seasonal":
        return <CalendarIcon className="h-4 w-4 text-green-500" />;
      case "competitive":
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      default:
        return <Zap className="h-4 w-4 text-amber-500" />;
    }
  };

  // Helper for competitive stance color
  const getCompetitiveStanceColor = (stance?: string) => {
    if (!stance) return "bg-gray-100 text-gray-800";
    
    switch (stance) {
      case "industry standard":
        return "bg-blue-100 text-blue-800";
      case "competitive advantage":
        return "bg-green-100 text-green-800";
      case "growth opportunity":
        return "bg-amber-100 text-amber-800";
      case "differentiation opportunity":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleViewDetails = () => {
    setSelectedModuleDetails(module.id);
    setIsDialogOpen(true);
  };
                        
  return (
    <>
      <Card className={`overflow-hidden transition-all duration-200 ${
        isSelected ? 'border-primary ring-1 ring-primary/20' : ''
      } ${isBundle ? 'bg-gradient-to-br from-blue-50 to-blue-100/30 border-blue-200' : ''}`}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                {isBundle ? <Package className="h-4 w-4 text-blue-500" /> : null}
                {module.name}
                {(module.priority === "high" || isBundle) && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{isBundle ? "Recommended bundle for your business type" : "Highly recommended based on your needs"}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                {module.aiScore && module.aiScore >= 85 && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Zap className="h-4 w-4 text-purple-500" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>AI Score: {module.aiScore}/100 - Highly recommended for your business</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                {module.roi && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>ROI: {module.roi.value}x return in {module.roi.timeframe}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </CardTitle>
              <CardDescription>{module.description}</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              {isBundle ? (
                <Badge variant="outline" className="bg-blue-100 text-blue-800">
                  Bundle
                </Badge>
              ) : (
                <Badge variant="outline" className={getPriorityColor(module.priority)}>
                  {module.priority === "high" ? "Recommended" : module.priority}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-sm flex-wrap gap-2">
              {!isBundle && (
                <Badge variant="outline" className="flex items-center gap-1 bg-gray-50">
                  {getTimelineIcon(module.timeline)}
                  <span>{getTimelineLabel(module.timeline)}</span>
                </Badge>
              )}
              {module.implementationStage && !isBundle && (
                <Badge variant="outline" className="flex items-center gap-1 bg-blue-50 text-blue-700">
                  <CalendarIcon className="h-3 w-3" />
                  <span>Month {module.implementationMonth || 1}</span>
                </Badge>
              )}
              {module.bundleDiscount && (
                <Badge variant="outline" className="bg-green-100 text-green-800">
                  {module.bundleDiscount}% Bundle Discount
                </Badge>
              )}
              {module.socialProof?.adoptionRate && (
                <Badge variant="outline" className="flex items-center gap-1 bg-amber-50 text-amber-800">
                  <Users className="h-3 w-3" />
                  <span>{module.socialProof.adoptionRate}% adoption</span>
                </Badge>
              )}
              {module.seasonalRelevance && (
                <Badge variant="outline" className="flex items-center gap-1 bg-green-50 text-green-700">
                  <CalendarIcon className="h-3 w-3" />
                  <span>Seasonal</span>
                </Badge>
              )}
              {module.competitiveStance && (
                <Badge variant="outline" 
                  className={`flex items-center gap-1 ${getCompetitiveStanceColor(module.competitiveStance)}`}
                >
                  {module.competitiveStance === "competitive advantage" ? 
                    <TrendingUp className="h-3 w-3" /> : 
                    module.competitiveStance === "industry standard" ?
                    <Award className="h-3 w-3" /> :
                    <LineChart className="h-3 w-3" />
                  }
                  <span>{module.competitiveStance}</span>
                </Badge>
              )}
              {module.beforeAfter && module.beforeAfter.length > 0 && (
                <Badge variant="outline" className="flex items-center gap-1 bg-primary/10 text-primary">
                  <Lightbulb className="h-3 w-3" />
                  <span>Impact Analysis</span>
                </Badge>
              )}
            </div>
            {module.pricing && (
              <div className="text-right">
                <div className="font-medium">
                  {formatPrice(billingCycle === "annual" && module.pricing.annual 
                    ? module.pricing.annual / 12 
                    : module.pricing.monthly)}/mo
                </div>
                {billingCycle === "annual" && module.pricing.annual && (
                  <div className="text-xs text-muted-foreground">
                    {formatPrice(module.pricing.annual)}/year
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* AI Insights and Competitive analysis */}
          {(module.aiInsights?.length > 0 || module.competitiveInsight) && (
            <div className="mt-3 border-t pt-2">
              {module.competitiveInsight && (
                <div className="text-sm text-blue-700 flex items-center gap-1 mb-1">
                  <Users className="h-3.5 w-3.5" />
                  <span>{module.competitiveInsight}</span>
                </div>
              )}
              
              {module.aiInsights && module.aiInsights.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {module.aiInsights.map((insight, index) => (
                    <TooltipProvider key={index}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge variant="outline" 
                            className={`flex items-center gap-1 
                              ${insight.type === 'criticality' ? 'bg-purple-50 text-purple-700' : 
                                insight.type === 'seasonal' ? 'bg-green-50 text-green-700' : 
                                'bg-blue-50 text-blue-700'}`}
                          >
                            {getAIInsightIcon(insight.type)}
                            <span>
                              {insight.type === 'criticality' ? `${insight.score}% match` : 
                               insight.type === 'seasonal' ? 'Seasonal' : 
                               'Trend'}
                            </span>
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{insight.message}</p>
                          {insight.type === 'competitive' && insight.topUser && (
                            <p className="text-xs mt-1">Used by: {insight.topUser}</p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Social proof summary previews */}
          {hasSocialProof && (
            <div className="mt-3 border-t pt-2 flex flex-wrap gap-1.5">
              {module.socialProof?.testimonials && module.socialProof.testimonials.length > 0 && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 flex items-center gap-1">
                  <MessageSquareQuote className="h-3 w-3" />
                  Testimonial
                </Badge>
              )}
              {module.socialProof?.caseStudies && module.socialProof.caseStudies.length > 0 && (
                <Badge variant="outline" className="bg-green-50 text-green-700 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Case Study
                </Badge>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="pt-2">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`module-${module.id}`}
                checked={isSelected}
                onCheckedChange={() => onToggle(module.id)}
              />
              <label
                htmlFor={`module-${module.id}`}
                className="text-sm font-medium cursor-pointer"
              >
                {isSelected ? "Selected" : "Select"}
              </label>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 text-blue-600"
              onClick={handleViewDetails}
            >
              View Details <ExternalLink className="ml-1 h-3 w-3" />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <ModuleDetailsDialog 
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        module={module}
        industry={industry}
        size={size}
        findSimilarModules={findSimilarModules}
      />
    </>
  );
};
