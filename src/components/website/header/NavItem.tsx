import { useNavigate } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";

interface NavItemProps {
  label: string;
  path?: string;
  children?: React.ReactNode;
}

export const NavItem = ({ label, path, children }: NavItemProps) => {
  const navigate = useNavigate();

  // If there are children, render a dropdown menu
  if (children) {
    return (
      <div className="relative">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1 text-gray-600 hover:text-bizavest-blue">
            {label}
            <ChevronDown className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {children}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  // Otherwise, render a normal nav item
  return (
    <a 
      onClick={() => navigate(path || "/")} 
      className="text-gray-600 hover:text-bizavest-blue cursor-pointer"
    >
      {label}
    </a>
  );
};
