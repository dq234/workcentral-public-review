
import React from 'react';
import { Monitor, Wifi, Coffee, Car, Mic, Camera } from 'lucide-react';

const features = [
  {
    icon: Monitor,
    title: "Smart Displays",
    description: "75\" 4K displays with wireless screen sharing and video conferencing capabilities."
  },
  {
    icon: Wifi,
    title: "High-Speed WiFi",
    description: "Dedicated enterprise-grade internet with bandwidth guarantee for seamless connectivity."
  },
  {
    icon: Mic,
    title: "Audio Systems",
    description: "Professional sound systems with wireless microphones for clear communication."
  },
  {
    icon: Camera,
    title: "Video Conferencing",
    description: "HD cameras and integrated Zoom, Teams, and Meet compatibility for hybrid meetings."
  },
  {
    icon: Coffee,
    title: "Catering Services",
    description: "On-demand catering options from light refreshments to full meal services."
  },
  {
    icon: Car,
    title: "Convenient Parking",
    description: "Complimentary parking for all meeting attendees with easy access to facilities."
  }
];

const FeaturesGrid = () => {
  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Equipped for Success
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Every meeting room comes with professional-grade equipment and services 
            to ensure your events run smoothly from start to finish.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <div key={index} className="bg-green-50 p-8 rounded-xl hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                  <IconComponent className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;
