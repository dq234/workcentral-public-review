
import React from 'react';
import { Helmet } from "react-helmet-async";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const PlacementFAQPage = () => {
  const faqs = [
    {
      question: "Why can't I apply for a role?",
      answer: `Some opportunities require specific outcomes, such as:
      • Completing a course or cohort
      • Achieving a minimum readiness score
      • Meeting role-specific requirements
      
If you are not eligible, we'll explain what's missing and how to qualify.`
    },
    {
      question: "Does completing a course guarantee a job?",
      answer: "No. Courses improve readiness and eligibility, but hiring decisions are made by employers."
    },
    {
      question: "What is a Job Readiness Score?",
      answer: `It's a transparent summary of employability factors such as:
      • Completed learning outcomes
      • Assessment performance
      • Participation and consistency
      
It helps learners understand where to improve and helps employers assess fit.`
    },
    {
      question: "Can I appeal an eligibility or placement decision?",
      answer: `Yes. Learners may request a review if they believe:
      • Their data is incorrect
      • Eligibility rules were misapplied
      • New information should be considered`
    },
    {
      question: "How long does an appeal take?",
      answer: `• Acknowledgement: within 24 hours
• Resolution: within 3 business days (or 7 for complex cases)`
    },
    {
      question: "Does WorkCentral use AI to hire people?",
      answer: "No. WorkCentral uses AI only to assist with recommendations. Final decisions are always made by humans."
    },
    {
      question: "How is my data shared with employers?",
      answer: `When you apply for opportunities, we share limited information with verified employer partners including:
      • Your name and professional profile
      • Learning outcomes and certifications
      • Readiness scores or summaries
      • Application materials you submit
      
We never share sensitive personal data like health, religion, or ethnicity.`
    },
    {
      question: "What are employer responsibilities?",
      answer: `Employers and partner organizations are solely responsible for:
      • Recruitment decisions
      • Interview processes
      • Offers, stipends, compensation, and contracts
      • Compliance with labor laws and regulations`
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Eligibility & Placement FAQ | WorkCentral</title>
        <meta name="description" content="Frequently asked questions about WorkCentral's eligibility rules, placement process, job readiness scores, and appeals." />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Eligibility & Placement FAQ</h1>
        <p className="text-lg text-gray-600 mb-8">
          Find answers to common questions about our placement programs, eligibility requirements, and job readiness scoring.
        </p>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`}>
                <AccordionTrigger className="text-left text-lg font-medium text-gray-900 hover:text-primary">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-700 whitespace-pre-line">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="mt-8 p-6 bg-primary/5 rounded-lg border border-primary/20">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Still have questions?</h2>
          <p className="text-gray-700">
            Contact our support team at{' '}
            <a href="mailto:support@workcentral.ng" className="text-primary hover:underline">
              support@workcentral.ng
            </a>
            {' '}or visit our{' '}
            <a href="/contact" className="text-primary hover:underline">
              Contact page
            </a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PlacementFAQPage;
