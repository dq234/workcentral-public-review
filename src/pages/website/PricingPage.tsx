
import PricingHeroSection from "./sections/PricingHeroSection";
import PricingCategoriesSection from "./sections/PricingCategoriesSection";
import PricingFAQSection from "./sections/PricingFAQSection";
import PartnersSection from "./sections/PartnersSection";
import CTASection from "./sections/CTASection";

const PricingPage = () => {
  return (
    <div className="min-h-screen pt-16">
      <PricingHeroSection />
      <PricingCategoriesSection />
      <PricingFAQSection />
      <PartnersSection />
      <CTASection />
    </div>
  );
};

export default PricingPage;
