import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Sparkles, Clock, Home } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const KioskSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const visitorName = searchParams.get('name') || 'Visitor';
  const [countdown, setCountdown] = useState(25);

  // Auto-redirect to home after countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          navigate('/kiosk');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-background to-teal-50/50 dark:from-emerald-950/10 dark:to-teal-950/10 flex items-center justify-center p-4">
      <Helmet>
        <title>Check-in Complete — WorkCentral</title>
      </Helmet>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="w-full max-w-md"
      >
        <Card className="shadow-2xl border-emerald-200/50 overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 text-center text-white">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              className="w-20 h-20 mx-auto rounded-full bg-white/20 flex items-center justify-center mb-4"
            >
              <CheckCircle className="h-10 w-10" />
            </motion.div>
            <h1 className="text-3xl font-bold">You're all set!</h1>
            <p className="text-emerald-100 mt-2">Welcome, {visitorName}</p>
          </div>
          
          <CardContent className="p-6 space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Sparkles className="h-5 w-5" />
              <span className="font-medium">Your host has been notified</span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Please take a seat in the waiting area. Your host will be with you shortly.
            </p>

            <div className="pt-4 space-y-3">
              <Button 
                onClick={() => navigate('/kiosk')} 
                variant="outline" 
                className="w-full min-h-[48px]"
              >
                <Home className="h-4 w-4 mr-2" /> Done
              </Button>
              <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                <Clock className="h-3 w-3" /> Returning to home in {countdown}s
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default KioskSuccess;
