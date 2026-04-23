import { Building2, MapPin, Users, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const ProfileHeader = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 p-12 border border-primary/20">
      <div className="relative z-10 max-w-4xl">
        <div className="flex items-center gap-3 mb-4">
          <Building2 className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              WorkCentral
            </h1>
            <p className="text-lg text-muted-foreground">Your Complete Business Solution Partner</p>
          </div>
          <Badge variant="outline" className="ml-auto">
            Est. 2015
          </Badge>
        </div>
        
        <p className="text-xl text-foreground mb-8 leading-relaxed">
          To deliver superior solutions and services that enhance business performance, drive growth, 
          and create lasting value for our clients. Grounded in our commitment to integrity, quality, 
          and continuous improvement, we strive to meet and exceed our clients' expectations at every turn, 
          ensuring their success and satisfaction.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />
            <div>
              <div className="text-3xl font-bold text-foreground">150+</div>
              <div className="text-sm text-muted-foreground">Active Clients</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-primary" />
            <div>
              <div className="text-3xl font-bold text-foreground">95%</div>
              <div className="text-sm text-muted-foreground">Satisfaction</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <MapPin className="h-8 w-8 text-primary" />
            <div>
              <div className="text-3xl font-bold text-foreground">5</div>
              <div className="text-sm text-muted-foreground">Locations</div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            <div>
              <div className="text-3xl font-bold text-foreground">10+</div>
              <div className="text-sm text-muted-foreground">Years Experience</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-50"></div>
    </div>
  );
};
