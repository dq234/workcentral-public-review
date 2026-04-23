
import React from "react";
import { Link } from "react-router-dom";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";

const Navbar = () => {
  const { user, signOut } = useAuth();

  return (
    <nav className="border-b bg-background">
      <div className="container flex items-center justify-between py-4">
        <Link to="/" className="flex items-center gap-2">
          <img 
            src="/assets/images/workcentral-logo.png" 
            alt="WorkCentral Logo"
            className="h-8 w-auto object-contain"
          />
          <span className="font-bold">{siteConfig.name}</span>
        </Link>

        {/* Main Navigation */}
        <div className="hidden md:flex md:gap-6">
          {siteConfig.navigation.main.map((item, index) => (
            <Link
              key={index}
              to={item.href}
              className="text-sm font-medium transition-colors hover:text-primary"
            >
              {item.title}
            </Link>
          ))}
        </div>

        {/* Auth Actions */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/app/customer-dashboard">Dashboard</Link>
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/auth">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/auth/register">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
