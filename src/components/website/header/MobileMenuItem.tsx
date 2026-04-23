
import { Link } from "react-router-dom";

interface MobileMenuItemProps {
  label: string;
  path: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const MobileMenuItem = ({
  label,
  path,
  icon,
  onClick
}: MobileMenuItemProps) => {
  return (
    <Link
      to={path}
      className="flex items-center space-x-3 py-3 px-3 hover:bg-gray-50 active:bg-gray-100 rounded-lg transition-colors touch-manipulation min-h-[44px]"
      onClick={onClick}
    >
      {icon && <span className="text-gray-500 flex-shrink-0">{icon}</span>}
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </Link>
  );
};
