
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface HighlightOverlayProps {
  targetElementId: string;
  isActive: boolean;
}

export const HighlightOverlay: React.FC<HighlightOverlayProps> = ({ 
  targetElementId, 
  isActive 
}) => {
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0, height: 0 });

  useEffect(() => {
    if (!isActive) return;

    const positionHighlight = () => {
      const targetElement = document.getElementById(targetElementId);
      
      if (!targetElement) return;
      
      const rect = targetElement.getBoundingClientRect();
      
      setPosition({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height
      });
    };
    
    positionHighlight();
    
    // Reposition when window resizes
    window.addEventListener('resize', positionHighlight);
    return () => window.removeEventListener('resize', positionHighlight);
  }, [targetElementId, isActive]);
  
  if (!isActive) return null;
  
  return (
    <>
      {/* Dark overlay covering the entire screen */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 pointer-events-none"
      />
      
      {/* Highlighted area cutout */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed z-40 pointer-events-none border-2 border-primary rounded shadow-[0_0_0_9999px_rgba(0,0,0,0.6)]"
        style={{
          top: `${position.top - 4}px`,
          left: `${position.left - 4}px`,
          width: `${position.width + 8}px`,
          height: `${position.height + 8}px`,
        }}
      >
        {/* Pulse animation around the highlighted element */}
        <motion.div
          className="absolute inset-0 border-2 border-primary rounded"
          animate={{
            boxShadow: ["0 0 0 0 rgba(147, 51, 234, 0.4)", "0 0 0 6px rgba(147, 51, 234, 0)"],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            repeatType: "loop",
          }}
        />
      </motion.div>
    </>
  );
};
