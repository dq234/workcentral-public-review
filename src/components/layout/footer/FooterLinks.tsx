
import React from "react";
import { Link } from "react-router-dom";

type FooterLinkItem = {
  label: string;
  href: string;
  external?: boolean;
};

type FooterSectionProps = {
  title: string;
  links: FooterLinkItem[];
};

export const FooterSection: React.FC<FooterSectionProps> = ({ title, links }) => {
  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-gray-300 hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ) : (
              <Link
                to={link.href}
                className="text-sm text-gray-300 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export const footerSections = [
  {
    title: "Workspace",
    links: [
      { label: "Private Offices", href: "/services/physical-office" },
      { label: "Meeting & Training Rooms", href: "/services/meeting-training-rooms" },
      { label: "Virtual Office", href: "/services/virtual-office" },
      { label: "Coworking", href: "/services/coworking" },
      { label: "Book a Space", href: "/spaces" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Recruitment", href: "/services/recruitment" },
      { label: "Training & Consulting", href: "/services/training" },
      { label: "HR Services", href: "/services/hr" },
      { label: "Business Management Software", href: "/solutions/business-management-software" },
      { label: "Business Setup (Paused)", href: "/business-setup-paused" },
    ],
  },
  {
    title: "Partnerships",
    links: [
      { label: "Franchise Opportunities", href: "https://workboulevard.com/", external: true },
      { label: "Property Partnership Program", href: "/partnerships/property-partners" },
      { label: "Real Estate Agent Program", href: "/partnerships/real-estate-agents" },
      { label: "Referral Program", href: "/partnerships/referrals" },
      { label: "Community Partners", href: "/partnerships/communities" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Submit Ticket", href: "/submit-ticket" },
      { label: "Contact Us", href: "/contact" },
      { label: "About Us", href: "/about" },
      { label: "Case Studies", href: "/clients" },
      { label: "Careers", href: "/careers" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms of Service", href: "/terms-of-service" },
    ],
  },
];

const FooterLinks: React.FC = () => {
  return (
    <>
      {footerSections.map((section) => (
        <FooterSection key={section.title} title={section.title} links={section.links} />
      ))}
    </>
  );
};

export default FooterLinks;
