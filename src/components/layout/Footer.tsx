
import React from "react";
import { Separator } from "@/components/ui/separator";
import { CompanyInfo } from "./footer/CompanyInfo";
import FooterLinks from "./footer/FooterLinks";
import FooterBottom from "./footer/FooterBottom";

const Footer = () => {
  return (
    <footer className="bg-slate-900 py-8 mt-auto border-t border-slate-800">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Company Info */}
          <CompanyInfo />

          {/* Footer Sections */}
          <FooterLinks />
        </div>

        <Separator className="my-6 bg-slate-700" />

        {/* Bottom Section */}
        <FooterBottom />
      </div>
    </footer>
  );
};

export default Footer;
