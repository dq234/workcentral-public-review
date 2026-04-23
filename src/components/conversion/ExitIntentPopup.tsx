
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EnhancedButton } from '@/components/ui/enhanced-button';
import { X, Clock, Star } from 'lucide-react';

interface ExitIntentPopupProps {
  onClose: () => void;
  onBooking: () => void;
}

const ExitIntentPopup: React.FC<ExitIntentPopupProps> = ({ onClose, onBooking }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0) {
        setIsOpen(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  useEffect(() => {
    if (isOpen && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isOpen, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    setIsOpen(false);
    onClose();
  };

  const handleBooking = () => {
    setIsOpen(false);
    onBooking();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md mx-auto bg-gradient-to-br from-white to-blue-50 border-2 border-primary/20">
        <DialogHeader>
          <div className="flex justify-between items-start">
            <DialogTitle className="text-xl font-bold text-primary">
              Wait! Don't Miss Out
            </DialogTitle>
            <button 
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center space-x-1 text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-current" />
            ))}
            <span className="ml-2 text-sm text-gray-600">Trusted by 10,000+ businesses</span>
          </div>
          
          <div className="text-center">
            <p className="text-gray-700 mb-2">
              Get <strong className="text-primary">20% OFF</strong> your first booking!
            </p>
            <p className="text-sm text-gray-600">
              This exclusive offer expires in:
            </p>
            <div className="flex items-center justify-center mt-2 text-red-600 font-bold text-lg">
              <Clock className="h-5 w-5 mr-1" />
              {formatTime(timeLeft)}
            </div>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <ul className="text-sm text-gray-700 space-y-1">
              <li>✓ Premium business address in Lagos</li>
              <li>✓ Professional mail handling</li>
              <li>✓ Meeting room access included</li>
              <li>✓ 24/7 customer support</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <EnhancedButton 
              variant="urgent" 
              size="lg" 
              className="w-full"
              onClick={handleBooking}
            >
              Claim Your Discount Now
            </EnhancedButton>
            <button 
              onClick={handleClose}
              className="w-full text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              No thanks, I'll pay full price later
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExitIntentPopup;
