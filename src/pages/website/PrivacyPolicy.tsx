
import React from 'react';
import { Helmet } from "react-helmet-async";

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Privacy Policy | WorkCentral</title>
        <meta name="description" content="WorkCentral's comprehensive privacy policy outlining how we collect, use, and protect your personal information." />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
        <p className="text-sm text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Information We Collect</h2>
            <div className="space-y-4 text-gray-700">
              <h3 className="text-lg font-medium">Personal Information</h3>
              <p>We collect information you provide directly to us, such as:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Name, email address, phone number, and business information</li>
                <li>Payment information and billing details</li>
                <li>Profile information and preferences</li>
                <li>Communications with our support team</li>
              </ul>

              <h3 className="text-lg font-medium mt-6">Usage Information</h3>
              <p>We automatically collect certain information about your use of our services:</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>Device information and browser type</li>
                <li>IP address and location data</li>
                <li>Usage patterns and service interactions</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. How We Use Your Information</h2>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Provide, maintain, and improve our services</li>
              <li>Process transactions and send related information</li>
              <li>Send technical notices and support messages</li>
              <li>Respond to your comments and questions</li>
              <li>Analyze usage trends and optimize user experience</li>
              <li>Comply with legal obligations and protect our rights</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Information Sharing</h2>
            <p className="text-gray-700 mb-4">We do not sell, trade, or rent your personal information. We may share your information in the following circumstances:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>With service providers who assist in our operations</li>
              <li>To comply with legal requirements or protect our rights</li>
              <li>In connection with a business transfer or acquisition</li>
              <li>With your explicit consent</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Data Security</h2>
            <p className="text-gray-700">We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes encryption, secure servers, and regular security assessments.</p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Your Rights</h2>
            <p className="text-gray-700 mb-4">You have the right to:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Access and update your personal information</li>
              <li>Request deletion of your data</li>
              <li>Opt-out of marketing communications</li>
              <li>Data portability and correction</li>
              <li>Lodge a complaint with supervisory authorities</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Placement & Employer Data Sharing</h2>
            <p className="text-gray-700 mb-4">
              To facilitate training outcomes, internships, and job placement services, WorkCentral may share limited learner information with verified employer partners.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Information Shared</h3>
            <p className="text-gray-700 mb-2">This may include:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Name and professional profile details</li>
              <li>Learning outcomes and certifications</li>
              <li>Readiness scores or summaries</li>
              <li>Application materials voluntarily submitted by the learner</li>
            </ul>
            <p className="text-gray-700 mb-4">
              WorkCentral does not share sensitive personal data (such as health, religion, ethnicity, or political views) as part of placement activities.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Purpose Limitation</h3>
            <p className="text-gray-700 mb-2">Shared information is used only for:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Evaluating job or internship applications</li>
              <li>Facilitating interviews and placements</li>
              <li>Program reporting (where required by sponsors)</li>
            </ul>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Consent</h3>
            <p className="text-gray-700 mb-4">
              By participating in WorkCentral placement programs or applying for opportunities, learners explicitly consent to this limited data sharing.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Data Protection</h3>
            <p className="text-gray-700 mb-2">All employer partners are required to:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Use learner data solely for recruitment purposes</li>
              <li>Protect data in accordance with applicable data protection laws (including NDPR)</li>
              <li>Refrain from unauthorized retention or sharing</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Contact Us</h2>
            <p className="text-gray-700">
              If you have any questions about this Privacy Policy, please contact us at:
            </p>
            <div className="mt-4 text-gray-700">
              <p>Email: privacy@workcentral.ng</p>
              <p>Phone: +234 (0) 700 WORKCENTRAL</p>
              <p>Address: 123 Business District, Lagos, Nigeria</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
