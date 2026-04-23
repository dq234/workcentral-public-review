
import { Building2, Users2, Briefcase, LineChart } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import PricingPlanCard from "../components/PricingPlanCard";

type CatalogItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  features: string[];
};

const serviceCategories = {
  office_solutions: {
    title: "Office Solutions",
    description: "Premium office spaces tailored to your business needs.",
    icon: Building2
  },
  business_services: {
    title: "Business Services",
    description: "Comprehensive business support solutions.",
    icon: Briefcase
  },
  meeting_rooms: {
    title: "Meeting & Training Rooms",
    description: "Professional spaces for meetings and training sessions.",
    icon: Users2
  },
  business_growth: {
    title: "Business Growth",
    description: "Strategic consulting and support to help your business thrive.",
    icon: LineChart
  }
};

const PricingCategoriesSection = () => {
  const { data: plans, isLoading } = useQuery({
    queryKey: ['catalog-items'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('catalog_items')
        .select('*')
        .order('price');
      
      if (error) throw error;
      return data as CatalogItem[];
    }
  });

  // Group plans by category
  const groupedPlans = plans?.reduce((acc, plan) => {
    if (!acc[plan.category]) {
      acc[plan.category] = [];
    }
    acc[plan.category].push(plan);
    return acc;
  }, {} as Record<string, CatalogItem[]>);

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        {isLoading ? (
          <div className="text-center">Loading pricing plans...</div>
        ) : (
          <div className="space-y-20">
            {Object.entries(serviceCategories).map(([category, info]) => {
              const categoryPlans = groupedPlans?.[category] || [];
              if (categoryPlans.length === 0) return null;

              const IconComponent = info.icon;
              
              return (
                <div key={category} className="space-y-8">
                  <div className="text-center max-w-3xl mx-auto">
                    <IconComponent className="w-12 h-12 text-brand-yellow mx-auto mb-4" />
                    <h2 className="text-3xl font-bold mb-4">{info.title}</h2>
                    <p className="text-muted-foreground">{info.description}</p>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-8">
                    {categoryPlans.map((plan, index) => (
                      <PricingPlanCard
                        key={plan.id}
                        name={plan.name}
                        price={plan.price}
                        description={plan.description}
                        features={plan.features}
                        isPopular={index === 1}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default PricingCategoriesSection;
