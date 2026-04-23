
import { Button } from "@/components/ui/button";
import { Calendar, ListFilter } from "lucide-react";

interface ViewSelectorProps {
  implementationView: "all" | "staged";
  setImplementationView: (view: "all" | "staged") => void;
}

export const ViewSelector: React.FC<ViewSelectorProps> = ({ 
  implementationView, 
  setImplementationView 
}) => {
  return (
    <div className="flex items-center space-x-2">
      <Button
        size="sm"
        variant={implementationView === "staged" ? "default" : "outline"}
        onClick={() => setImplementationView("staged")}
        className="flex items-center gap-1"
      >
        <Calendar className="h-4 w-4" />
        Staged View
      </Button>
      <Button
        size="sm"
        variant={implementationView === "all" ? "default" : "outline"}
        onClick={() => setImplementationView("all")}
        className="flex items-center gap-1"
      >
        <ListFilter className="h-4 w-4" />
        Category View
      </Button>
    </div>
  );
};
