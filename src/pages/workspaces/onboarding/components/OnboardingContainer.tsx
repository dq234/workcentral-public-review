
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface OnboardingContainerProps {
  title: string;
  progress: number;
  children: React.ReactNode;
}

export const OnboardingContainer = ({ title, progress, children }: OnboardingContainerProps) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-2xl">
        <div className="p-6">
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-2">{title}</h2>
            <Progress value={progress} className="h-2" />
          </div>
          {children}
        </div>
      </Card>
    </div>
  );
};
