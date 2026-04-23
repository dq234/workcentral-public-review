import React, { Suspense, useEffect } from 'react';
import { Navigate, RouteObject, useSearchParams } from 'react-router-dom';
import { OptimizedLoadingPage } from '@/components/loading/OptimizedLoadingPage';
import RedirectPreservingQuery from '@/components/routing/RedirectPreservingQuery';

// Services & Solutions
const FeaturesPage = React.lazy(() => import('@/pages/website/FeaturesPage'));
const AllServicesPage = React.lazy(() => import('@/pages/website/AllServicesPage'));
const ServicesPage = React.lazy(() => import('@/pages/website/ServicesPage'));
const ServicesSplashPage = React.lazy(() => import('@/pages/website/ServicesSplashPage'));
const SolutionsPage = React.lazy(() => import('@/pages/website/SolutionsPage'));
const VirtualOfficeSubscriptionWizard = React.lazy(() => import('@/pages/website/services/VirtualOfficeSubscriptionWizard'));
const VirtualOfficeVerifyPayment = React.lazy(() => import('@/pages/website/services/VirtualOfficeVerifyPayment'));
const ServiceComparisonPage = React.lazy(() => import('@/pages/website/ServiceComparisonPage'));
const AllInOneSolution = React.lazy(() => import('@/pages/website/all-in-one-solution/AllInOneSolution'));
const ServiceBundlesPage = React.lazy(() => import('@/pages/website/ServiceBundlesPage'));

// Service Detail Pages
const VirtualOfficeServicePage = React.lazy(() => import('@/pages/website/services/VirtualOfficeServicePage'));
const PhysicalOfficeServicePage = React.lazy(() => import('@/pages/website/services/PhysicalOfficeServicePage'));
const MeetingTrainingRoomsPage = React.lazy(() => import('@/pages/website/services/MeetingTrainingRoomsPage'));
const BusinessSetupServicePage = React.lazy(() => import('@/pages/website/services/BusinessSetupServicePage'));
const RecruitmentServicePage = React.lazy(() => import('@/pages/website/services/RecruitmentServicePage'));
const MeetingRoomsServicePage = React.lazy(() => import('@/pages/website/services/MeetingRoomsServicePage'));
const DigitalToolsPage = React.lazy(() => import('@/pages/website/DigitalToolsPage'));
const TrainingServicePage = React.lazy(() => import('@/pages/website/services/TrainingServicePage'));
const TalentSolutionsServicePage = React.lazy(() => import('@/pages/website/services/TalentSolutionsServicePage'));
const HRServicesPage = React.lazy(() => import('@/pages/website/services/HRServicesPage'));
const WebDevelopmentPage = React.lazy(() => import('@/pages/website/services/WebDevelopmentPage'));
const MobileAppPage = React.lazy(() => import('@/pages/website/services/MobileAppPage'));
const SaaSCRMERPPage = React.lazy(() => import('@/pages/website/services/SaaSCRMERPPage'));
const BusinessSetupPausedPage = React.lazy(() => import('@/pages/website/BusinessSetupPausedPage'));

// Business Services
const BusinessGuidePage = React.lazy(() => import('@/pages/website/BusinessGuidePage'));
const BusinessGuide = React.lazy(() => import('@/pages/website/BusinessGuide'));
const BusinessGuideDownload = React.lazy(() => import('@/pages/website/BusinessGuideDownload'));
const VirtualOfficeForm = React.lazy(() => import('@/pages/website/VirtualOfficeForm'));

// Booking
const UnifiedBookingPage = React.lazy(() => import('@/pages/website/UnifiedBookingPage'));

const wrap = (Comp: React.LazyExoticComponent<React.ComponentType<any>>) => (
  <Suspense fallback={<OptimizedLoadingPage />}>
    <Comp />
  </Suspense>
);

/**
 * Thin wrapper that renders UnifiedBookingPage while setting the
 * `service` search-param so the booking flow pre-selects the right type.
 * This avoids an HTTP redirect hop (SEO-friendly).
 */
const BookingWithService: React.FC<{ service: string }> = ({ service }) => {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('service') !== service) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('service', service);
        return next;
      }, { replace: true });
    }
  }, [service, searchParams, setSearchParams]);

  return (
    <Suspense fallback={<OptimizedLoadingPage />}>
      <UnifiedBookingPage />
    </Suspense>
  );
};

