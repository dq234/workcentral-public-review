import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Search, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

// Simplified navigation structure
const menuItems = [
  {
    label: "Office Solutions",
    path: "/services",
    subItems: [
      { label: "Private Offices", path: "/services/physical-office" },
      { label: "Virtual Offices", path: "/services/virtual-office" },
      { label: "Coworking", path: "/services/coworking" },
      { label: "Meeting Rooms", path: "/services/meeting-rooms" },
      { label: "Training Rooms", path: "/services/training-rooms" },
    ]
  },
  {
    label: "Technology",
    path: "/services",
    subItems: [
      { label: "Bizavest Platform", path: "/solutions/business-management-software" },
      { label: "Web Development", path: "/services/web-development" },
      { label: "Mobile Apps", path: "/services/mobile-app" },
      { label: "SaaS & CRM", path: "/services/saas-crm-erp" },
    ]
  },
  {
    label: "Consulting",
    path: "/consulting",
    subItems: [
      { label: "HR & Recruitment", path: "/services/hr" },
      { label: "Learning & Training", path: "/learn" },
      { label: "Business Clinic", path: "/consulting/business-clinic" },
      { label: "Certifications", path: "/consulting/certification" },
    ]
  },
  {
    label: "Locations",
    path: "/locations",
  },
  {
    label: "Pricing",
    path: "/pricing",
  },
];

export const MobileMenu = ({ isOpen, onClose }: MobileMenuProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  const toggleExpand = (label: string) => {
    setExpandedItem(expandedItem === label ? null : label);
  };

  return (
    <div 
      className="md:hidden fixed inset-0 z-[9999] flex flex-col"
      style={{ 
        backgroundColor: '#ffffff',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        minHeight: '100vh',
        position: 'fixed',
        overflow: 'hidden'
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
    >
      {/* Header with logo and close */}
      <div 
        className="flex items-center justify-between h-16 px-4 border-b"
        style={{ 
          backgroundColor: '#ffffff',
          borderColor: '#e5e5e5'
        }}
      >
        <img 
          src="/workcentral-icon.svg" 
          alt="WorkCentral" 
          className="h-8 w-auto"
          onClick={() => handleNavigate("/")}
        />
        <div className="flex items-center gap-3">
          <Button 
            size="sm"
            className="bg-primary hover:bg-primary/90 text-sm px-4"
            onClick={() => handleNavigate("/book")}
          >
            Book Now
          </Button>
          <button
            onClick={onClose}
            className="h-10 w-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: '#f5f5f5' }}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" style={{ color: '#1a1a1a' }} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 py-4" style={{ backgroundColor: '#ffffff' }}>
        <div className="relative">
          <Search 
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" 
            style={{ color: '#666666' }}
          />
          <Input
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 border"
            style={{ 
              backgroundColor: '#f5f5f5',
              borderColor: '#e5e5e5',
              color: '#1a1a1a'
            }}
          />
        </div>
      </div>

      {/* Navigation Items */}
      <nav 
        className="flex-1 overflow-y-auto px-4" 
        style={{ backgroundColor: '#ffffff' }}
      >
        <div className="space-y-1">
          {menuItems.map((item) => (
            <div key={item.label}>
              {item.subItems ? (
                <>
                  <button
                    onClick={() => toggleExpand(item.label)}
                    className="w-full flex items-center justify-between py-4 text-left text-base font-medium transition-colors"
                    style={{ 
                      color: expandedItem === item.label ? '#D4A843' : '#1a1a1a',
                      backgroundColor: 'transparent'
                    }}
                  >
                    {item.label}
                    <ChevronRight 
                      className={cn(
                        "h-5 w-5 transition-transform",
                        expandedItem === item.label && "rotate-90"
                      )}
                      style={{ color: '#666666' }}
                    />
                  </button>
                  
                  {/* Sub-items */}
                  {expandedItem === item.label && (
                    <div 
                      className="pl-4 pb-2 space-y-1"
                      style={{ backgroundColor: '#ffffff' }}
                    >
                      {item.subItems.map((subItem) => (
                        <button
                          key={subItem.path}
                          onClick={() => handleNavigate(subItem.path)}
                          className="w-full text-left py-2.5 text-sm transition-colors"
                          style={{ color: '#666666' }}
                        >
                          {subItem.label}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => handleNavigate(item.path)}
                  className="w-full flex items-center justify-between py-4 text-left text-base font-medium transition-colors"
                  style={{ color: '#1a1a1a' }}
                >
                  {item.label}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="my-4" style={{ borderTop: '1px solid #e5e5e5' }} />

        {/* Auth Section */}
        <div className="space-y-3 pb-8" style={{ backgroundColor: '#ffffff' }}>
          {user ? (
            <Button
              className="w-full bg-primary hover:bg-primary/90 h-12 text-base font-medium"
              onClick={() => handleNavigate("/app/customer-dashboard")}
            >
              Go to Dashboard
            </Button>
          ) : (
            <>
              <button
                onClick={() => handleNavigate("/auth")}
                className="w-full text-center py-3 text-base font-medium transition-colors"
                style={{ color: '#1a1a1a' }}
              >
                Sign In
              </button>
              <Button
                className="w-full bg-primary hover:bg-primary/90 h-12 text-base font-medium"
                onClick={() => handleNavigate("/book")}
              >
                Book A Room
              </Button>
            </>
          )}
        </div>
      </nav>
    </div>
  );
};
