
import React from 'react';
import { Card } from "@/components/ui/card";
import { CalendarDays } from 'lucide-react';

const DemoExpectations: React.FC = () => {
  return (
    <Card className="p-6 bg-primary/5">
      <h3 className="text-xl font-bold mb-4">What to Expect</h3>
      <ul className="space-y-3">
        <li className="flex items-start gap-2">
          <CalendarDays className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <span>A personalized demo of our platform tailored to your needs</span>
        </li>
        <li className="flex items-start gap-2">
          <CalendarDays className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <span>Opportunity to ask questions specific to your business</span>
        </li>
        <li className="flex items-start gap-2">
          <CalendarDays className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <span>No pressure sales pitch - just solutions that work</span>
        </li>
        <li className="flex items-start gap-2">
          <CalendarDays className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <span>Follow-up resources to help you make an informed decision</span>
        </li>
      </ul>
    </Card>
  );
};

export default DemoExpectations;
