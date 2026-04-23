
import { NavItem } from "./NavItem";
import { NestedNavItem } from "./NestedNavItem";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useRoleBasedRouting } from "@/hooks/useRoleBasedRouting";

export const DesktopMenu = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { redirectToDashboard } = useRoleBasedRouting();

  const handleDashboardClick = () => {
    if (user) {
      redirectToDashboard();
    } else {
      navigate("/auth");
    }
  };

  const solutionsData = [
    {
      title: "Office Solutions",
      emoji: "🏢",
      description: "Flexible workspaces for modern teams",
      items: [
        { label: "Private Offices", path: "/services/physical-office" },
        { label: "Virtual Offices", path: "/services/virtual-office" },
        { label: "Shared / Coworking Spaces", path: "/services/coworking" },
        { label: "Meeting Room Rentals", path: "/services/meeting-rooms" },
        { label: "Training Room Rentals", path: "/services/training-rooms" },
      ]
    },
    {
      title: "Technology",
      emoji: "💻",
      description: "Digital solutions to power business growth",
      items: [
        { label: "Bizavest – Business Management Software", path: "/solutions/business-management-software" },
        { label: "Custom Web Development", path: "/services/web-development" },
        { label: "Mobile App Development", path: "/services/mobile-app" },
        { label: "SaaS, CRM, and ERP Implementations", path: "/services/saas-crm-erp" },
      ]
    },
    {
      title: "Consulting",
      emoji: "📊",
      description: "People, knowledge, and growth strategies",
      items: [
        { label: "HR & Recruitment Services", path: "/services/hr" },
        { label: "Learning & Corporate Trainings (Recraft)", path: "/learn" },
        { label: "Business Clinics", path: "/consulting/business-clinic" },
        { label: "Business Certification & Compliance Advisory", path: "/consulting/certification" },
      ]
    }
  ];

  return (
    <div className="hidden md:flex items-center gap-6 lg:gap-8">
      <NestedNavItem 
        label="Solutions"
        sections={solutionsData}
      />
      
      <NavItem 
        label="Contact"
        path="/contact"
      />

      <div className="flex items-center gap-3">
        {user ? (
          <Button 
            onClick={handleDashboardClick}
            className="bg-primary hover:bg-primary/90"
          >
            Dashboard
          </Button>
        ) : (
          <>
            <Button 
              variant="outline" 
              onClick={() => navigate("/auth")}
              className="border-2"
            >
              Sign In
            </Button>
            <Button 
              onClick={() => navigate("/book")}
              className="bg-primary hover:bg-primary/90"
            >
              Book A Room
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
