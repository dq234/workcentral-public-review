
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";

export const CTASection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleGetStarted = () => {
    if (user) {
      redirectToDashboard();
    } else {
      navigate("/auth?signup=true");
    }
  };

  return (
    <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">
          Ready to Transform Your Business?
        </h2>
        <p className="text-xl mb-8 max-w-2xl mx-auto">
          Join thousands of businesses using WorkCentral to automate their operations and drive growth
        </p>
        <Button
          size="lg"
          variant="secondary"
          className="bg-white text-primary hover:bg-white/90"
          onClick={handleGetStarted}
        >
          {user ? "Go to Dashboard" : "Start Your Free Trial"} <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </div>
    </section>
  );
};
