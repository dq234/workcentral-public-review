
import React from 'react';

const About: React.FC = () => {
  return (
    <div className="min-h-screen py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">About Bizavest</h1>
          <p className="text-xl text-gray-600">Empowering businesses with comprehensive solutions</p>
        </div>
        
        <div className="prose prose-lg max-w-none">
          <p>
            Bizavest is a comprehensive business management platform designed to help organizations 
            streamline their operations, manage their workforce, and accelerate growth. Our suite 
            of integrated tools covers everything from recruitment and HR management to visitor 
            tracking and workspace optimization.
          </p>
          
          <h2>Our Mission</h2>
          <p>
            To provide businesses with the tools they need to succeed in today's competitive 
            landscape while maintaining focus on efficiency, security, and user experience.
          </p>
          
          <h2>What We Offer</h2>
          <ul>
            <li>Advanced recruitment and talent management</li>
            <li>Comprehensive visitor management system</li>
            <li>Workspace and facility management</li>
            <li>AI-powered business insights</li>
            <li>Secure document management</li>
            <li>Real-time analytics and reporting</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default About;
