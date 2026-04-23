
import React from 'react';
import { TemplateType, WebsiteSettings } from '../types';
import { Users, Award, Mail, Phone, MapPin, ArrowRight, Star, ChevronRight } from 'lucide-react';

interface BusinessTemplateProps {
  template: TemplateType;
  settings: WebsiteSettings;
  isEditMode: boolean;
  activeElement: string | null;
  setActiveElement: (elementId: string | null) => void;
}

const BusinessTemplate: React.FC<BusinessTemplateProps> = ({
  template,
  settings,
  isEditMode,
  activeElement,
  setActiveElement
}) => {
  const handleElementClick = (elementId: string) => {
    if (isEditMode) {
      setActiveElement(elementId);
    }
  };
  
  const isElementActive = (elementId: string) => {
    return isEditMode && activeElement === elementId;
  };
  
  const getActiveClass = (elementId: string) => {
    return isElementActive(elementId) ? 'ring-2 ring-blue-500 ring-offset-2' : '';
  };

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{ 
        fontFamily: settings.typography.fontFamily,
        color: settings.colors.text,
        backgroundColor: settings.colors.background
      }}
    >
      {/* Header */}
      <header
        className={`py-4 px-4 md:px-6 ${getActiveClass('header')}`}
        onClick={() => handleElementClick('header')}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              {settings.header.logo ? (
                <img src={settings.header.logo} alt={settings.siteName} className="h-10" />
              ) : (
                <h1 className="text-xl font-bold" style={{ color: settings.colors.primary }}>
                  {settings.siteName}
                </h1>
              )}
            </div>
            
            <nav className="hidden md:flex space-x-6">
              {settings.header.links.map((link, index) => (
                <a 
                  key={index} 
                  href={link.url}
                  className="hover:text-opacity-70 transition-colors"
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  {link.text}
                </a>
              ))}
            </nav>
            
            <button 
              className={`
                px-4 py-2 text-white font-medium hidden md:block
                ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
              `}
              style={{ backgroundColor: settings.colors.primary }}
              onClick={(e) => isEditMode && e.preventDefault()}
            >
              Contact Us
            </button>
            
            <button className="md:hidden">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      
      {/* Hero Section */}
      {template.sections.includes('hero') && settings.sections.hero && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('hero')}`}
          onClick={() => handleElementClick('hero')}
        >
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                {settings.sections.hero.heading}
              </h1>
              <p className="text-xl mb-8 text-gray-600">
                {settings.sections.hero.subheading}
              </p>
              <button 
                className={`
                  px-6 py-3 font-medium text-white
                  ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                `}
                style={{ backgroundColor: settings.colors.primary }}
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                {settings.sections.hero.buttonText} <ArrowRight className="ml-2 h-4 w-4 inline" />
              </button>
            </div>
            <div className="rounded-lg overflow-hidden shadow-xl">
              {settings.sections.hero.backgroundImage ? (
                <img 
                  src={settings.sections.hero.backgroundImage} 
                  alt="Hero" 
                  className="w-full h-auto" 
                />
              ) : (
                <div className="bg-gray-200 h-80 w-full flex items-center justify-center">
                  <span className="text-gray-400">Hero Image</span>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
      
      {/* Services Section */}
      {template.sections.includes('services') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('services')}`}
          onClick={() => handleElementClick('services')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Our Services</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                We provide top-notch services to help your business grow and succeed in today's competitive market.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: settings.colors.primary }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Innovation</h3>
                <p className="text-gray-600">
                  We bring innovative solutions to complex problems, helping your business stay ahead of the curve.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: settings.colors.primary }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Security</h3>
                <p className="text-gray-600">
                  We implement robust security measures to protect your data and ensure peace of mind.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: settings.colors.primary }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">Performance</h3>
                <p className="text-gray-600">
                  Our solutions are optimized for performance, ensuring your business operates at peak efficiency.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* About Section */}
      {template.sections.includes('about') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('about')}`}
          onClick={() => handleElementClick('about')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="bg-gray-200 h-full min-h-[20rem] rounded-lg overflow-hidden">
                  <img 
                    src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=800&q=80" 
                    alt="About Us" 
                    className="w-full h-full object-cover" 
                  />
                </div>
              </div>
              <div>
                <h2 className="text-2xl md:text-4xl font-bold mb-6">About Our Company</h2>
                <p className="text-gray-600 mb-6">
                  Founded in 2010, our company has grown from a small startup to a leading provider of business solutions.
                  We are committed to excellence and innovation in everything we do.
                </p>
                <p className="text-gray-600 mb-8">
                  Our team of experts brings decades of combined experience to help solve your most complex business challenges.
                  We believe in building lasting relationships with our clients based on trust and delivering exceptional results.
                </p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold" style={{ color: settings.colors.primary }}>10+</span>
                    <span className="text-gray-600">Years of Experience</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold" style={{ color: settings.colors.primary }}>200+</span>
                    <span className="text-gray-600">Projects Completed</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold" style={{ color: settings.colors.primary }}>50+</span>
                    <span className="text-gray-600">Team Members</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-3xl font-bold" style={{ color: settings.colors.primary }}>98%</span>
                    <span className="text-gray-600">Client Satisfaction</span>
                  </div>
                </div>
                
                <button 
                  className={`
                    px-6 py-3 font-medium text-white
                    ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                  `}
                  style={{ backgroundColor: settings.colors.primary }}
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  Learn More About Us
                </button>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Team Section */}
      {template.sections.includes('team') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('team')}`}
          onClick={() => handleElementClick('team')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Our Leadership Team</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Meet the experienced professionals who lead our company to success.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="mb-4 rounded-full overflow-hidden w-40 h-40 mx-auto">
                  <img 
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80" 
                    alt="CEO" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold mb-1">John Smith</h3>
                <p className="text-gray-500 mb-4">CEO & Founder</p>
                <p className="text-gray-600 mb-4">
                  John brings over 15 years of experience in the industry and a passion for innovation.
                </p>
                <div className="flex justify-center space-x-3">
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                </div>
              </div>
              
              <div className="text-center">
                <div className="mb-4 rounded-full overflow-hidden w-40 h-40 mx-auto">
                  <img 
                    src="https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=400&q=80" 
                    alt="COO" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold mb-1">Sarah Johnson</h3>
                <p className="text-gray-500 mb-4">Chief Operations Officer</p>
                <p className="text-gray-600 mb-4">
                  Sarah oversees all operations and ensures our company delivers excellent service.
                </p>
                <div className="flex justify-center space-x-3">
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                </div>
              </div>
              
              <div className="text-center">
                <div className="mb-4 rounded-full overflow-hidden w-40 h-40 mx-auto">
                  <img 
                    src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80" 
                    alt="CTO" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-xl font-bold mb-1">Michael Chen</h3>
                <p className="text-gray-500 mb-4">Chief Technology Officer</p>
                <p className="text-gray-600 mb-4">
                  Michael leads our technical strategy and ensures we stay at the cutting edge.
                </p>
                <div className="flex justify-center space-x-3">
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                    </svg>
                  </a>
                  <a href="#" className="text-gray-400 hover:text-gray-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Contact Section */}
      {template.sections.includes('contact') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('contact')}`}
          onClick={() => handleElementClick('contact')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <h2 className="text-2xl md:text-4xl font-bold mb-6">Get In Touch</h2>
                <p className="text-gray-600 mb-8">
                  We'd love to hear from you. Fill out the form or reach out to us using the contact information below.
                </p>
                
                <div className="space-y-6">
                  <div className="flex items-start">
                    <MapPin className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                    <div>
                      <h3 className="font-medium">Our Office</h3>
                      <p className="text-gray-600">123 Business Street, Suite 100, New York, NY 10001</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Mail className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                    <div>
                      <h3 className="font-medium">Email Us</h3>
                      <p className="text-gray-600">info@yourcompany.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start">
                    <Phone className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                    <div>
                      <h3 className="font-medium">Call Us</h3>
                      <p className="text-gray-600">+1 (555) 123-4567</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8">
                  <h3 className="font-medium mb-4">Follow Us</h3>
                  <div className="flex space-x-4">
                    <a href="#" className="text-gray-400 hover:text-gray-500">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-gray-500">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-gray-500">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm3 8h-1.35c-.538 0-.65.221-.65.778v1.222h2l-.209 2h-1.791v7h-3v-7h-2v-2h2v-2.308c0-1.769.931-2.692 3.029-2.692h1.971v3z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-gray-500">
                      <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
              
              <div>
                <form className="p-6 bg-white rounded-lg shadow-sm border">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" htmlFor="name">
                        Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="w-full px-4 py-2 border rounded-md"
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" htmlFor="email">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        className="w-full px-4 py-2 border rounded-md"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1" htmlFor="subject">
                      Subject
                    </label>
                    <input
                      type="text"
                      id="subject"
                      className="w-full px-4 py-2 border rounded-md"
                      placeholder="How can we help you?"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1" htmlFor="message">
                      Message
                    </label>
                    <textarea
                      id="message"
                      rows={4}
                      className="w-full px-4 py-2 border rounded-md"
                      placeholder="Your message"
                    ></textarea>
                  </div>
                  
                  <button 
                    className={`
                      w-full px-6 py-3 font-medium text-white
                      ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                    `}
                    style={{ backgroundColor: settings.colors.primary }}
                    onClick={(e) => isEditMode && e.preventDefault()}
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Footer */}
      <footer 
        className={`py-12 px-4 md:px-6 bg-gray-900 text-white mt-auto ${getActiveClass('footer')}`}
        onClick={() => handleElementClick('footer')}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <h3 className="text-xl font-bold mb-4">
                {settings.siteName}
              </h3>
              <p className="mb-4 text-gray-300 max-w-md">
                {settings.tagline}
              </p>
              <p className="text-gray-400">
                {settings.footer.text}
              </p>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                {settings.header.links.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.url} 
                      className="text-gray-300 hover:text-white transition-colors"
                      onClick={(e) => isEditMode && e.preventDefault()}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Legal</h3>
              <ul className="space-y-2">
                {settings.footer.links.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.url} 
                      className="text-gray-300 hover:text-white transition-colors"
                      onClick={(e) => isEditMode && e.preventDefault()}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BusinessTemplate;
