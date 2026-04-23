
import { useState, ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Header } from "./Header";
import Footer from "./Footer";
import RoleBasedPortalRouter from '@/components/routing/RoleBasedPortalRouter';


interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  
  // Hide header and footer on dashboard/protected routes
  const isDashboardRoute = location.pathname.includes('/dashboard') || 
                           location.pathname.startsWith('/app') ||
                           location.pathname.startsWith('/app/admin') ||
                           location.pathname.startsWith('/super-admin') ||
                           location.pathname.startsWith('/internal');

  return (
    <RoleBasedPortalRouter>
      <div className="min-h-screen flex flex-col bg-background font-sans">
        {!isDashboardRoute && (
          <Header 
            isMobileMenuOpen={isMobileMenuOpen} 
            setIsMobileMenuOpen={setIsMobileMenuOpen} 
          />
        )}
        <main className="flex-grow">
          {children}
        </main>
        {!isDashboardRoute && <Footer />}
      </div>
      
    </RoleBasedPortalRouter>
  );
};

export default RootLayout;
