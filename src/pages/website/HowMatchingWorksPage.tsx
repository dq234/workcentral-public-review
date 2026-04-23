
import React from 'react';
import { Helmet } from "react-helmet-async";
import { Card, CardContent } from "@/components/ui/card";
import { 
  CheckCircle, 
  XCircle, 
  Users, 
  Scale, 
  ShieldCheck, 
  HelpCircle,
  Brain,
  Target,
  BookOpen,
  Award
} from 'lucide-react';
import { CONTACT_INFO } from '@/config/contact';

const HowMatchingWorksPage = () => {
  const consideredSignals = [
    { icon: BookOpen, text: "Course completion and verified learning outcomes" },
    { icon: Award, text: "Assessment performance and practical projects" },
    { icon: Target, text: "Job readiness score (explainable breakdown)" },
    { icon: Users, text: "Role requirements (skills, location, availability)" },
  ];

  const notConsidered = [
    "Tribe/ethnicity, religion, political views",
    "Health information",
    "Gender/sexual orientation",
    "Social connections or background advantages",
  ];

  const eligibilityExamples = [
    "Completing a specific course track",
    "Achieving a minimum score on relevant assessments",
    "Being part of a cohort program",
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>How Matching Works | WorkCentral</title>
        <meta name="description" content="Learn how WorkCentral matches learners to jobs and internships using fair, explainable, skill-based recommendations." />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            How WorkCentral Matches Learners to Jobs and Internships
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Transparent, skill-based matching that prioritizes what you can do — not who you know.
          </p>
        </div>

        {/* What We Do */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">What We Do</h2>
            <p className="text-gray-700 leading-relaxed">
              WorkCentral helps learners connect to jobs and internships by combining the skills they've learned, 
              the outcomes they've achieved, and what employers actually need. We use a mix of skill-based rules 
              and AI-assisted recommendations to support fair, explainable placement decisions.
            </p>
          </CardContent>
        </Card>

        {/* What Matching Considers */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              What Our Matching Considers
            </h2>
            <p className="text-gray-700 mb-6">
              Our matching looks at job-relevant signals such as:
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {consideredSignals.map((signal, index) => (
                <div key={index} className="flex items-start gap-3 p-4 bg-green-50 rounded-lg border border-green-100">
                  <signal.icon className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{signal.text}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-gray-600 italic">
              We prioritize what a person can do — not who they know.
            </p>
          </CardContent>
        </Card>

        {/* What Matching Does NOT Consider */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="h-6 w-6 text-red-600" />
              What Our Matching Does NOT Consider
            </h2>
            <p className="text-gray-700 mb-6">
              WorkCentral does not use protected or sensitive attributes such as:
            </p>
            <ul className="space-y-3">
              {notConsidered.map((item, index) => (
                <li key={index} className="flex items-center gap-3 text-gray-700">
                  <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Human Decision-Making */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Human Decision-Making
            </h2>
            <div className="bg-primary/5 rounded-lg p-6 border border-primary/20">
              <p className="text-gray-800 font-medium mb-4">
                WorkCentral does not automatically hire anyone.
              </p>
              <p className="text-gray-700 mb-4">
                Employers and placement teams make the final decisions. Our system provides:
              </p>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Recommendations based on verified skills
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Clear explanations for every match
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Actionable feedback to help learners improve
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Why You May Not Qualify */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-amber-600" />
              Why You May Not Qualify for a Role
            </h2>
            <p className="text-gray-700 mb-4">
              Some opportunities require specific outcomes, for example:
            </p>
            <ul className="space-y-2 mb-6">
              {eligibilityExamples.map((example, index) => (
                <li key={index} className="flex items-center gap-3 text-gray-700">
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </span>
                  {example}
                </li>
              ))}
            </ul>
            <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">
              When a learner is not eligible, we show <strong>why</strong> and what steps can help them qualify.
            </p>
          </CardContent>
        </Card>

        {/* How We Promote Fairness */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Scale className="h-6 w-6 text-primary" />
              How We Promote Fairness
            </h2>
            <p className="text-gray-700 mb-4">
              We continuously monitor:
            </p>
            <div className="grid gap-3 md:grid-cols-3 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-900">Who gets shortlisted</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-900">Who gets interviewed</p>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="font-semibold text-gray-900">Who gets hired</p>
              </div>
            </div>
            <p className="text-gray-700">
              ...across cohorts and training tracks. If we detect unhealthy patterns, we investigate and adjust.
            </p>
          </CardContent>
        </Card>

        {/* Your Right to Appeal */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              Your Right to Appeal
            </h2>
            <p className="text-gray-700 mb-4">
              Learners can request a review if they believe:
            </p>
            <ul className="space-y-2 mb-6">
              <li className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="h-4 w-4 text-primary" />
                Their readiness score is incorrect
              </li>
              <li className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="h-4 w-4 text-primary" />
                They were blocked unfairly
              </li>
              <li className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="h-4 w-4 text-primary" />
                Their profile data is incomplete
              </li>
            </ul>
            <p className="text-gray-600 italic">
              We treat appeals seriously and respond within defined timelines.
            </p>
          </CardContent>
        </Card>

        {/* Contact */}
        <div className="text-center p-8 bg-primary/5 rounded-lg border border-primary/20">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Questions?</h2>
          <p className="text-gray-700 mb-4">
            For transparency questions, partner onboarding, or program audits, contact:
          </p>
          <a 
            href={`mailto:${CONTACT_INFO.email.support}`}
            className="text-primary hover:underline font-medium"
          >
            {CONTACT_INFO.email.support}
          </a>
          <p className="mt-4">
            <a href="/placement-faq" className="text-primary hover:underline">
              View our Eligibility & Placement FAQ →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default HowMatchingWorksPage;
