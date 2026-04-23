import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

const AdminSidebarHeader: React.FC = () => {
  return (
    <div className="h-16 flex items-center px-4 border-b">
      <Link to="/app/admin" className="flex items-center gap-2 font-semibold text-lg">
        <Shield className="h-6 w-6 text-primary" />
        <span>Admin Portal</span>
      </Link>
    </div>
  );
};

export default AdminSidebarHeader;