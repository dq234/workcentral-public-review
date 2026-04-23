
import React from 'react';
import { TemplateType, WebsiteSettings } from '../types';
import { CheckCircle, ArrowRight, Star, Twitter, Facebook, Instagram } from 'lucide-react';

interface LandingPageTemplateProps {
  template: TemplateType;
  settings: WebsiteSettings;
  isEditMode: boolean;
  activeElement: string | null;
  setActiveElement: (elementId: string | null) => void;
}

const LandingPageTemplate: React.FC<LandingPageTemplateProps> = ({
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
      {/* Minimal Header for Landing Page */}
      <header
        className={`py-4 px-4 md:px-6 ${getActiveClass('header')}`}
        onClick={() => handleElementClick('header')}
      >
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            {settings.header.logo ? (
              <img src={settings.header.logo} alt={settings.siteName} className="h-8" />
            ) : (
              <h1 className="text-xl font-bold" style={{ color: settings.colors.primary }}>{settings.siteName}</h1>
            )}
          </div>
          
          <button 
            className={`
              px-4 py-2 font-medium text-white
              ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
            `}
            style={{ backgroundColor: settings.colors.primary }}
            onClick={(e) => isEditMode && e.preventDefault()}
          >
            Get Started
          </button>
        </div>
      </header>
      
      {/* Hero Section */}
      {template.sections.includes('hero') && settings.sections.hero && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('hero')}`}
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
                {settings.sections.hero.buttonText}
              </button>
            </div>
            <div className="rounded-lg overflow-hidden shadow-xl">
              <img 
                src={settings.sections.hero.backgroundImage} 
                alt="Hero" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </section>
      )}
      
      {/* Social Proof Section */}
      {template.sections.includes('socialProof') && (
        <section 
          className={`py-10 px-4 md:px-6 bg-gray-50 ${getActiveClass('socialProof')}`}
          onClick={() => handleElementClick('socialProof')}
        >
          <div className="max-w-7xl mx-auto">
            <p className="text-center text-gray-600 font-medium mb-8">
              Trusted by leading companies worldwide
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
              <div className="h-8 w-24 bg-gray-300 rounded opacity-50"></div>
              <div className="h-8 w-32 bg-gray-300 rounded opacity-50"></div>
              <div className="h-8 w-28 bg-gray-300 rounded opacity-50"></div>
              <div className="h-8 w-20 bg-gray-300 rounded opacity-50"></div>
              <div className="h-8 w-24 bg-gray-300 rounded opacity-50"></div>
            </div>
          </div>
        </section>
      )}
      
      {/* Features Section */}
      {template.sections.includes('features') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('features')}`}
          onClick={() => handleElementClick('features')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">
                Key Features
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Everything you need to succeed
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <CheckCircle className="h-6 w-6" style={{ color: settings.colors.primary }} />
                </div>
                <h3 className="text-xl font-bold mb-2">Easy Integration</h3>
                <p className="text-gray-600">
                  Connect with your favorite tools and apps for seamless workflow.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <CheckCircle className="h-6 w-6" style={{ color: settings.colors.primary }} />
                </div>
                <h3 className="text-xl font-bold mb-2">Advanced Analytics</h3>
                <p className="text-gray-600">
                  Gain valuable insights with our comprehensive reporting tools.
                </p>
              </div>
              
              <div className="p-6 border rounded-lg">
                <div className="w-12 h-12 flex items-center justify-center rounded-full mb-4" style={{ backgroundColor: settings.colors.primary + '20' }}>
                  <CheckCircle className="h-6 w-6" style={{ color: settings.colors.primary }} />
                </div>
                <h3 className="text-xl font-bold mb-2">24/7 Support</h3>
                <p className="text-gray-600">
                  Our dedicated team is here to help you every step of the way.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Testimonials Section */}
      {template.sections.includes('testimonials') && settings.sections.testimonials && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('testimonials')}`}
          onClick={() => handleElementClick('testimonials')}
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-4xl font-bold mb-12 text-center">
              {settings.sections.testimonials.heading}
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8">
              {settings.sections.testimonials.testimonials.map((testimonial) => (
                <div 
                  key={testimonial.id} 
                  className="bg-white p-6 rounded-lg shadow-sm border"
                >
                  <div className="flex items-center mb-4">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="h-5 w-5 fill-current text-yellow-400" />
                    ))}
                  </div>
                  <p className="mb-6 text-gray-700">"{testimonial.content}"</p>
                  <div className="flex items-center">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                      {testimonial.avatar ? (
                        <img src={testimonial.avatar} alt={testimonial.name} className="w-10 h-10 rounded-full" />
                      ) : (
                        <span className="text-gray-500 font-medium">{testimonial.name.charAt(0)}</span>
                      )}
                    </div>
                    <span className="font-medium">{testimonial.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* CTA Section */}
      {template.sections.includes('cta') && settings.sections.cta && (
        <section 
          className={`py-16 px-4 md:px-6 ${getActiveClass('cta')}`}
          onClick={() => handleElementClick('cta')}
          style={{ backgroundColor: settings.colors.primary, color: '#fff' }}
        >
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-2xl md:text-4xl font-bold mb-4">
              {settings.sections.cta.heading}
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
              {settings.sections.cta.subheading}
            </p>
            <button 
              className={`
                px-6 py-3 font-medium bg-white
                ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
              `}
              style={{ color: settings.colors.primary }}
              onClick={(e) => isEditMode && e.preventDefault()}
            >
              {settings.sections.cta.buttonText} <ArrowRight className="h-4 w-4 inline ml-1" />
            </button>
          </div>
        </section>
      )}
      
      {/* Form Section */}
      {template.sections.includes('form') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('form')}`}
          onClick={() => handleElementClick('form')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-4xl font-bold mb-4">
                  Get in Touch
                </h2>
                <p className="text-gray-600 mb-6">
                  Have questions? Fill out the form and we'll get back to you as soon as possible.
                </p>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: settings.colors.primary + '20' }}>
                    <CheckCircle className="h-5 w-5" style={{ color: settings.colors.primary }} />
                  </div>
                  <p>24/7 customer support</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: settings.colors.primary + '20' }}>
                    <CheckCircle className="h-5 w-5" style={{ color: settings.colors.primary }} />
                  </div>
                  <p>Free consultation</p>
                </div>
              </div>
              
              <div className="bg-white p-6 md:p-8 rounded-lg shadow-sm border">
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 border rounded-md"
                      placeholder="Your name" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input 
                      type="email" 
                      className="w-full px-4 py-2 border rounded-md"
                      placeholder="your@email.com" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Message</label>
                    <textarea 
                      className="w-full px-4 py-2 border rounded-md"
                      rows={4}
                      placeholder="How can we help you?" 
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
      
      {/* FAQ Section */}
      {template.sections.includes('faq') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('faq')}`}
          onClick={() => handleElementClick('faq')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Everything you need to know about our product
              </p>
            </div>
            
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-xl font-medium mb-2">How do I get started?</h3>
                <p className="text-gray-600">
                  Getting started is easy! Simply sign up for an account and follow the onboarding process.
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-xl font-medium mb-2">What payment methods do you accept?</h3>
                <p className="text-gray-600">
                  We accept all major credit cards, PayPal, and bank transfers for business accounts.
                </p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-sm border">
                <h3 className="text-xl font-medium mb-2">Can I cancel my subscription anytime?</h3>
                <p className="text-gray-600">
                  Yes, you can cancel your subscription at any time with no penalty or hidden fees.
                </p>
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
          <div className="flex flex-col md:flex-row justify-between items-center mb-8">
            <div className="mb-4 md:mb-0">
              <h3 className="text-xl font-bold">{settings.siteName}</h3>
              <p className="text-gray-400">{settings.tagline}</p>
            </div>
            
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="p-2 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors"
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 mt-8 text-center text-sm text-gray-400">
            {settings.footer.text}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPageTemplate;
