
import { SetupStep } from "../../types/business-setup";

export const setupSteps: SetupStep[] = [
  {
    id: "registration-check",
    title: "Registration Status",
    description: "Let us know if your company is already registered so we can personalize your setup.",
    completed: false,
  },
  {
    id: "business-name",
    title: "Business Name Check",
    description: "Verify your business name availability and get suggestions if needed.",
    completed: false,
  },
  {
    id: "business-type",
    title: "Structure Selection",
    description: "Choose the appropriate legal structure for your business with guidance.",
    completed: false,
  },
  {
    id: "virtual-office",
    title: "Virtual Office Setup",
    description: "Select a location and virtual office services based on your needs.",
    completed: false,
  },
  {
    id: "registration",
    title: "Document Management",
    description: "Upload or generate required legal documents for your business.",
    completed: false,
  },
  {
    id: "digital-setup",
    title: "Digital Infrastructure",
    description: "Set up email, website, and other essential business tools.",
    completed: false,
  },
  {
    id: "payment",
    title: "Payment & Launch",
    description: "Complete payment and activate all selected services.",
    completed: false,
  },
];
