
const PricingFAQSection = () => {
  return (
    <section className="py-20 bg-brand-gray">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12">
          Frequently Asked Questions
        </h2>
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-background rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">
              Can I upgrade my plan later?
            </h3>
            <p className="text-muted-foreground">
              Yes, you can upgrade your plan at any time. The price difference will be prorated for the remaining period.
            </p>
          </div>
          <div className="bg-background rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">
              What payment methods do you accept?
            </h3>
            <p className="text-muted-foreground">
              We accept all major credit cards, bank transfers, and online payments through secure payment gateways.
            </p>
          </div>
          <div className="bg-background rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-2">
              Is there a setup fee?
            </h3>
            <p className="text-muted-foreground">
              No, there are no hidden setup fees. The price you see is the price you pay.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingFAQSection;
