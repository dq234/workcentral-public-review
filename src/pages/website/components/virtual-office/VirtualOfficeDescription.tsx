
import React from "react";

const VirtualOfficeDescription: React.FC = () => {
  return (
    <div className="mb-8 bg-blue-50 p-6 rounded-lg border border-blue-100">
      <h2 className="text-xl font-semibold text-blue-800 mb-2">About Our Virtual Office Plans</h2>
      <p className="text-gray-700">
        Our Virtual membership plans provide your business with a physical address and office-related services 
        without the overhead of a long-term lease and administrative staff. Our plans offer clients 
        top-notched features including but not limited to:
      </p>
      <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Prestigious mailing address</span>
        </li>
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Co-working space access</span>
        </li>
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Business incorporation assistance</span>
        </li>
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Phone answering services</span>
        </li>
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Meeting room access</span>
        </li>
        <li className="flex items-center gap-2">
          <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
          <span>Business tools and much more</span>
        </li>
      </ul>
    </div>
  );
};

export default VirtualOfficeDescription;
