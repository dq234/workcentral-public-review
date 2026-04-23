
import React from "react";
import { Route } from "react-router-dom";
import VirtualOfficeService from "@/pages/app/services/virtual-office/VirtualOfficeService";
import PhysicalOfficeService from "@/pages/app/services/physical-office/PhysicalOfficeService";
import BusinessSetupService from "@/pages/app/services/business-setup/BusinessSetupService";
import RecruitmentService from "@/pages/app/services/recruitment/RecruitmentService";
import TrainingService from "@/pages/app/services/training/TrainingService";
import PrivateOfficeLeasesPage from "@/pages/app/PrivateOfficeLeasesPage";

/**
 * Routes for the services section
 */
export const ServiceRoutes = [
  // Service Routes
  <Route key="recruitment" path="recruitment" element={<RecruitmentService />} />,
  
  // Services with full implementations
  <Route key="virtual-office" path="virtual-office" element={<VirtualOfficeService />} />,
  <Route key="services-virtual-office" path="services/virtual-office" element={<VirtualOfficeService />} />,
  <Route key="services-physical-office" path="services/physical-office" element={<PhysicalOfficeService />} />,
  <Route key="services-business-setup" path="services/business-setup" element={<BusinessSetupService />} />,
  <Route key="services-recruitment" path="services/recruitment" element={<RecruitmentService />} />,
  <Route key="services-training" path="services/training" element={<TrainingService />} />,
  
  // Private Office Leases Portal
  <Route key="private-offices" path="private-offices" element={<PrivateOfficeLeasesPage />} />,
  
  <Route key="training" path="training" element={<TrainingService />} />
];
