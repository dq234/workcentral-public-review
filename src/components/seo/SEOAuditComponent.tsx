
import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';

interface SEOMetric {
  name: string;
  status: 'good' | 'warning' | 'error';
  message: string;
  recommendation?: string;
}

export const SEOAuditComponent: React.FC = () => {
  const [metrics, setMetrics] = useState<SEOMetric[]>([]);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const auditSEO = () => {
      const results: SEOMetric[] = [];
      
      // Check title tag
      const title = document.querySelector('title')?.textContent;
      if (!title) {
        results.push({
          name: 'Title Tag',
          status: 'error',
          message: 'Missing title tag',
          recommendation: 'Add a descriptive title tag (50-60 characters)'
        });
      } else if (title.length < 30) {
        results.push({
          name: 'Title Tag',
          status: 'warning', 
          message: `Title too short (${title.length} characters)`,
          recommendation: 'Expand title to 50-60 characters for better SEO'
        });
      } else if (title.length > 60) {
        results.push({
          name: 'Title Tag',
          status: 'warning',
          message: `Title too long (${title.length} characters)`,
          recommendation: 'Shorten title to under 60 characters'
        });
      } else {
        results.push({
          name: 'Title Tag',
          status: 'good',
          message: `Good title length (${title.length} characters)`
        });
      }

      // Check meta description
      const description = document.querySelector('meta[name="description"]')?.getAttribute('content');
      if (!description) {
        results.push({
          name: 'Meta Description',
          status: 'error',
          message: 'Missing meta description',
          recommendation: 'Add a compelling meta description (150-160 characters)'
        });
      } else if (description.length < 120) {
        results.push({
          name: 'Meta Description',
          status: 'warning',
          message: `Description too short (${description.length} characters)`,
          recommendation: 'Expand description to 150-160 characters'
        });
      } else if (description.length > 160) {
        results.push({
          name: 'Meta Description',
          status: 'warning',
          message: `Description too long (${description.length} characters)`,
          recommendation: 'Shorten description to under 160 characters'
        });
      } else {
        results.push({
          name: 'Meta Description',
          status: 'good',
          message: `Good description length (${description.length} characters)`
        });
      }

      // Check canonical URL
      const canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        results.push({
          name: 'Canonical URL',
          status: 'warning',
          message: 'Missing canonical URL',
          recommendation: 'Add canonical URL to prevent duplicate content issues'
        });
      } else {
        results.push({
          name: 'Canonical URL',
          status: 'good',
          message: 'Canonical URL present'
        });
      }

      // Check structured data
      const structuredData = document.querySelector('script[type="application/ld+json"]');
      if (!structuredData) {
        results.push({
          name: 'Structured Data',
          status: 'warning',
          message: 'No structured data found',
          recommendation: 'Add JSON-LD structured data for better search visibility'
        });
      } else {
        results.push({
          name: 'Structured Data',
          status: 'good',
          message: 'Structured data present'
        });
      }

      // Check heading structure
      const h1s = document.querySelectorAll('h1');
      if (h1s.length === 0) {
        results.push({
          name: 'H1 Tag',
          status: 'error',
          message: 'No H1 tag found',
          recommendation: 'Add exactly one H1 tag per page'
        });
      } else if (h1s.length > 1) {
        results.push({
          name: 'H1 Tag',
          status: 'warning',
          message: `Multiple H1 tags found (${h1s.length})`,
          recommendation: 'Use only one H1 tag per page'
        });
      } else {
        results.push({
          name: 'H1 Tag',
          status: 'good',
          message: 'Single H1 tag found'
        });
      }

      // Check images for alt text
      const images = document.querySelectorAll('img');
      const imagesWithoutAlt = Array.from(images).filter(img => !img.alt);
      if (imagesWithoutAlt.length > 0) {
        results.push({
          name: 'Image Alt Text',
          status: 'warning',
          message: `${imagesWithoutAlt.length} images missing alt text`,
          recommendation: 'Add descriptive alt text to all images'
        });
      } else if (images.length > 0) {
        results.push({
          name: 'Image Alt Text',
          status: 'good',
          message: 'All images have alt text'
        });
      }

      // Check internal links - count links starting with / or containing the site domain
      const internalLinks = document.querySelectorAll('a[href^="/"], a[href*="workcentral.io"]');
      if (internalLinks.length < 5) {
        results.push({
          name: 'Internal Links',
          status: 'warning',
          message: `Limited internal links (${internalLinks.length})`,
          recommendation: 'Add more internal links to improve site navigation and SEO'
        });
      } else {
        results.push({
          name: 'Internal Links',
          status: 'good',
          message: `Good internal linking (${internalLinks.length} links)`
        });
      }

      // Calculate score
      const goodCount = results.filter(r => r.status === 'good').length;
      const totalCount = results.length;
      const calculatedScore = Math.round((goodCount / totalCount) * 100);

      setMetrics(results);
      setScore(calculatedScore);
    };

    // Run audit after a short delay to ensure DOM is ready
    const timer = setTimeout(auditSEO, 1000);
    return () => clearTimeout(timer);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Only show in development or for admin users
  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-md">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            SEO Audit
          </h3>
          <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
            {score}%
          </div>
        </div>
        
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {metrics.map((metric, index) => (
            <div key={index} className="flex items-start gap-2 text-sm">
              {getStatusIcon(metric.status)}
              <div className="flex-1">
                <div className="font-medium">{metric.name}</div>
                <div className="text-gray-600">{metric.message}</div>
                {metric.recommendation && (
                  <div className="text-gray-500 italic text-xs mt-1">
                    {metric.recommendation}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SEOAuditComponent;
