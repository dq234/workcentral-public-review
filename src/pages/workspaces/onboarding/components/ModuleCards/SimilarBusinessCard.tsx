
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Award, Users, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { SocialProofSection } from "../SocialProofSection";
import { ModuleRecommendation } from "../../utils/recommendations/types";

interface SimilarBusinessCardProps {
  contextInfo: {
    title: string;
    description: string;
  };
  recommendedModules: string[];
  industry: string;
  size: string;
  findModuleById: (id: string) => ModuleRecommendation | undefined;
}

export const SimilarBusinessCard = ({ 
  contextInfo, 
  recommendedModules, 
  industry, 
  size,
  findModuleById 
}: SimilarBusinessCardProps) => {
  return (
    <Card className="border-amber-200 bg-amber-50/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-amber-500" />
          {contextInfo.title}
        </CardTitle>
        <CardDescription>
          {contextInfo.description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-sm">
          <p className="font-medium">Top services chosen by similar businesses:</p>
          <div className="flex flex-wrap gap-2 mt-1">
            {recommendedModules.map(moduleId => {
              const module = findModuleById(moduleId);
              return module ? (
                <Badge 
                  key={moduleId} 
                  variant="outline" 
                  className="bg-amber-100 border-amber-200 text-amber-800 px-2 py-1"
                >
                  {module.name}
                </Badge>
              ) : null;
            })}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="mt-2 text-amber-700 hover:text-amber-800 hover:bg-amber-100"
              >
                View Success Stories <ExternalLink className="ml-1 h-3 w-3" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-amber-500" />
                  Success Stories from Similar Businesses
                </DialogTitle>
                <DialogDescription>
                  See how other {industry} businesses implemented their workspace solutions
                </DialogDescription>
              </DialogHeader>
              <div className="mt-2">
                <SocialProofSection industry={industry} size={size} />
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardContent>
    </Card>
  );
};
