
import React from 'react';
import { TemplateType, WebsiteSettings } from '../types';
import { ShoppingCart, Heart, Search, ChevronRight } from 'lucide-react';

interface EcommerceTemplateProps {
  template: TemplateType;
  settings: WebsiteSettings;
  isEditMode: boolean;
  activeElement: string | null;
  setActiveElement: (elementId: string | null) => void;
}

const EcommerceTemplate: React.FC<EcommerceTemplateProps> = ({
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
        className={`py-4 px-4 md:px-6 border-b ${getActiveClass('header')}`}
        onClick={() => handleElementClick('header')}
      >
        <div className="max-w-7xl mx-auto">
          <div className={`flex ${settings.header.style === 'centered' ? 'flex-col items-center' : 'flex-row justify-between items-center'}`}>
            <div className="flex items-center">
              {settings.header.logo ? (
                <img src={settings.header.logo} alt={settings.siteName} className="h-8" />
              ) : (
                <h1 className="text-xl font-bold" style={{ color: settings.colors.primary }}>{settings.siteName}</h1>
              )}
            </div>
            
            {settings.header.style !== 'minimal' && (
              <nav className="hidden md:flex items-center space-x-6 text-sm mt-4 md:mt-0">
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
            )}
            
            <div className="flex items-center space-x-4">
              <button className="p-2 rounded-full hover:bg-gray-100">
                <Search className="h-5 w-5" />
              </button>
              <button className="p-2 rounded-full hover:bg-gray-100">
                <Heart className="h-5 w-5" />
              </button>
              <button className="p-2 rounded-full hover:bg-gray-100">
                <ShoppingCart className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {settings.header.style === 'minimal' && (
            <nav className="flex items-center justify-center space-x-6 text-sm mt-4">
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
          )}
        </div>
      </header>
      
      {/* Hero Section */}
      {template.sections.includes('hero') && settings.sections.hero && (
        <section 
          className={`relative py-16 md:py-24 px-4 md:px-6 ${getActiveClass('hero')}`}
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${settings.sections.hero.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
          onClick={() => handleElementClick('hero')}
        >
          <div className="max-w-7xl mx-auto text-center">
            <h1 className="text-3xl md:text-5xl font-bold mb-4 text-white">
              {settings.sections.hero.heading}
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-white">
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
        </section>
      )}
      
      {/* Featured Products Section */}
      {template.sections.includes('featuredProducts') && settings.sections.featuredProducts && (
        <section 
          className={`py-16 px-4 md:px-6 ${getActiveClass('featuredProducts')}`}
          onClick={() => handleElementClick('featuredProducts')}
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
              {settings.sections.featuredProducts.heading}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {settings.sections.featuredProducts.products.map((product) => (
                <div key={product.id} className="group">
                  <div className="aspect-w-1 aspect-h-1 mb-4 bg-gray-100 overflow-hidden rounded-lg">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-64 object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-lg font-medium">{product.name}</h3>
                  <p className="text-gray-600 mb-2">{product.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold" style={{ color: settings.colors.primary }}>
                      ${product.price.toFixed(2)}
                    </span>
                    <button 
                      className={`p-2 ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}`}
                      style={{ backgroundColor: settings.colors.primary }}
                      onClick={(e) => isEditMode && e.preventDefault()}
                    >
                      <ShoppingCart className="h-5 w-5 text-white" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* Testimonials Section */}
      {template.sections.includes('testimonials') && settings.sections.testimonials && (
        <section 
          className={`py-16 px-4 md:px-6 bg-gray-50 ${getActiveClass('testimonials')}`}
          onClick={() => handleElementClick('testimonials')}
        >
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
              {settings.sections.testimonials.heading}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {settings.sections.testimonials.testimonials.map((testimonial) => (
                <div 
                  key={testimonial.id} 
                  className="bg-white p-6 rounded-lg shadow-sm border"
                >
                  <p className="mb-4 italic">"{testimonial.content}"</p>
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
      
      {/* Newsletter Section */}
      {template.sections.includes('newsletter') && (
        <section 
          className={`py-16 px-4 md:px-6 ${getActiveClass('newsletter')}`}
          onClick={() => handleElementClick('newsletter')}
          style={{ backgroundColor: settings.colors.primary, color: '#fff' }}
        >
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Subscribe to our newsletter
            </h2>
            <p className="text-lg mb-6 max-w-2xl mx-auto">
              Get the latest updates, news and product offers sent straight to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="px-4 py-2 flex-grow text-black rounded-md"
              />
              <button 
                className={`px-6 py-2 font-medium bg-white text-black ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}`}
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                Subscribe
              </button>
            </div>
          </div>
        </section>
      )}
      
      {/* Footer */}
      <footer 
        className={`py-8 px-4 md:px-6 bg-gray-900 text-white mt-auto ${getActiveClass('footer')}`}
        onClick={() => handleElementClick('footer')}
      >
        <div className="max-w-7xl mx-auto">
          <div className={`grid grid-cols-1 md:grid-cols-${settings.footer.columns} gap-8`}>
            <div>
              <h3 className="text-lg font-bold mb-4">{settings.siteName}</h3>
              <p className="mb-4">{settings.tagline}</p>
            </div>
            
            {/* Footer links */}
            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                {settings.header.links.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.url} 
                      className="hover:text-gray-300 transition-colors"
                      onClick={(e) => isEditMode && e.preventDefault()}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* Legal links */}
            <div>
              <h3 className="text-lg font-bold mb-4">Legal</h3>
              <ul className="space-y-2">
                {settings.footer.links.map((link, index) => (
                  <li key={index}>
                    <a 
                      href={link.url} 
                      className="hover:text-gray-300 transition-colors"
                      onClick={(e) => isEditMode && e.preventDefault()}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm text-gray-400">
            {settings.footer.text}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default EcommerceTemplate;
