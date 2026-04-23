
import React from "react";
import { cn } from "@/lib/utils";

const partnerLogos = [
  {
    name: "ALX",
    logo: "/lovable-uploads/a5ab200d-0640-4f74-b745-1134c9f02803.png",
    className: "w-28 h-14"
  },
  {
    name: "Tolaram Group",
    logo: "/lovable-uploads/f5d8d9ac-3b44-46a3-9e9b-a048d8958af0.png",
    className: "w-28 h-14"
  },
  {
    name: "Lush Hair",
    logo: "/lovable-uploads/d987f14c-7dac-4660-bd91-fb7f3d5e4cb5.png",
    className: "w-28 h-14"
  },
  {
    name: "Deltaque",
    logo: "/lovable-uploads/676762dd-fc3e-441e-8a8d-be03be3ff23b.png", 
    className: "w-28 h-14"
  },
  {
    name: "AppleCore",
    logo: "/lovable-uploads/437b28e9-9258-4ebe-a1c8-9c9c79a8bfa0.png",
    className: "w-28 h-14"
  },
  {
    name: "3i Info Tech",
    logo: "/lovable-uploads/3i-logo.png",
    className: "w-28 h-14"
  },
  {
    name: "First Bank Academy",
    logo: "/lovable-uploads/firstbank-logo.png",
    className: "w-28 h-14"
  },
  {
    name: "Access Bank",
    logo: "/lovable-uploads/accessbank-logo.png",
    className: "w-28 h-14"
  },
  {
    name: "Indomie",
    logo: "/lovable-uploads/indomie-logo.png",
    className: "w-28 h-14"
  }
];

const PartnersSection = () => {
  return (
    <section className="section-padding bg-brand-gray">
      <div className="container mx-auto">
        <h2 className="heading-2 text-center mb-4">Trusted By Leading Brands</h2>
        <p className="body-large text-center mb-12 max-w-2xl mx-auto">
          Join the growing network of businesses that trust Workcentral for their workspace needs.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 items-center justify-items-center">
          {partnerLogos.map((partner, index) => (
            <div 
              key={index}
              className="flex items-center justify-center p-4 group"
            >
              <div className={cn("bg-white/80 rounded-lg flex items-center justify-center p-4",
                            "transform transition-all duration-300 ease-in-out",
                            "hover:scale-110 hover:shadow-xl hover:bg-white",
                            "group-hover:rotate-1 group-hover:-translate-y-1",
                            "grayscale hover:grayscale-0")}>
                <img 
                  src={partner.logo} 
                  alt={partner.name} 
                  className={cn("object-contain", partner.className)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PartnersSection;
