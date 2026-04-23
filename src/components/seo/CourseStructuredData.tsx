import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SITE_URL, ORGANIZATION_INFO, buildCourseUrl } from '@/config/urls';

interface CourseData {
  id: string;
  slug?: string;
  title: string;
  description: string;
  price?: number;
  currency?: string;
  duration?: number;
  difficulty?: string;
  instructor_name?: string;
  thumbnail_url?: string;
  tags?: string[];
  learning_objectives?: string[];
  published_at?: string;
  created_at?: string;
  is_online?: boolean;
  start_date?: string;
  end_date?: string;
  certificate_awarded?: boolean;
}

interface CourseListStructuredDataProps {
  courses: CourseData[];
}

interface SingleCourseStructuredDataProps {
  course: CourseData;
}

/**
 * Generate ItemList schema for courses catalog (/learn/courses)
 */
export const CourseListStructuredData: React.FC<CourseListStructuredDataProps> = ({ courses }) => {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Recraft Learning Courses",
    description: "Professional development courses powered by AI-driven personalized learning",
    url: `${SITE_URL}/learn/courses`,
    numberOfItems: courses.length,
    itemListElement: courses.map((course, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: buildCourseSchema(course)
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
 * Generate full Course schema for individual course page (/learn/courses/:slug)
 */
export const SingleCourseStructuredData: React.FC<SingleCourseStructuredDataProps> = ({ course }) => {
  const courseSchema = buildCourseSchema(course);

  return (
    <Helmet>
      <script type="application/ld+json">
        {JSON.stringify(courseSchema)}
      </script>
    </Helmet>
  );
};

// Build comprehensive Course schema
function buildCourseSchema(course: CourseData) {
  const courseUrl = buildCourseUrl(course.slug || course.id);
  
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": courseUrl,
    name: course.title,
    description: course.description,
    url: courseUrl,
    provider: {
      "@type": "Organization",
      name: ORGANIZATION_INFO.name,
      sameAs: SITE_URL,
      logo: ORGANIZATION_INFO.logo
    },
    ...(course.instructor_name && {
      instructor: {
        "@type": "Person",
        name: course.instructor_name
      }
    }),
    ...(course.thumbnail_url && {
      image: course.thumbnail_url.startsWith('http') 
        ? course.thumbnail_url 
        : `${SITE_URL}${course.thumbnail_url}`
    }),
    ...(course.learning_objectives && course.learning_objectives.length > 0 && {
      teaches: course.learning_objectives.join(", ")
    }),
    ...(course.difficulty && {
      educationalLevel: mapDifficultyToLevel(course.difficulty)
    }),
    ...(course.duration && {
      timeRequired: `PT${course.duration}H`
    }),
    ...(course.certificate_awarded && {
      educationalCredentialAwarded: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Certificate of Completion",
        name: `${course.title} Certificate`
      }
    }),
    // Course Instance (specific offering)
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: course.is_online !== false ? "online" : "blended",
      courseWorkload: course.duration ? `PT${course.duration}H` : undefined,
      ...(course.start_date && {
        startDate: course.start_date
      }),
      ...(course.end_date && {
        endDate: course.end_date
      }),
      // Offer (pricing)
      offers: {
        "@type": "Offer",
        category: "Paid",
        price: course.price || 0,
        priceCurrency: course.currency || "NGN",
        availability: "https://schema.org/InStock",
        url: courseUrl,
        validFrom: course.published_at || course.created_at,
        seller: {
          "@type": "Organization",
          name: ORGANIZATION_INFO.name,
          sameAs: SITE_URL
        }
      }
    },
    inLanguage: "en",
    isAccessibleForFree: course.price === 0 || course.price === null
  };
}

// Map difficulty to educational level
function mapDifficultyToLevel(difficulty: string): string {
  const mapping: Record<string, string> = {
    'beginner': 'Beginner',
    'easy': 'Beginner',
    'intermediate': 'Intermediate',
    'medium': 'Intermediate',
    'advanced': 'Advanced',
    'hard': 'Advanced',
    'expert': 'Professional'
  };
  return mapping[difficulty?.toLowerCase()] || 'Beginner';
}

export default CourseListStructuredData;
