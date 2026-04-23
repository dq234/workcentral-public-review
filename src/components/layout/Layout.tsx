import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '@/components/website/Header';
import Footer from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/website/MobileBottomNav';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        <Outlet />
      </main>
      <div className="hidden md:block">
        <Footer />
      </div>
      <MobileBottomNav />
      {/* WhatsApp/Chat handled by PublicEngagementLauncher in RootLayoutWrapper */}
    </div>
  );
};

export default Layout;
