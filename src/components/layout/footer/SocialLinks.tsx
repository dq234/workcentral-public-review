
import React from "react";
import { Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

const SocialLinks = () => {
  return (
    <div className="flex gap-4">
      <a href="https://facebook.com/workcentralng" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
        <span className="sr-only">Facebook</span>
        <Facebook className="h-5 w-5" />
      </a>
      <a href="https://twitter.com/workcentralng" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
        <span className="sr-only">Twitter/X</span>
        <Twitter className="h-5 w-5" />
      </a>
      <a href="https://instagram.com/workcentralng" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
        <span className="sr-only">Instagram</span>
        <Instagram className="h-5 w-5" />
      </a>
      <a href="https://linkedin.com/company/workcentralng" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary">
        <span className="sr-only">LinkedIn</span>
        <Linkedin className="h-5 w-5" />
      </a>
    </div>
  );
};

export default SocialLinks;
