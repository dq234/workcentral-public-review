/**
 * Centralized URL configuration for the WorkCentral platform
 * Single source of truth for all domain references
 */

// Primary site URL - used for canonical tags, structured data, OpenGraph
export const SITE_URL = "https://workcentral.io";

// Learn platform base URL
export const LEARN_BASE_URL = `${SITE_URL}/learn`;

// Jobs portal URL
export const JOBS_BASE_URL = `${LEARN_BASE_URL}/jobs`;

// Courses catalog URL
export const COURSES_BASE_URL = `${LEARN_BASE_URL}/courses`;

// Helper function to build full URLs
export const buildUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL}${cleanPath}`;
};

// Helper function to build learn URLs
export const buildLearnUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return cleanPath ? `${LEARN_BASE_URL}/${cleanPath}` : LEARN_BASE_URL;
};

// Helper for courses URLs
export const buildCourseUrl = (slug: string): string => {
  return `${COURSES_BASE_URL}/${slug}`;
};

// Helper for jobs URLs
export const buildJobUrl = (id: string): string => {
  return `${JOBS_BASE_URL}/${id}`;
};

// Organization info for structured data
export const ORGANIZATION_INFO = {
  name: "WorkCentral",
  legalName: "WorkCentral Nigeria Limited",
  url: SITE_URL,
  logo: `${SITE_URL}/lovable-uploads/workcentral-logo.png`,
  email: "info@workcentral.io",
  phone: "+234 700 WORKCENTRAL",
  address: {
    streetAddress: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
    addressLocality: "Lagos",
    addressRegion: "Lagos State",
    postalCode: "101283",
    addressCountry: "NG"
  },
  sameAs: [
    "https://www.linkedin.com/company/workcentral-ng",
    "https://twitter.com/workcentral_ng",
    "https://www.facebook.com/workcentralng"
  ]
};
