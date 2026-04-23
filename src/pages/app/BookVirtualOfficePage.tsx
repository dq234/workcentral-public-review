
import React from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from "react-helmet-async";

const BookVirtualOfficePage = () => {
  const { id } = useParams();

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Book Virtual Office | WorkCentral</title>
        <meta name="description" content="Subscribe to virtual office services at WorkCentral." />
      </Helmet>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Book Virtual Office</h1>
        <p className="text-gray-600">Plan ID: {id}</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600">Virtual office subscriptions are managed via the subscriptions portal.</p>
      </div>
    </div>
  );
};

export default BookVirtualOfficePage;
