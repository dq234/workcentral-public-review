
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";

export const HeroSection = () => {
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
    <motion.section 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="relative min-h-screen flex items-center pt-16 bg-gradient-to-b from-gray-900 via-gray-900 to-primary/10"
    >
      <div className="absolute inset-0 bg-[url('/lovable-uploads/14847c98-75eb-4d84-b050-4588135b8935.png')] bg-cover bg-center opacity-10" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-left"
          >
            <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6 leading-tight">
              The Future of
              <span className="block text-secondary mt-3">Business Management</span>
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Transform your business with AI-powered automation. One platform for all your business needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="bg-primary hover:bg-primary/90 text-lg"
                onClick={handleGetStarted}
              >
                {user ? "Go to Dashboard" : "Start Free Trial"} <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-white border-white hover:bg-white/10 text-lg"
                onClick={() => navigate("/solutions")}
              >
                Explore Solutions
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="lg:block hidden"
          >
            <img 
              src="/lovable-uploads/c36c375e-0d95-4a2e-9a19-ce2635014344.png"
              alt="WorkCentral Dashboard Preview" 
              className="rounded-lg shadow-2xl"
            />
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

export default HeroSection;
