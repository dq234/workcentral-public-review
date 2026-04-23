import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is a Virtual Office?",
    answer: "A Virtual Office provides you with a prestigious business address, mail handling, and professional reception services without the cost of a physical office space. It's perfect for remote workers, startups, and businesses that want a professional presence in Lagos."
  },
  {
    question: "Can I use the business address for company registration?",
    answer: "Yes! Our business addresses are valid for CAC company registration, bank account opening, and all official business correspondence. Many of our clients use our addresses for their Limited Liability Companies and Business Names."
  },
  {
    question: "How does mail handling work?",
    answer: "When mail arrives at your virtual office address, our reception team receives and logs it. Depending on your plan, we can notify you via email/SMS, hold it for pickup, forward it to your preferred address, or scan and email the contents to you."
  },
  {
    question: "What's included in the call answering service?",
    answer: "Our professional receptionists answer calls in your company name, take messages, and forward important calls to you. The Standard and Premium plans include dedicated phone numbers with voicemail and call forwarding capabilities."
  },
  {
    question: "Can I upgrade or downgrade my plan?",
    answer: "Yes, you can change your plan at any time. When you upgrade, you'll get immediate access to additional features with prorated billing. Downgrades take effect at the end of your current billing period."
  },
  {
    question: "How do I access meeting rooms?",
    answer: "Standard and Premium plans include complimentary meeting room hours. You can book meeting rooms through our online portal or mobile app. Additional hours can be purchased as an add-on at discounted rates."
  },
  {
    question: "Is there a long-term commitment?",
    answer: "No long-term commitment required! We offer monthly, quarterly, and yearly billing options. Yearly plans come with a 15% discount. You can cancel anytime, and your subscription remains active until the end of your paid period."
  },
  {
    question: "What happens when I cancel?",
    answer: "When you cancel, you'll retain access to all services until the end of your current billing period. After that, your business address becomes inactive, mail handling stops, and any held mail will be forwarded to your designated address (or held for 30 days for pickup)."
  },
  {
    question: "Do you offer refunds?",
    answer: "We don't offer refunds for unused portions of your subscription. However, you can cancel anytime and continue using the service until your paid period ends. For yearly plans cancelled within 14 days of purchase, please contact support for assistance."
  },
  {
    question: "What locations are available?",
    answer: "We have three hub locations across Lagos: Alaka Estate Hub (HQ) at 5 Alhaji Tokan Street, Alaka Estate, Surulere; Ogunlana Drive Hub at 8 Ayinde Giwa Street, Off Ogunlana Drive, Surulere; and Ilupeju Hub at 9B Tinubu Road, Ilupeju. Each location provides a prestigious business address with full virtual office services including mail handling, call answering, and meeting room access."
  }
];

const FAQSection: React.FC = () => {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about our Virtual Office services
          </p>
        </div>

        <Accordion type="single" collapsible className="w-full space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem 
              key={index} 
              value={`item-${index}`}
              className="bg-background border rounded-lg px-6 shadow-sm"
            >
              <AccordionTrigger className="text-left font-medium hover:no-underline py-5">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-5">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-12 text-center">
          <p className="text-muted-foreground mb-4">
            Still have questions? We're here to help.
          </p>
          <a 
            href="/contact" 
            className="text-primary font-medium hover:underline"
          >
            Contact our support team →
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
