
import { useState, useCallback } from "react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { parseWorkspaceSettings, WorkspaceSettings } from "../../types";
import type { OnboardingStep, OnboardingWizardProps } from "../types";

export const useOnboardingFlow = ({ onComplete, userSource }: OnboardingWizardProps) => {
  const { activeWorkspace, updateWorkspace } = useWorkspace();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("ai_setup");
  const [showQuickTour, setShowQuickTour] = useState(false);

  const steps: OnboardingStep[] = ["ai_setup", "workspace_setup", "team_invites", "preferences"];
  
  const getStepIndex = (step: OnboardingStep) => steps.indexOf(step);
  const progress = ((getStepIndex(currentStep) + 1) / steps.length) * 100;

  const getStepTitle = () => {
    const titles = {
      ai_setup: "AI Configuration",
      workspace_setup: "Workspace Setup",
      team_invites: "Team Invitations",
      preferences: "Preferences"
    };
    return titles[currentStep];
  };

  const handleStepComplete = useCallback(async (step: OnboardingStep) => {
    if (!activeWorkspace) return;

    try {
      // Update workspace to mark this step as completed
      const currentSettings = parseWorkspaceSettings(activeWorkspace.settings);
      const safeSettings: WorkspaceSettings = currentSettings || {};
      const safeSetupProgress = safeSettings.setup_progress || { steps: [], current: "", completed: [] };
      
      const updatedSettings: WorkspaceSettings = {
        ...safeSettings,
        setup_progress: {
          ...safeSetupProgress,
          completed: [...(safeSetupProgress.completed || []), step],
          current: step
        }
      };

      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        settings: updatedSettings
      });

      // Move to next step or complete
      const currentIndex = getStepIndex(step);
      if (currentIndex < steps.length - 1) {
        setCurrentStep(steps[currentIndex + 1]);
      } else {
        // Mark onboarding as fully complete
        const finalSettings: WorkspaceSettings = {
          ...updatedSettings,
          setup_completed: true
        };

        await updateWorkspace.mutateAsync({
          id: activeWorkspace.id,
          settings: finalSettings
        });

        onComplete();
      }
    } catch (error) {
      console.error("Error completing onboarding step:", error);
    }
  }, [activeWorkspace, updateWorkspace, onComplete, steps]);

  const handleQuickTourComplete = useCallback(async () => {
    if (!activeWorkspace) return;

    try {
      const currentSettings = parseWorkspaceSettings(activeWorkspace.settings);
      const safeSettings: WorkspaceSettings = currentSettings || {};
      const safeSetupProgress = safeSettings.setup_progress || { steps: [], current: "", completed: [] };
      
      const updatedSettings: WorkspaceSettings = {
        ...safeSettings,
        setup_progress: {
          ...safeSetupProgress,
          completed: steps,
          current: "preferences"
        },
        setup_completed: true
      };

      await updateWorkspace.mutateAsync({
        id: activeWorkspace.id,
        settings: updatedSettings
      });

      onComplete();
    } catch (error) {
      console.error("Error completing quick tour:", error);
    }
  }, [activeWorkspace, updateWorkspace, onComplete, steps]);

  return {
    currentStep,
    showQuickTour,
    progress,
    steps,
    handleStepComplete,
    handleQuickTourComplete,
    getStepTitle,
    setShowQuickTour
  };
};
