"use client";

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const defaultStatuses = [
  "Securing consignment...",
  "Loading dispatch vehicle...",
  "Optimizing delivery route...",
  "Securing customs clearance...",
  "Arriving at local hub...",
  "En-route to final destination..."
];

export default function CourierLoader({
  visible = true,
  fullScreen = false,
  text = "",
  size = "md",
  cycleInterval = 2000,
  statuses = defaultStatuses
}) {
  const [statusIndex, setStatusIndex] = useState(0);

  // Cycle through logistics statuses to keep users engaged
  useEffect(() => {
    if (!visible || !statuses.length) return;
    
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statuses.length);
    }, cycleInterval);

    return () => clearInterval(interval);
  }, [visible, statuses, cycleInterval]);

  if (!visible) return null;

  // Loader size variants
  const sizeClasses = {
    sm: "w-24 h-12",
    md: "w-40 h-20",
    lg: "w-64 h-32",
    xl: "w-80 h-40"
  };

  const loaderContent = (
    <div className={`flex flex-col items-center justify-center text-center p-6 ${fullScreen ? '' : 'w-full h-full'}`}>
      {/* SVG Animated Truck Loader */}
      <div className={`relative ${sizeClasses[size] || sizeClasses.md}`}>
        <svg 
          viewBox="0 0 120 60" 
          width="100%" 
          height="100%" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Custom scoped styles for animations */}
          <style>{`
            @keyframes cl-truckBounce {
              0% { transform: translateY(0); }
              100% { transform: translateY(-2px); }
            }
            @keyframes cl-wheelSpin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
            @keyframes cl-speedLine {
              0% { transform: translateX(5px); opacity: 0; }
              20% { opacity: 0.8; }
              80% { opacity: 0.8; }
              100% { transform: translateX(-25px); opacity: 0; }
            }
            @keyframes cl-roadMove {
              0% { stroke-dashoffset: 0; }
              100% { stroke-dashoffset: -14; }
            }
            @keyframes cl-smoke {
              0% { transform: translate(0, 0) scale(0.6); opacity: 0; }
              30% { opacity: 0.5; }
              100% { transform: translate(-15px, -6px) scale(1.2); opacity: 0; }
            }

            .cl-anim-truck {
              animation: cl-truckBounce 0.35s ease-in-out infinite alternate;
              transform-origin: bottom center;
            }
            .cl-anim-wheel-back {
              animation: cl-wheelSpin 0.5s linear infinite;
              transform-origin: 38px 46px;
            }
            .cl-anim-wheel-front {
              animation: cl-wheelSpin 0.5s linear infinite;
              transform-origin: 78px 46px;
            }
            .cl-anim-speed-1 {
              animation: cl-speedLine 0.9s linear infinite;
            }
            .cl-anim-speed-2 {
              animation: cl-speedLine 0.7s linear infinite 0.15s;
            }
            .cl-anim-speed-3 {
              animation: cl-speedLine 1.1s linear infinite 0.3s;
            }
            .cl-anim-road {
              animation: cl-roadMove 0.4s linear infinite;
            }
            .cl-anim-smoke-1 {
              animation: cl-smoke 0.8s ease-out infinite;
              transform-origin: 28px 48px;
            }
            .cl-anim-smoke-2 {
              animation: cl-smoke 0.8s ease-out infinite 0.4s;
              transform-origin: 28px 48px;
            }
          `}</style>

          {/* Exhaust Smoke/Dust Puffs */}
          <circle cx="28" cy="48" r="3" fill="#FF6B00" className="cl-anim-smoke-1" />
          <circle cx="28" cy="48" r="2.5" fill="#0057FF" className="cl-anim-smoke-2" />

          {/* Speed / Wind Lines */}
          <g>
            <line x1="20" y1="20" x2="5" y2="20" stroke="#FF6B00" strokeWidth="1.5" strokeLinecap="round" className="cl-anim-speed-1" />
            <line x1="22" y1="29" x2="7" y2="29" stroke="#0057FF" strokeWidth="1.5" strokeLinecap="round" className="cl-anim-speed-2" />
            <line x1="16" y1="38" x2="4" y2="38" stroke="#FF6B00" strokeWidth="1.5" strokeLinecap="round" className="cl-anim-speed-3" />
          </g>

          {/* Truck Body & Cab (Animated Bounce) */}
          <g className="cl-anim-truck">
            {/* Cargo Box (Brand Blue) */}
            <rect x="25" y="15" width="55" height="28" rx="4" fill="#0057FF" />
            
            {/* Cab Front (Dark Slate) */}
            <path d="M80 18 h13 a5 5 0 0 1 5 5 v20 h-18 z" fill="#08080C" />
            
            {/* Window */}
            <path d="M82 22 h7 a2 2 0 0 1 2 2 v6 h-9 z" fill="#FFFFFF" opacity="0.85" />
            
            {/* Brand Diagonal Orange Stripe */}
            <rect x="25" y="27" width="55" height="4" fill="#FF6B00" />
            
            {/* VEER Text Logo on Side */}
            <text 
              x="52" 
              y="25" 
              fill="#FFFFFF" 
              fontSize="7" 
              fontWeight="900" 
              fontFamily="system-ui, -apple-system, sans-serif" 
              textAnchor="middle" 
              letterSpacing="1"
            >
              VEER
            </text>

            {/* Front Headlight & Light Stream */}
            <circle cx="98" cy="35" r="1.5" fill="#FFD700" />
            <polygon points="98,34 116,28 116,42 98,36" fill="url(#lightStream)" opacity="0.25" />
          </g>

          {/* Rotating Wheels */}
          {/* Back Wheel */}
          <g className="cl-anim-wheel-back">
            <circle cx="38" cy="46" r="7.5" fill="#08080C" />
            <circle cx="38" cy="46" r="3" fill="#FFFFFF" />
            <line x1="38" y1="38.5" x2="38" y2="53.5" stroke="#FF6B00" strokeWidth="1" />
            <line x1="30.5" y1="46" x2="45.5" y2="46" stroke="#FF6B00" strokeWidth="1" />
          </g>
          {/* Front Wheel */}
          <g className="cl-anim-wheel-front">
            <circle cx="78" cy="46" r="7.5" fill="#08080C" />
            <circle cx="78" cy="46" r="3" fill="#FFFFFF" />
            <line x1="78" y1="38.5" x2="78" y2="53.5" stroke="#FF6B00" strokeWidth="1" />
            <line x1="70.5" y1="46" x2="85.5" y2="46" stroke="#FF6B00" strokeWidth="1" />
          </g>

          {/* Road/Path under truck */}
          <line 
            x1="0" 
            y1="54" 
            x2="120" 
            y2="54" 
            stroke="#08080C" 
            strokeWidth="2.5" 
            strokeDasharray="8, 6" 
            className="cl-anim-road" 
          />

          {/* Gradients */}
          <defs>
            <linearGradient id="lightStream" x1="98" y1="35" x2="116" y2="35" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFD700" />
              <stop offset="1" stopColor="#FFD700" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Dynamic Status Text */}
      {(text || statuses.length > 0) && (
        <div className="mt-4 flex flex-col items-center gap-1.5 min-h-[40px]">
          <p className="text-dark font-heading font-semibold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            {text || statuses[statusIndex]}
          </p>
          <span className="text-[10px] text-dark/40 uppercase font-black tracking-widest">
            VEER INTERNATIONAL LOGISTICS
          </span>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 backdrop-blur-xl"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="glass-card max-w-sm rounded-[32px] p-8 shadow-2xl border border-black/[0.03] bg-white/95"
          >
            {loaderContent}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return loaderContent;
}
