import React from 'react';
import { OptimizedImage } from '@/components/performance/OptimizedImage';

const ContactHero = () => {
  return (
    <section className="relative py-20 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <OptimizedImage
          src="/assets/images/6365d02b-19af-401e-9549-75add3b32708.png"
          alt="Modern WorkCentral training room with yellow accent wall showcasing professional workspace solutions"
          className="w-full h-full object-cover"
          priority={true}
          lazy={false}
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      
      {/* Content Overlay */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Get in Touch
          </h1>
          <p className="text-xl text-white/90">
            Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ContactHero;