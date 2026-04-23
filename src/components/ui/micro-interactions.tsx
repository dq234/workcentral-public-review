import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

// Micro-interaction wrapper for any component
interface MicroInteractionProps {
  children: React.ReactNode;
  type?: 'hover' | 'click' | 'focus' | 'pulse' | 'bounce';
  intensity?: 'subtle' | 'medium' | 'strong';
  delay?: number;
  className?: string;
}

export const MicroInteraction: React.FC<MicroInteractionProps> = ({
  children,
  type = 'hover',
  intensity = 'medium',
  delay = 0,
  className
}) => {
  const variants = {
    hover: {
      subtle: { scale: 1.02, transition: { duration: 0.2 } },
      medium: { scale: 1.05, y: -2, transition: { duration: 0.2 } },
      strong: { scale: 1.08, y: -4, transition: { duration: 0.3 } }
    },
    click: {
      subtle: { scale: 0.98, transition: { duration: 0.1 } },
      medium: { scale: 0.95, transition: { duration: 0.1 } },
      strong: { scale: 0.9, transition: { duration: 0.1 } }
    },
    pulse: {
      subtle: { scale: [1, 1.02, 1], transition: { repeat: Infinity, duration: 2 } },
      medium: { scale: [1, 1.05, 1], transition: { repeat: Infinity, duration: 2 } },
      strong: { scale: [1, 1.1, 1], transition: { repeat: Infinity, duration: 1.5 } }
    },
    bounce: {
      subtle: { y: [0, -2, 0], transition: { repeat: Infinity, duration: 2 } },
      medium: { y: [0, -5, 0], transition: { repeat: Infinity, duration: 2 } },
      strong: { y: [0, -10, 0], transition: { repeat: Infinity, duration: 1.5 } }
    }
  };

  const motionProps = type === 'pulse' || type === 'bounce' 
    ? { animate: variants[type][intensity] }
    : { 
        whileHover: type === 'hover' ? variants.hover[intensity] : undefined,
        whileTap: type === 'click' ? variants.click[intensity] : undefined,
        whileFocus: type === 'focus' ? variants.hover[intensity] : undefined
      };

  return (
    <motion.div
      className={cn("inline-block", className)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
};

// Smart Button with built-in micro-interactions
interface SmartButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  success?: boolean;
  children: React.ReactNode;
}

export const SmartButton: React.FC<SmartButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  success = false,
  children,
  className,
  disabled,
  ...props
}) => {
  const [isClicked, setIsClicked] = useState(false);

  const baseStyles = cn(
    "relative inline-flex items-center justify-center gap-2 rounded-lg font-medium",
    "transition-all duration-200 touch-target",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    {
      'px-3 py-1.5 text-sm': size === 'sm',
      'px-4 py-2 text-base': size === 'md',
      'px-6 py-3 text-lg': size === 'lg',
    },
    {
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg': variant === 'primary',
      'bg-secondary text-secondary-foreground hover:bg-secondary/90': variant === 'secondary',
      'border border-input bg-background hover:bg-accent hover:text-accent-foreground': variant === 'outline',
      'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
    },
    className
  );

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 200);
    props.onClick?.(e);
  };

  return (
    <motion.button
      className={baseStyles}
      disabled={disabled || loading}
      onClick={handleClick}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      animate={{
        scale: isClicked ? 0.95 : 1,
        backgroundColor: success ? 'hsl(var(--success))' : undefined
      }}
      transition={{ duration: 0.1 }}
    >
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <div className="w-4 h-4 border-2 border-current border-r-transparent rounded-full animate-spin" />
            Loading...
          </motion.div>
        ) : success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Success!
          </motion.div>
        ) : (
          <motion.div
            key="default"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

// Interactive Card with hover effects
interface InteractiveCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  clickable?: boolean;
  glowOnHover?: boolean;
  onClick?: () => void;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  children,
  className,
  hover = true,
  clickable = false,
  glowOnHover = false,
  onClick
}) => {
  return (
    <motion.div
      className={cn(
        "rounded-lg border bg-card text-card-foreground shadow-sm",
        "transition-all duration-300",
        {
          'cursor-pointer': clickable,
          'hover:shadow-lg hover:-translate-y-1': hover,
          'hover:shadow-xl hover:shadow-primary/20': glowOnHover
        },
        className
      )}
      whileHover={hover ? { scale: 1.02, y: -2 } : undefined}
      whileTap={clickable ? { scale: 0.98 } : undefined}
      onClick={onClick}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
};

// Staggered Animation Container
interface StaggeredContainerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
}

export const StaggeredContainer: React.FC<StaggeredContainerProps> = ({
  children,
  staggerDelay = 0.1,
  className
}) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      animate="show"
    >
      {React.Children.map(children, (child, index) => (
        <motion.div key={index} variants={item}>
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
};

// Floating Action Button with micro-interactions
interface FloatingActionButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  children,
  onClick,
  className,
  size = 'md'
}) => {
  const sizeStyles = {
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-16 h-16'
  };

  return (
    <motion.button
      className={cn(
        "fixed bottom-6 right-6 z-50 rounded-full bg-primary text-primary-foreground",
        "shadow-lg hover:shadow-xl flex items-center justify-center",
        "transition-all duration-300 touch-target",
        sizeStyles[size],
        className
      )}
      onClick={onClick}
      whileHover={{ scale: 1.1, rotate: 5 }}
      whileTap={{ scale: 0.9 }}
      animate={{ y: [0, -2, 0] }}
      transition={{ 
        y: { repeat: Infinity, duration: 2, ease: "easeInOut" },
        hover: { duration: 0.2 },
        tap: { duration: 0.1 }
      }}
    >
      {children}
    </motion.button>
  );
};