
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

interface DropdownItemProps {
  label: string;
  path: string;
  onClick?: () => void;
}

export const DropdownItem = ({ label, path, onClick }: DropdownItemProps) => {
  const navigate = useNavigate();
  
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
    navigate(path);
  };
  
  return (
    <DropdownMenuItem onClick={handleClick}>
      {label}
    </DropdownMenuItem>
  );
};
