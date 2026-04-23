
import React from 'react';
import { TemplateType, WebsiteSettings } from '../types';
import { Utensils, MapPin, Phone, Mail, Star, Clock, Instagram, ChevronRight } from 'lucide-react';

interface RestaurantTemplateProps {
  template: TemplateType;
  settings: WebsiteSettings;
  isEditMode: boolean;
  activeElement: string | null;
  setActiveElement: (elementId: string | null) => void;
}

const RestaurantTemplate: React.FC<RestaurantTemplateProps> = ({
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
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              {settings.header.logo ? (
                <img src={settings.header.logo} alt={settings.siteName} className="h-12" />
              ) : (
                <h1 className="text-2xl font-bold" style={{ color: settings.colors.primary }}>
                  {settings.siteName}
                </h1>
              )}
            </div>
            
            <nav className="hidden md:flex space-x-8">
              {settings.header.links.map((link, index) => (
                <a 
                  key={index} 
                  href={link.url}
                  className="font-medium hover:text-opacity-70 transition-colors"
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
              Reservations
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
          className={`relative py-20 md:py-32 px-4 md:px-6 ${getActiveClass('hero')}`}
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url(${settings.sections.hero.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
          onClick={() => handleElementClick('hero')}
        >
          <div className="max-w-7xl mx-auto text-center text-white">
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-4">
              {settings.sections.hero.heading}
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
              {settings.sections.hero.subheading}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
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
              <button 
                className={`
                  px-6 py-3 font-medium bg-white text-black
                  ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                `}
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                View Menu
              </button>
            </div>
          </div>
        </section>
      )}
      
      {/* About/Story Section */}
      {template.sections.includes('story') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('story')}`}
          onClick={() => handleElementClick('story')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-2xl md:text-4xl font-bold mb-6">Our Story</h2>
                <p className="text-gray-600 mb-6">
                  Founded in 2005, our restaurant brings the authentic flavors of traditional cuisine 
                  with a modern twist. Our chefs combine time-honored recipes with innovative techniques 
                  to create an unforgettable dining experience.
                </p>
                <p className="text-gray-600 mb-6">
                  We source only the freshest ingredients from local farms and suppliers, 
                  ensuring that every dish not only tastes incredible but also supports our community.
                </p>
                <button 
                  className={`
                    px-6 py-3 font-medium text-white
                    ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                  `}
                  style={{ backgroundColor: settings.colors.primary }}
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  Learn More
                </button>
              </div>
              <div className="rounded-lg overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80" 
                  alt="Restaurant interior" 
                  className="w-full h-auto" 
                />
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Menu Section */}
      {template.sections.includes('menu') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('menu')}`}
          onClick={() => handleElementClick('menu')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Our Menu</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Discover our carefully crafted dishes made with the finest ingredients.
              </p>
            </div>
            
            <div className="mb-12">
              <h3 className="text-xl font-bold mb-6 text-center" style={{ color: settings.colors.primary }}>Starters</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Bruschetta</h4>
                    <span className="font-medium">$9</span>
                  </div>
                  <p className="text-gray-600">Grilled bread rubbed with garlic and topped with olive oil, salt, and fresh tomato.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Calamari Fritti</h4>
                    <span className="font-medium">$12</span>
                  </div>
                  <p className="text-gray-600">Crispy fried calamari served with a zesty marinara sauce.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Caprese Salad</h4>
                    <span className="font-medium">$10</span>
                  </div>
                  <p className="text-gray-600">Fresh mozzarella, tomatoes, and basil drizzled with balsamic glaze.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Garlic Knots</h4>
                    <span className="font-medium">$8</span>
                  </div>
                  <p className="text-gray-600">Freshly baked knots brushed with garlic butter and herbs.</p>
                </div>
              </div>
            </div>
            
            <div className="mb-12">
              <h3 className="text-xl font-bold mb-6 text-center" style={{ color: settings.colors.primary }}>Main Courses</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Spaghetti Carbonara</h4>
                    <span className="font-medium">$18</span>
                  </div>
                  <p className="text-gray-600">Handmade pasta with a rich sauce of eggs, cheese, pancetta, and black pepper.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Grilled Salmon</h4>
                    <span className="font-medium">$24</span>
                  </div>
                  <p className="text-gray-600">Fresh salmon fillet grilled to perfection, served with seasonal vegetables.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Chicken Parmesan</h4>
                    <span className="font-medium">$20</span>
                  </div>
                  <p className="text-gray-600">Crispy breaded chicken topped with marinara sauce and melted mozzarella.</p>
                </div>
                
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <div className="flex justify-between mb-2">
                    <h4 className="text-lg font-medium">Mushroom Risotto</h4>
                    <span className="font-medium">$16</span>
                  </div>
                  <p className="text-gray-600">Creamy arborio rice with a blend of forest mushrooms and parmesan.</p>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <button 
                className={`
                  px-6 py-3 font-medium
                  ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                `}
                style={{ 
                  backgroundColor: settings.colors.primary,
                  color: 'white'
                }}
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                View Full Menu
              </button>
            </div>
          </div>
        </section>
      )}
      
      {/* Gallery Section */}
      {template.sections.includes('gallery') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('gallery')}`}
          onClick={() => handleElementClick('gallery')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Food Gallery</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                A visual feast of our most delicious creations.
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="aspect-square overflow-hidden rounded-lg">
                <img 
                  src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80" 
                  alt="Food" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
            
            <div className="text-center mt-8">
              <a 
                href="#" 
                className="inline-flex items-center font-medium"
                style={{ color: settings.colors.primary }}
                onClick={(e) => isEditMode && e.preventDefault()}
              >
                Follow us on Instagram <Instagram className="ml-2 h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      )}
      
      {/* Chef Section */}
      {template.sections.includes('chef') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 bg-gray-50 ${getActiveClass('chef')}`}
          onClick={() => handleElementClick('chef')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="rounded-lg overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=800&q=80" 
                  alt="Head Chef" 
                  className="w-full h-auto" 
                />
              </div>
              <div>
                <h2 className="text-2xl md:text-4xl font-bold mb-6">Meet Our Chef</h2>
                <p className="text-gray-600 mb-6">
                  With over 20 years of culinary experience in top restaurants around the world, 
                  Chef Maria Rodriguez brings her passion and expertise to every dish. 
                </p>
                <p className="text-gray-600 mb-6">
                  "My philosophy is simple: source the best ingredients, respect traditional techniques, 
                  and add a touch of creativity to create memorable dining experiences."
                </p>
                <p className="italic font-medium">— Chef Maria Rodriguez</p>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {/* Reservations Section */}
      {template.sections.includes('reservations') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('reservations')}`}
          onClick={() => handleElementClick('reservations')}
          style={{ backgroundColor: settings.colors.primary }}
        >
          <div className="max-w-3xl mx-auto text-center text-white">
            <h2 className="text-2xl md:text-4xl font-bold mb-6">Make a Reservation</h2>
            <p className="text-xl mb-8 opacity-90">
              Reserve your table online and enjoy a seamless dining experience.
            </p>
            <form className="bg-white p-6 rounded-lg shadow-lg text-left text-black">
              <div className="grid md:grid-cols-2 gap-4 mb-4">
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
              
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="phone">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    className="w-full px-4 py-2 border rounded-md"
                    placeholder="Your phone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="guests">
                    Number of Guests
                  </label>
                  <select
                    id="guests"
                    className="w-full px-4 py-2 border rounded-md"
                  >
                    <option value="1">1 person</option>
                    <option value="2">2 people</option>
                    <option value="3">3 people</option>
                    <option value="4">4 people</option>
                    <option value="5">5 people</option>
                    <option value="6">6 people</option>
                    <option value="7+">7+ people</option>
                  </select>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="date">
                    Date
                  </label>
                  <input
                    type="date"
                    id="date"
                    className="w-full px-4 py-2 border rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="time">
                    Time
                  </label>
                  <select
                    id="time"
                    className="w-full px-4 py-2 border rounded-md"
                  >
                    <option value="17:00">5:00 PM</option>
                    <option value="17:30">5:30 PM</option>
                    <option value="18:00">6:00 PM</option>
                    <option value="18:30">6:30 PM</option>
                    <option value="19:00">7:00 PM</option>
                    <option value="19:30">7:30 PM</option>
                    <option value="20:00">8:00 PM</option>
                    <option value="20:30">8:30 PM</option>
                    <option value="21:00">9:00 PM</option>
                  </select>
                </div>
              </div>
              
              <div>
                <button 
                  className={`
                    w-full px-6 py-3 font-medium text-white
                    ${settings.buttonStyle === 'rounded' ? 'rounded-md' : settings.buttonStyle === 'pill' ? 'rounded-full' : ''}
                  `}
                  style={{ backgroundColor: settings.colors.primary }}
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  Book Table
                </button>
              </div>
            </form>
          </div>
        </section>
      )}
      
      {/* Location Section */}
      {template.sections.includes('location') && (
        <section 
          className={`py-16 md:py-24 px-4 md:px-6 ${getActiveClass('location')}`}
          onClick={() => handleElementClick('location')}
        >
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Visit Us</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Find us in the heart of the city. We're open 7 days a week for lunch and dinner.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-gray-200 h-80 rounded-lg">
                {/* Map placeholder */}
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-gray-400">Map</span>
                </div>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <MapPin className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                  <div>
                    <h3 className="font-medium">Address</h3>
                    <p className="text-gray-600">123 Main Street, New York, NY 10001</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Phone className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                  <div>
                    <h3 className="font-medium">Phone</h3>
                    <p className="text-gray-600">+1 (555) 123-4567</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Mail className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                  <div>
                    <h3 className="font-medium">Email</h3>
                    <p className="text-gray-600">info@yourrestaurant.com</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <Clock className="h-6 w-6 text-gray-400 mr-3 mt-1" />
                  <div>
                    <h3 className="font-medium">Hours</h3>
                    <p className="text-gray-600">Monday - Friday: 11:00 AM - 10:00 PM</p>
                    <p className="text-gray-600">Saturday - Sunday: 10:00 AM - 11:00 PM</p>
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
                  Get Directions
                </button>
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
                {settings.tagline || "Delicious food in an elegant atmosphere. Experience the finest dining in town."}
              </p>
              <div className="flex space-x-4">
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                  </svg>
                </a>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a 
                  href="#" 
                  className="text-gray-400 hover:text-white transition-colors"
                  onClick={(e) => isEditMode && e.preventDefault()}
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm3 8h-1.35c-.538 0-.65.221-.65.778v1.222h2l-.209 2h-1.791v7h-3v-7h-2v-2h2v-2.308c0-1.769.931-2.692 3.029-2.692h1.971v3z" />
                  </svg>
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-bold mb-4">Links</h3>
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
              <h3 className="text-lg font-bold mb-4">Contact</h3>
              <address className="not-italic text-gray-300 space-y-3">
                <p>123 Main Street</p>
                <p>New York, NY 10001</p>
                <p>+1 (555) 123-4567</p>
                <p>info@yourrestaurant.com</p>
              </address>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-6 text-center text-sm text-gray-400">
            {settings.footer.text}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default RestaurantTemplate;
