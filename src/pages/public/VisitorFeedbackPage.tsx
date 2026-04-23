import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { VisitorFeedbackForm } from '@/components/visitor/VisitorFeedbackForm';
import { Building2 } from 'lucide-react';

const VisitorFeedbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const visitId = searchParams.get('visit') || searchParams.get('v');
  const visitorName = searchParams.get('name');

  if (!visitId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-2xl">❌</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Invalid Feedback Link</h1>
          <p className="text-muted-foreground">
            This feedback link is missing required information.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Share Your Feedback | WorkCentral</title>
        <meta name="description" content="Rate your visit experience at WorkCentral" />
      </Helmet>
      
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-white/20">
          <div className="max-w-4xl mx-auto px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">WorkCentral</h1>
                <p className="text-xs text-muted-foreground">Visitor Feedback</p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-6 py-12">
          <VisitorFeedbackForm
            visitId={visitId}
            visitorName={visitorName || undefined}
            onComplete={() => {
              // Optionally redirect after a delay
              setTimeout(() => {
                window.location.href = '/';
              }, 3000);
            }}
          />
        </main>
      </div>
    </>
  );
};

export default VisitorFeedbackPage;
