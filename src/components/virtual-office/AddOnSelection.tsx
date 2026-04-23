
import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { VirtualOfficeAddOn } from "./types";
import { formatPrice } from "./utils";

interface AddOnSelectionProps {
  addOns: VirtualOfficeAddOn[];
  selectedAddOns: string[];
  onAddOnToggle: (addonId: string) => void;
}

const AddOnSelection: React.FC<AddOnSelectionProps> = ({
  addOns,
  selectedAddOns,
  onAddOnToggle
}) => {
  return (
    <div className="bg-muted/30 p-6 rounded-lg">
      <h3 className="text-lg font-medium mb-4">Enhance Your Virtual Office</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {addOns.map((addon) => (
          <div 
            key={addon.id}
            className={`p-4 rounded-lg border cursor-pointer transition-all ${
              selectedAddOns.includes(addon.id) 
                ? "border-brand-yellow bg-brand-yellow/5" 
                : "border-border"
            }`}
            onClick={() => onAddOnToggle(addon.id)}
          >
            <div className="flex items-start">
              <Checkbox
                id={`addon-${addon.id}`}
                checked={selectedAddOns.includes(addon.id)}
                onCheckedChange={() => onAddOnToggle(addon.id)}
                className="mt-1"
              />
              <div className="ml-3">
                <Label
                  htmlFor={`addon-${addon.id}`}
                  className="font-medium cursor-pointer"
                >
                  {addon.name} - {formatPrice(addon.price)}/month
                </Label>
                <p className="text-sm text-muted-foreground">
                  {addon.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AddOnSelection;
