
import React from "react";

interface WelcomeMessageProps {
  userSource?: "direct" | "invite";
}

export const WelcomeMessage = ({ userSource = "direct" }: WelcomeMessageProps) => {
  const getIntroText = () => {
    if (userSource === "invite") {
      return "Welcome to the team! Let's help you get familiar with our platform and tailor it to your specific role and needs.";
    }
    return "Welcome! Let's discover which services would be most helpful for your specific business challenges and goals.";
  };

  return (
    <div className="text-muted-foreground mb-6">
      <p>{getIntroText()}</p>
    </div>
  );
};
