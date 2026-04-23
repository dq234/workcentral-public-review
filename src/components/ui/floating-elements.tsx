import React from 'react';
import { Building2, Mail, Phone, MapPin, Shield, Clock } from 'lucide-react';

export const FloatingElements: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Floating Icons */}
      <div className="absolute top-20 left-10 animate-float" style={{ animationDelay: '0s' }}>
        <div className="w-12 h-12 bg-primary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Building2 className="h-6 w-6 text-primary" />
        </div>
      </div>
      
      <div className="absolute top-32 right-16 animate-float" style={{ animationDelay: '1s' }}>
        <div className="w-10 h-10 bg-secondary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Mail className="h-5 w-5 text-secondary" />
        </div>
      </div>
      
      <div className="absolute bottom-32 left-20 animate-float" style={{ animationDelay: '2s' }}>
        <div className="w-14 h-14 bg-primary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Phone className="h-7 w-7 text-primary" />
        </div>
      </div>
      
      <div className="absolute bottom-20 right-10 animate-float" style={{ animationDelay: '0.5s' }}>
        <div className="w-11 h-11 bg-secondary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <MapPin className="h-5 w-5 text-secondary" />
        </div>
      </div>
      
      <div className="absolute top-1/2 left-8 animate-float" style={{ animationDelay: '1.5s' }}>
        <div className="w-9 h-9 bg-primary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Shield className="h-4 w-4 text-primary" />
        </div>
      </div>
      
      <div className="absolute top-3/4 right-24 animate-float" style={{ animationDelay: '2.5s' }}>
        <div className="w-13 h-13 bg-secondary/10 backdrop-blur-md rounded-full flex items-center justify-center">
          <Clock className="h-6 w-6 text-secondary" />
        </div>
      </div>

      {/* Background Shapes */}
      <div className="absolute top-10 right-1/4 w-32 h-32 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-xl animate-pulse-soft" />
      <div className="absolute bottom-20 left-1/3 w-24 h-24 bg-gradient-to-tr from-secondary/20 to-primary/20 rounded-full blur-2xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-10 w-20 h-20 bg-gradient-to-bl from-primary/15 to-secondary/15 rounded-full blur-xl animate-pulse-soft" style={{ animationDelay: '2s' }} />
    </div>
  );
};