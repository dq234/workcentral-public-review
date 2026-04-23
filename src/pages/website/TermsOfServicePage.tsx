
import React from 'react';
import { Helmet } from "react-helmet-async";

const TermsOfServicePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Terms of Service | WorkCentral</title>
        <meta name="description" content="WorkCentral's terms of service governing the use of our workspace solutions and business services." />
        <link rel="canonical" href="https://workcentral.io/terms-of-service" />
      </Helmet>

      <div className="container mx-auto max-w-4xl py-16 px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Terms of Service</h1>
        <p className="text-sm text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="bg-white rounded-lg shadow-sm p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700">
              By accessing and using WorkCentral's services, you accept and agree to be bound by the terms and provision of this agreement. 
              If you do not agree to abide by the above, please do not use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Service Description</h2>
            <p className="text-gray-700 mb-4">WorkCentral provides comprehensive business solutions including:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Virtual office services and business addresses</li>
              <li>Physical office spaces and meeting rooms</li>
              <li>Coworking spaces and hot desk solutions</li>
              <li>Business setup and registration services</li>
              <li>Digital tools and business management solutions</li>
              <li>Talent acquisition and recruitment services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Responsibilities</h2>
            <ul className="list-disc ml-6 space-y-2 text-gray-700">
              <li>Provide accurate and complete information during registration</li>
              <li>Maintain the confidentiality of your account credentials</li>
              <li>Use services in compliance with applicable laws and regulations</li>
              <li>Respect other users and maintain professional conduct</li>
              <li>Pay all fees and charges associated with your service usage</li>
              <li>Report any unauthorized use of your account immediately</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Payment Terms</h2>
            <div className="space-y-4 text-gray-700">
              <p>Payment for services is due according to the billing cycle selected (monthly, quarterly, or annually).</p>
              <ul className="list-disc ml-6 space-y-2">
                <li>All fees are non-refundable unless otherwise specified</li>
                <li>Late payments may result in service suspension</li>
                <li>We accept major credit cards, bank transfers, and digital payments</li>
                <li>Prices are subject to change with 30 days notice</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Service Availability</h2>
            <p className="text-gray-700">
              We strive to maintain 99.9% uptime for our digital services. Physical spaces are available during 
              posted business hours. We reserve the right to perform maintenance that may temporarily affect service availability.
            </p>
          </section>

          <section id="refund-policy">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Refund & Cancellation Policy</h2>
            <p className="text-gray-700 mb-4">
              WorkCentral provides business services including virtual offices, meeting room rentals, coworking access, 
              and company registration. As a service-based business, the following refund and cancellation terms apply:
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Refund Policy</h3>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li><strong>Services are non-refundable</strong> once delivered or activated, unless otherwise required by Nigerian consumer protection law.</li>
              <li><strong>Meeting room and training room bookings</strong> cancelled at least 48 hours before the scheduled time are eligible for a full credit toward a future booking. Cancellations within 48 hours are non-refundable.</li>
              <li><strong>Virtual office subscriptions</strong> are billed in advance. No refunds are issued for unused portions of a billing period. Prorated credits may be applied at WorkCentral's discretion for mid-cycle plan changes.</li>
              <li><strong>Company registration fees</strong> are non-refundable once the CAC filing process has been initiated.</li>
              <li><strong>Coworking day passes</strong> are non-refundable and non-transferable once purchased.</li>
            </ul>

            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Cancellation Terms</h3>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Virtual office and workspace subscriptions can be cancelled with <strong>30 days written notice</strong> before the next billing cycle.</li>
              <li>Physical office leases require <strong>60 days written notice</strong>.</li>
              <li>Cancellation requests should be submitted via email to <strong>bookings@workcentral.ng</strong> or through your WorkCentral dashboard.</li>
              <li>Your service remains active until the end of the current paid billing period.</li>
              <li>Data export is available for 30 days after cancellation.</li>
            </ul>

            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Dispute Resolution</h3>
            <p className="text-gray-700 mb-4">
              If you believe you are entitled to a refund or have a billing dispute, please contact us within 14 days of the charge. 
              We will review your request and respond within 5 business days.
            </p>
            <div className="text-gray-700 mb-4">
              <p>Email: <strong>bookings@workcentral.ng</strong></p>
              <p>Phone: <strong>+234 704 330 3377</strong></p>
              <p>Address: <strong>#5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria</strong></p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Limitation of Liability</h2>
            <p className="text-gray-700">
              WorkCentral's liability is limited to the amount paid for services in the preceding 12 months. 
              We are not liable for indirect, incidental, or consequential damages arising from service use.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Training, Placement & Employment Disclaimer</h2>
            <p className="text-gray-700 mb-4">
              WorkCentral provides training, career readiness programs, and placement facilitation services designed to improve learners' employability and access to opportunities.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">No Guarantee of Employment</h3>
            <p className="text-gray-700 mb-4">
              Participation in any WorkCentral training program, cohort, internship pipeline, or placement initiative does not guarantee employment, internship placement, or income. Hiring decisions are made solely by independent employers and partner organizations, not by WorkCentral.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Eligibility Rules</h3>
            <p className="text-gray-700 mb-2">Certain job or internship opportunities may require:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Completion of specific courses or cohorts</li>
              <li>Achievement of minimum assessment or readiness scores</li>
              <li>Fulfillment of program-specific criteria</li>
            </ul>
            <p className="text-gray-700 mb-4">
              Failure to meet eligibility requirements may restrict access to some opportunities. WorkCentral reserves the right to enforce eligibility rules to ensure fair, outcome-driven placement.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">AI-Assisted Recommendations</h3>
            <p className="text-gray-700 mb-2">WorkCentral may use AI-assisted tools to:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Recommend opportunities</li>
              <li>Rank candidate-job fit</li>
              <li>Provide career improvement feedback</li>
            </ul>
            <p className="text-gray-700 mb-4">
              These tools are assistive, not determinative, do not make final hiring decisions, and are subject to human review and governance.
            </p>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Employer Responsibility</h3>
            <p className="text-gray-700 mb-2">Employers and partner organizations are solely responsible for:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Recruitment decisions</li>
              <li>Interview processes</li>
              <li>Offers, stipends, compensation, and contracts</li>
              <li>Compliance with labor laws and regulations</li>
            </ul>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Learner Responsibility</h3>
            <p className="text-gray-700 mb-2">Learners are responsible for:</p>
            <ul className="list-disc ml-6 space-y-2 text-gray-700 mb-4">
              <li>Maintaining accurate profile information</li>
              <li>Completing required learning activities</li>
              <li>Engaging professionally with employers</li>
              <li>Complying with program rules and codes of conduct</li>
            </ul>
            
            <h3 className="text-lg font-medium text-gray-900 mt-6 mb-3">Right to Review and Appeal</h3>
            <p className="text-gray-700">
              Learners may request a review of eligibility or placement decisions in accordance with WorkCentral's published appeal procedures. Reviews do not guarantee a change in outcome.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Contact Information</h2>
            <p className="text-gray-700 mb-4">
              For questions about these terms, please contact us:
            </p>
            <div className="text-gray-700">
              <p>Email: bookings@workcentral.ng</p>
              <p>Phone: +234 704 330 3377</p>
              <p>Address: #5 Alhaji Tokan Street, Alaka Estate, Surulere, Lagos, Nigeria</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
