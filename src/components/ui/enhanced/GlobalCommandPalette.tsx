import React, { useState, useEffect } from 'react';
import SmartSearchPalette from './SmartSearchPalette';

const GlobalCommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ctrl+K or Cmd+K to open command palette
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        setIsOpen(true);
      }
      
      // Escape to close
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <SmartSearchPalette 
      isOpen={isOpen} 
      onClose={() => setIsOpen(false)}
      placeholder="Search commands, pages, or ask AI..."
    />
  );
};

export default GlobalCommandPalette;