import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface SubMenuItem {
  label: string;
  path: string;
  description?: string;
}

interface MenuSection {
  title: string;
  emoji?: string;
  description?: string;
  items: SubMenuItem[];
}

interface NestedNavItemProps {
  label: string;
  sections: MenuSection[];
}

export const NestedNavItem = ({ label, sections }: NestedNavItemProps) => {
  const navigate = useNavigate();
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);

  return (
    <div className="relative">
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-1 text-gray-600 hover:text-primary transition-colors">
          {label}
          <ChevronDown className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-80 bg-background/95 backdrop-blur-sm border shadow-lg z-[100]">
          {sections.map((section, idx) => (
            <div key={section.title}>
              <div className="px-4 py-3 border-b">
                <div className="flex items-center gap-2 mb-2">
                  {section.emoji && <span className="text-lg">{section.emoji}</span>}
                  <h4 className="font-semibold text-foreground">{section.title}</h4>
                </div>
                {section.description && (
                  <p className="text-sm text-muted-foreground mb-2">{section.description}</p>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => (
                    <DropdownMenuItem
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="px-0 py-1 cursor-pointer hover:bg-accent"
                    >
                      <span className="text-sm">{item.label}</span>
                    </DropdownMenuItem>
                  ))}
                </div>
              </div>
              {idx < sections.length - 1 && <DropdownMenuSeparator />}
            </div>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};