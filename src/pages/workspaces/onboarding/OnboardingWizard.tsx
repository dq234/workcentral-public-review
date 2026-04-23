
import { WorkspaceSetup } from "./steps/WorkspaceSetup";
import { TeamInvites } from "./steps/TeamInvites";
import { WorkspacePreferences } from "./steps/WorkspacePreferences";
import { AIOnboarding } from "./steps/AIOnboarding";
import { OnboardingContainer } from "./components/OnboardingContainer";
import { QuickTour } from "@/pages/auth/components/QuickTour";
import { useOnboardingFlow } from "./hooks/useOnboardingFlow";
import type { OnboardingWizardProps } from "./types";
import { UserJourney } from "./components/UserJourneyGuide/UserJourney";

export const OnboardingWizard = ({ onComplete, userSource = "direct" }: OnboardingWizardProps) => {
  const {
    currentStep,
    showQuickTour,
    progress,
    steps,
    handleStepComplete,
    handleQuickTourComplete,
    getStepTitle
  } = useOnboardingFlow({ onComplete, userSource });

  // Map step names to numbers for the journey component
  const getStepNumber = () => {
    const stepMap: Record<string, number> = {
      "ai_setup": 2,
      "workspace_setup": 3,
      "team_invites": 5,
      "preferences": 4
    };
    return stepMap[currentStep] || 1;
  };

  // If quick tour was selected, show that instead of full onboarding
  if (showQuickTour) {
    return <QuickTour onComplete={handleQuickTourComplete} />;
  }

  return (
    <OnboardingContainer title={getStepTitle()} progress={progress}>
      {/* Add UserJourney component to display step progression */}
      <div className="mb-6">
        <UserJourney currentStep={getStepNumber()} />
      </div>
      
      {currentStep === "ai_setup" && (
        <AIOnboarding 
          onComplete={() => handleStepComplete("ai_setup")} 
          userSource={userSource}
        />
      )}
      {currentStep === "workspace_setup" && (
        <WorkspaceSetup 
          onComplete={() => handleStepComplete("workspace_setup")} 
          userSource={userSource}
        />
      )}
      {currentStep === "team_invites" && (
        <TeamInvites 
          onComplete={() => handleStepComplete("team_invites")} 
          userSource={userSource}
        />
      )}
      {currentStep === "preferences" && (
        <WorkspacePreferences 
          onComplete={() => handleStepComplete("preferences")} 
          userSource={userSource}
        />
      )}
    </OnboardingContainer>
  );
};
