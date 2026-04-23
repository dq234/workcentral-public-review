
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Calendar, ArrowRight } from "lucide-react";
import BookTourModal from './BookTourModal';
import { cn } from "@/lib/utils";

interface BookTourButtonProps {
  locationId?: string;
  className?: string;
  variant?: "default" | "outline" | "secondary";
}

const BookTourButton: React.FC<BookTourButtonProps> = ({ 
  locationId, 
  className,
  variant = "outline" 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <Button 
        size="lg" 
        variant={variant}
        onClick={() => setIsModalOpen(true)}
        className={cn(
          "flex items-center gap-2 transition-all duration-300",
          isHovered ? "gap-3" : "gap-2",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Calendar className="h-4 w-4" />
        <span>Book a Tour</span>
        <ArrowRight className={cn(
          "h-4 w-4 transition-transform duration-300",
          isHovered ? "translate-x-1 opacity-100" : "opacity-0"
        )} />
      </Button>
      
      <BookTourModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialLocationId={locationId}
      />
    </>
  );
};

export default BookTourButton;
