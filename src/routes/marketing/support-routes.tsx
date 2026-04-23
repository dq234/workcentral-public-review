import React, { Suspense } from 'react';
import { Navigate, RouteObject } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';

// Support & Information
const HelpPage = React.lazy(() => import('@/pages/website/HelpPage'));
const FAQPage = React.lazy(() => import('@/pages/website/FAQPage'));
const SubmitTicketPage = React.lazy(() => import('@/pages/website/SubmitTicketPage'));
const TestimonialsPage = React.lazy(() => import('@/pages/website/TestimonialsPage'));
const BlogPage = React.lazy(() => import('@/pages/website/BlogPage'));
const BlogPostPage = React.lazy(() => import('@/pages/website/BlogPostPage'));
const PressPage = React.lazy(() => import('@/pages/website/PressPage'));

// Pricing & Payment
const PricingPage = React.lazy(() => import('@/pages/website/PricingPage'));
const PaymentPage = React.lazy(() => import('@/pages/website/PaymentPage'));
const PaymentSuccessPage = React.lazy(() => import('@/pages/website/PaymentSuccessPage'));
const ContinueAfterPayment = React.lazy(() => import('@/pages/website/ContinueAfterPayment'));

// Legal
const PrivacyPolicyPage = React.lazy(() => import('@/pages/website/PrivacyPolicyPage'));
const PrivacyPolicy = React.lazy(() => import('@/pages/website/PrivacyPolicy'));
const TermsOfServicePage = React.lazy(() => import('@/pages/website/TermsOfServicePage'));

const UnsubscribePage = React.lazy(() => import('@/pages/website/UnsubscribePage'));

// Courses & Onboarding
const PublicCourseCatalog = React.lazy(() => import('@/pages/courses/PublicCourseCatalog'));
const OnboardingFlow = React.lazy(() => import('@/pages/onboarding/OnboardingFlow'));

// Public Recruitment Survey & Visitor
const PublicRecruitmentSurvey = React.lazy(() => import('@/pages/public/PublicRecruitmentSurvey'));
const VisitorRegistration = React.lazy(() => import('@/pages/public/VisitorRegistration'));

// Google Shopping Landing
const GoogleShoppingLandingPage = React.lazy(() => import('@/pages/website/GoogleShoppingLandingPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

export const supportRoutes: RouteObject[] = [
  // Support & Information
  { path: 'help', element: wrap(HelpPage) },
  { path: 'faq', element: wrap(FAQPage) },
  { path: 'submit-ticket', element: wrap(SubmitTicketPage) },
  { path: 'testimonials', element: wrap(TestimonialsPage) },

  // Blog & Content
  { path: 'blog', element: wrap(BlogPage) },
  { path: 'blog/:slug', element: wrap(BlogPostPage) },
  { path: 'press', element: wrap(PressPage) },

  // Pricing & Payment
  { path: 'pricing', element: wrap(PricingPage) },
  { path: 'payment', element: wrap(PaymentPage) },
  { path: 'payment-success', element: wrap(PaymentSuccessPage) },
  { path: 'continue', element: wrap(ContinueAfterPayment) },

  // Legal
  { path: 'privacy-policy', element: wrap(PrivacyPolicyPage) },
  { path: 'privacy', element: wrap(PrivacyPolicy) },
  { path: 'terms-of-service', element: wrap(TermsOfServicePage) },
  { path: 'terms', element: <Navigate to="/terms-of-service" replace /> },
  { path: 'unsubscribe', element: wrap(UnsubscribePage) },

  // Learning & Courses
  // /courses is handled by lms-routes (canonical redirect to /learn/courses)

  // Onboarding
  { path: 'onboarding', element: wrap(OnboardingFlow) },

  // Specialized Services
  { path: 'recruitment', element: <Navigate to="/services/recruitment" replace /> },
  { path: 'recruitment-request', element: wrap(PublicRecruitmentSurvey) },

  // Visitor Management - Public Access
  { path: 'visitor-registration', element: wrap(VisitorRegistration) },

  // Google Shopping Landing
  { path: 'offers', element: wrap(GoogleShoppingLandingPage) },
];
