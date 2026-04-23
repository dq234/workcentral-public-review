
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MarketplaceHeaderProps {
  onAddItem: () => void;
}

export const MarketplaceHeader = ({ onAddItem }: MarketplaceHeaderProps) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <h1 className="text-2xl font-bold">Marketplace Items</h1>
      <Button onClick={onAddItem}>
        <Plus className="mr-2 h-4 w-4" />
        Add Item
      </Button>
    </div>
  );
};
