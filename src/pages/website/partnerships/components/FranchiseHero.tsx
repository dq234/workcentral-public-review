
import React from "react";
import PartnershipHero from "./PartnershipHero";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const FranchiseHero: React.FC = () => {
  return (
    <PartnershipHero
      title="Franchise Opportunities"
      description="Partner with Workcentral and bring our innovative workspace solutions to your market. Own and operate your own Workcentral location with our proven business model and comprehensive support."
      ctaButton={
        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Button size="lg" asChild>
            <Link to="/contact?inquiry=franchise">Request Franchise Information</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="https://workboulevard.com/" target="_blank" rel="noopener noreferrer">
              Visit WorkBoulevard
            </a>
          </Button>
        </div>
      }
    />
  );
};

export default FranchiseHero;
