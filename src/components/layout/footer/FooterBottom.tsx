
import React from "react";
import { Link } from "react-router-dom";
import SocialLinks from "./SocialLinks";

const FooterBottom = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
      <div className="flex flex-col items-center lg:items-start space-y-1">
        <p className="text-sm text-gray-400">
          © {currentYear} Member Portal. All rights reserved.
        </p>
        <p className="text-xs text-gray-500">
          Powered by <span className="font-medium text-bizavest-blue">Bizavest</span>
        </p>
      </div>
      <SocialLinks />
      <div className="flex space-x-6 text-sm">
        <Link to="/privacy-policy" className="text-gray-400 hover:text-white transition-colors">
          Privacy Policy
        </Link>
        <Link to="/terms-of-service" className="text-gray-400 hover:text-white transition-colors">
          Terms of Service
        </Link>
      </div>
    </div>
  );
};

export default FooterBottom;
