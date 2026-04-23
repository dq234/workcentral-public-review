import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL, JOBS_BASE_URL, ORGANIZATION_INFO, buildJobUrl } from '@/config/urls';

export interface JobData {
  id: string;
  title: string;
  company?: string;
  location: string;
  employment_type: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  job_description: string;
  is_remote?: boolean;
  deadline?: string;
  published_at?: string;
  created_at: string;
  skills_required?: string[];
  education_requirements?: string;
  experience_level?: string;
}

// Compute validThrough: deadline if present, otherwise created_at + 90 days
function getValidThrough(job: JobData): string {
  if (job.deadline) return job.deadline;
  const date = new Date(job.created_at);
  date.setDate(date.getDate() + 90);
  return date.toISOString().split('T')[0];
}

const DEFAULT_ADDRESS = {
  streetAddress: "5 Alhaji Tokan Street, Alaka Estate, Surulere",
  postalCode: "101283",
};

function buildAddress(location?: string) {
  return {
    "@type": "PostalAddress",
    streetAddress: DEFAULT_ADDRESS.streetAddress,
    addressLocality: location?.split(',')[0] || "Lagos",
    addressRegion: location?.includes(',') ? location.split(',')[1]?.trim() : "Lagos State",
    postalCode: DEFAULT_ADDRESS.postalCode,
    addressCountry: "NG"
  };
}

interface JobsListStructuredDataProps {
  jobs: JobData[];
}

interface SingleJobStructuredDataProps {
  job: JobData;
}

/**
 * Generate ItemList schema for jobs listing page (/learn/jobs)
 */
export const JobsListStructuredData: React.FC<JobsListStructuredDataProps> = ({ jobs }) => {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Available Job Opportunities at Recraft",
    description: "Browse current job openings matched by AI to your skills and learning achievements",
    url: JOBS_BASE_URL,
    numberOfItems: jobs.length,
    itemListElement: jobs.map((job, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "JobPosting",
        "@id": buildJobUrl(job.id),
        title: job.title,
        description: job.job_description?.slice(0, 250) || `${job.title} position at ${job.company || 'WorkCentral'}`,
        url: buildJobUrl(job.id),
        datePosted: job.created_at,
        validThrough: getValidThrough(job),
        employmentType: mapEmploymentType(job.employment_type),
        hiringOrganization: {
          "@type": "Organization",
          name: job.company || ORGANIZATION_INFO.name,
          sameAs: job.company ? undefined : SITE_URL
        },
        jobLocation: {
          "@type": "Place",
          address: buildAddress(job.location)
        },
        ...(job.is_remote && {
          jobLocationType: "TELECOMMUTE"
        }),
        ...(job.salary_min || job.salary_max ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: job.currency || "NGN",
            value: {
              "@type": "QuantitativeValue",
              minValue: job.salary_min,
              maxValue: job.salary_max,
              unitText: "MONTH"
            }
          }
        } : {}),
        identifier: {
          "@type": "PropertyValue",
          name: "Recraft Jobs",
          value: job.id
        },
        directApply: true
      }
    }))
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(itemListSchema)}
      </script>
    </Helmet>
  );
};

/**
 * Generate full JobPosting schema for individual job page (/learn/jobs/:id)
 */
export const SingleJobStructuredData: React.FC<SingleJobStructuredDataProps> = ({ job }) => {
  const jobPostingSchema = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "@id": buildJobUrl(job.id),
    title: job.title,
    description: job.job_description,
    url: buildJobUrl(job.id),
    datePosted: job.created_at,
    validThrough: getValidThrough(job),
    employmentType: mapEmploymentType(job.employment_type),
    hiringOrganization: {
      "@type": "Organization",
      name: job.company || ORGANIZATION_INFO.name,
      sameAs: job.company ? undefined : SITE_URL,
      logo: ORGANIZATION_INFO.logo
    },
    jobLocation: {
      "@type": "Place",
      address: buildAddress(job.location)
    },
    ...(job.is_remote && {
      jobLocationType: "TELECOMMUTE",
      applicantLocationRequirements: {
        "@type": "Country",
        name: "Nigeria"
      }
    }),
    ...(job.salary_min || job.salary_max ? {
      baseSalary: {
        "@type": "MonetaryAmount",
        currency: job.currency || "NGN",
        value: {
          "@type": "QuantitativeValue",
          minValue: job.salary_min,
          maxValue: job.salary_max,
          unitText: "MONTH"
        }
      }
    } : {}),
    ...(job.skills_required && job.skills_required.length > 0 && {
      skills: job.skills_required.join(", ")
    }),
    ...(job.education_requirements && {
      educationRequirements: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: job.education_requirements
      }
    }),
    ...(job.experience_level && {
      experienceRequirements: {
        "@type": "OccupationalExperienceRequirements",
        monthsOfExperience: mapExperienceToMonths(job.experience_level)
      }
    }),
    identifier: {
      "@type": "PropertyValue",
      name: "Recraft Jobs",
      value: job.id
    },
    directApply: true
  };

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(jobPostingSchema)}
      </script>
    </Helmet>
  );
};

// Helper to map employment type to schema.org format
function mapEmploymentType(type: string): string {
  const mapping: Record<string, string> = {
    'full_time': 'FULL_TIME',
    'full-time': 'FULL_TIME',
    'fulltime': 'FULL_TIME',
    'part_time': 'PART_TIME',
    'part-time': 'PART_TIME',
    'parttime': 'PART_TIME',
    'contract': 'CONTRACTOR',
    'contractor': 'CONTRACTOR',
    'temporary': 'TEMPORARY',
    'temp': 'TEMPORARY',
    'intern': 'INTERN',
    'internship': 'INTERN',
    'volunteer': 'VOLUNTEER'
  };
  return mapping[type?.toLowerCase()] || 'FULL_TIME';
}

// Helper to map experience level to months
function mapExperienceToMonths(level: string): number {
  const mapping: Record<string, number> = {
    'entry': 0,
    'entry_level': 0,
    'junior': 12,
    'mid': 36,
    'mid_level': 36,
    'senior': 60,
    'senior_level': 60,
    'lead': 84,
    'principal': 120,
    'executive': 120
  };
  return mapping[level?.toLowerCase()] || 0;
}

export default JobsListStructuredData;