export const servicesRoutes: RouteObject[] = [
  // Services & Solutions
  { path: 'features', element: wrap(FeaturesPage) },
  { path: 'services', element: wrap(ServicesPage) },
  { path: 'all-services', element: wrap(AllServicesPage) },
  { path: 'services-splash', element: wrap(ServicesSplashPage) },
  { path: 'solutions', element: wrap(SolutionsPage) },
  { path: 'service-comparison', element: wrap(ServiceComparisonPage) },
  { path: 'all-in-one', element: wrap(AllInOneSolution) },
  { path: 'bundles', element: wrap(ServiceBundlesPage) },

  // Service Detail Pages - 90-Day Focus Priority
  { path: 'services/private-offices', element: wrap(React.lazy(() => import('@/pages/website/services/PrivateOfficesServicePage'))) },
  { path: 'services/private-office', element: wrap(React.lazy(() => import('@/pages/website/services/PrivateOfficesServicePage'))) }, // Alias
  
  // Private Office Lease Checkout
  { path: 'services/private-office/checkout', element: wrap(React.lazy(() => import('@/pages/website/services/private-office/PrivateOfficeLeaseCheckout'))) },
  { path: 'services/private-office/verify', element: wrap(React.lazy(() => import('@/pages/website/services/private-office/PrivateOfficeVerifyPayment'))) },
  { path: 'solutions/business-management-software', element: wrap(React.lazy(() => import('@/pages/website/solutions/BusinessManagementSoftwarePage'))) },
  
  // Community & Coworking Spaces
  { path: 'services/community', element: wrap(React.lazy(() => import('@/pages/website/services/CommunityLandingPage'))) },
  { path: 'services/coworking', element: wrap(React.lazy(() => import('@/pages/website/services/coworking/CoworkingAccessPage'))) },
  { path: 'services/coworking/checkout', element: wrap(React.lazy(() => import('@/pages/website/services/coworking/CoworkingCheckoutPage'))) },
  { path: 'services/coworking/verify', element: wrap(React.lazy(() => import('@/pages/website/services/coworking/CoworkingVerifyPage'))) },
  { path: 'services/shared-office', element: wrap(React.lazy(() => import('@/pages/website/services/coworking/CoworkingAccessPage'))) }, // Alias
  
  // Service Detail Pages
  { path: 'services/virtual-office', element: wrap(VirtualOfficeServicePage) },
  { path: 'services/virtual-office/subscribe', element: wrap(VirtualOfficeSubscriptionWizard) },
  { path: 'services/virtual-office/verify', element: wrap(VirtualOfficeVerifyPayment) },
  { path: 'services/physical-office', element: wrap(PhysicalOfficeServicePage) },
  { path: 'services/meeting-training-rooms', element: wrap(MeetingTrainingRoomsPage) },
  { path: 'services/business-setup', element: wrap(BusinessSetupPausedPage) },
  { path: 'services/recruitment', element: wrap(RecruitmentServicePage) },
  { path: 'services/meeting-rooms', element: wrap(MeetingRoomsServicePage) },
  { path: 'services/digital-tools', element: wrap(DigitalToolsPage) },
  { path: 'services/training', element: wrap(TrainingServicePage) },
  { path: 'services/training-rooms', element: wrap(React.lazy(() => import('@/pages/website/services/TrainingRoomsServicePage'))) },
  { path: 'services/talent-solutions', element: wrap(TalentSolutionsServicePage) },
  { path: 'services/hr', element: wrap(HRServicesPage) },
  { path: 'services/human-resources', element: wrap(HRServicesPage) },
  { path: 'services/web-development', element: wrap(WebDevelopmentPage) },
  { path: 'services/mobile-app', element: wrap(MobileAppPage) },
  { path: 'services/saas-crm-erp', element: wrap(SaaSCRMERPPage) },
  
  // /office-suites and /meeting-rooms are redirected to canonical service pages in workspace-routes.tsx

  // Service-specific booking pages (render directly, no redirect hop)
  { path: 'services/book/virtual-office', element: <BookingWithService service="virtual-office" /> },
  { path: 'services/book/meeting-rooms', element: <BookingWithService service="meeting-room" /> },
  { path: 'services/book/physical-office', element: <BookingWithService service="office-suite" /> },
  { path: 'services/book/coworking', element: <Navigate to="/services/coworking" replace /> },

  // Business Services
  { path: 'business-guide', element: wrap(BusinessGuidePage) },
  { path: 'guide', element: wrap(BusinessGuide) },
  { path: 'guide/download', element: wrap(BusinessGuideDownload) },
  { path: 'virtual-office', element: wrap(VirtualOfficeServicePage) },
  { path: 'virtual-office/form', element: wrap(VirtualOfficeForm) },
  { path: 'digital-tools', element: <Navigate to="/services/digital-tools" replace /> },

  // Business Setup Paused Page
  { path: 'business-setup-paused', element: wrap(BusinessSetupPausedPage) },

  // Legacy path - render paused page directly (no redirect hop)
  { path: 'business-setup', element: wrap(BusinessSetupPausedPage) },

  // SEO Landing Pages - Service-Specific
  { path: 'company-registration-nigeria', element: wrap(React.lazy(() => import('@/pages/website/services/CompanyRegistrationNigeriaPage'))) },
  { path: 'meeting-rooms-lagos', element: wrap(React.lazy(() => import('@/pages/website/services/MeetingRoomsLagosPage'))) },
  { path: 'coworking-space-lagos', element: wrap(React.lazy(() => import('@/pages/website/services/CoworkingSpaceLagosPage'))) },
  { path: 'cac-registration-online', element: wrap(React.lazy(() => import('@/pages/website/services/CACRegistrationOnlinePage'))) },
  { path: 'business-setup-abuja', element: wrap(React.lazy(() => import('@/pages/website/services/BusinessSetupAbujaPage'))) },
  { path: 'business-name-registration', element: wrap(React.lazy(() => import('@/pages/website/services/BusinessNameRegistrationPage'))) },
  { path: 'company-formation-services', element: wrap(React.lazy(() => import('@/pages/website/services/CompanyFormationServicesPage'))) },
  { path: 'startup-registration-nigeria', element: wrap(React.lazy(() => import('@/pages/website/services/StartupRegistrationNigeriaPage'))) },
];