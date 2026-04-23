// Footer company information component
import React from 'react';
import { CONTACT_INFO, COMPANY_INFO } from '@/config/contact';

export const CompanyInfo: React.FC = () => {
  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-lg font-semibold text-white mb-1">{COMPANY_INFO.name}</h3>
        <p className="text-gray-300 text-sm">
          {COMPANY_INFO.description}
        </p>
      </div>
      
      <div className="space-y-1 text-sm text-gray-300">
        <div>
          <a href={`tel:${CONTACT_INFO.phone.primary}`} className="hover:text-white transition-colors">
            {CONTACT_INFO.phone.display}
          </a>
        </div>
        <div>
          <span className="text-xs font-medium text-gray-400">WhatsApp:</span><br />
          <span className="text-xs">{CONTACT_INFO.whatsapp.display}</span>
        </div>
        <div>
          <a href={`mailto:${CONTACT_INFO.email.general}`} className="hover:text-white transition-colors">
            {CONTACT_INFO.email.general}
          </a>
        </div>
        <div className="text-xs">
          {CONTACT_INFO.address.full}
        </div>
      </div>

      <div className="pt-2 text-xs text-gray-400">
        <p>{CONTACT_INFO.businessHours.weekdays}</p>
      </div>
    </div>
  );
};
