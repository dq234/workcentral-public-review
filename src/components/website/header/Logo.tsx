
import { Link } from "react-router-dom";
import { NetworkAwareImage } from "@/components/performance/NetworkAwareImage";

export const Logo = () => {
  return (
    <Link 
      to="/" 
      className="flex items-center flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 rounded"
      aria-label="WorkCentral - Go to homepage"
    >
      <NetworkAwareImage
        src="/assets/workcentral-logo.png"
        alt="WorkCentral Logo"
        className="h-10 sm:h-11 md:h-12 w-auto"
        width={160}
        height={48}
        priority={true}
        sizes="(max-width: 640px) 128px, (max-width: 768px) 144px, 160px"
      />
    </Link>
  );
};
