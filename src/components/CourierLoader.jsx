"use client";

import { useEffect, useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const defaultStatuses = [
  "Securing consignment...",
  "Loading air cargo...",
  "Preparing flight route...",
  "Securing customs clearance...",
  "Arriving at airport hub...",
  "En-route to final destination..."
];

// Realistic airliner path (side view, flying right)
const FUSELAGE =
  "M24 32 L50 34 L118 34 C132 34 144 37 148 41 C144 45 132 46 118 46 L68 46 C50 46 34 40 24 35 Z";

export default function CourierLoader({
  visible = true,
  fullScreen = false,
  text = "",
  size = "md",
  cycleInterval = 2000,
  statuses = defaultStatuses
}) {
  const [statusIndex, setStatusIndex] = useState(0);
  const uid = useId().replace(/:/g, "");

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

  const windows = Array.from({ length: 11 }, (_, i) => 54 + i * 5.6);

  const loaderContent = (
    <div className={`flex flex-col items-center justify-center text-center p-6 ${fullScreen ? '' : 'w-full h-full'}`}>
      {/* SVG Animated Airplane Loader */}
      <div className={`relative ${sizeClasses[size] || sizeClasses.md}`}>
        <svg
          viewBox="0 0 160 80"
          width="100%"
          height="100%"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <style>{`
            @keyframes cl-planeFloat {
              0% { transform: translateY(0) rotate(-0.8deg); }
              100% { transform: translateY(-3px) rotate(0.8deg); }
            }
            @keyframes cl-jetTrail {
              0% { transform: translateX(16px); opacity: 0; }
              20% { opacity: 0.7; }
              80% { opacity: 0.7; }
              100% { transform: translateX(-22px); opacity: 0; }
            }
            @keyframes cl-cloudDrift {
              0% { transform: translateX(22px); opacity: 0; }
              15% { opacity: 0.55; }
              85% { opacity: 0.55; }
              100% { transform: translateX(-34px); opacity: 0; }
            }
            @keyframes cl-skyPath {
              0% { stroke-dashoffset: 0; }
              100% { stroke-dashoffset: -18; }
            }
            @keyframes cl-fanSpin {
              0% { transform: scaleY(1); }
              50% { transform: scaleY(0.6); }
              100% { transform: scaleY(1); }
            }

            .cl-anim-plane {
              animation: cl-planeFloat 0.9s ease-in-out infinite alternate;
              transform-origin: 80px 40px;
            }
            .cl-anim-trail-1 { animation: cl-jetTrail 0.9s linear infinite; }
            .cl-anim-trail-2 { animation: cl-jetTrail 1.1s linear infinite 0.18s; }
            .cl-anim-trail-3 { animation: cl-jetTrail 0.75s linear infinite 0.32s; }
            .cl-anim-cloud-1 { animation: cl-cloudDrift 2s ease-in-out infinite; }
            .cl-anim-cloud-2 { animation: cl-cloudDrift 2.4s ease-in-out infinite 0.6s; }
            .cl-anim-sky { animation: cl-skyPath 0.8s linear infinite; }
            .cl-anim-fan {
              animation: cl-fanSpin 0.12s linear infinite;
              transform-origin: 102px 55px;
            }
          `}</style>

          <defs>
            <linearGradient id={`${uid}-body`} x1="0" y1="32" x2="0" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.55" stopColor="#EEF1F6" />
              <stop offset="1" stopColor="#B9C1CE" />
            </linearGradient>
            <linearGradient id={`${uid}-wing`} x1="104" y1="43" x2="60" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F4F6FA" />
              <stop offset="1" stopColor="#A9B3C2" />
            </linearGradient>
            <linearGradient id={`${uid}-engine`} x1="0" y1="49" x2="0" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#F7F8FB" />
              <stop offset="1" stopColor="#9AA5B5" />
            </linearGradient>
            <clipPath id={`${uid}-clip`}>
              <path d={FUSELAGE} />
            </clipPath>
          </defs>

          {/* Clouds */}
          <g className="cl-anim-cloud-1">
            <circle cx="22" cy="16" r="4" fill="#0057FF" opacity="0.12" />
            <circle cx="28" cy="14" r="5" fill="#0057FF" opacity="0.12" />
            <circle cx="34" cy="17" r="3.5" fill="#0057FF" opacity="0.12" />
            <rect x="21" y="16" width="16" height="4" rx="2" fill="#0057FF" opacity="0.12" />
          </g>
          <g className="cl-anim-cloud-2">
            <circle cx="124" cy="64" r="3.5" fill="#FF6B00" opacity="0.14" />
            <circle cx="130" cy="62" r="4.5" fill="#FF6B00" opacity="0.14" />
            <circle cx="136" cy="65" r="3" fill="#FF6B00" opacity="0.14" />
            <rect x="123" y="64" width="16" height="3.5" rx="2" fill="#FF6B00" opacity="0.14" />
          </g>

          {/* Wind trails behind the aircraft */}
          <g>
            <line x1="22" y1="30" x2="2" y2="30" stroke="#0057FF" strokeWidth="1.4" strokeLinecap="round" className="cl-anim-trail-1" />
            <line x1="20" y1="40" x2="0" y2="40" stroke="#FF6B00" strokeWidth="1.4" strokeLinecap="round" className="cl-anim-trail-2" />
            <line x1="26" y1="50" x2="6" y2="50" stroke="#0057FF" strokeWidth="1.4" strokeLinecap="round" className="cl-anim-trail-3" />
          </g>

          {/* Airliner */}
          <g className="cl-anim-plane">
            {/* Far-side wing (behind fuselage) */}
            <path d="M92 34 L66 21 L58 21 L78 34 Z" fill="#B3BDCB" stroke="#08080C" strokeWidth="0.6" strokeLinejoin="round" />
            {/* Far-side horizontal stabiliser */}
            <path d="M44 33 L28 26 L22 26 L36 34 Z" fill="#B3BDCB" stroke="#08080C" strokeWidth="0.6" strokeLinejoin="round" />

            {/* Vertical tail fin */}
            <path d="M30 33 L16 7 L25 7 L56 34 Z" fill="#0057FF" stroke="#08080C" strokeWidth="0.8" strokeLinejoin="round" />
            <path d="M16 7 L25 7 L27.5 11.5 L18.5 11.5 Z" fill="#FF6B00" />
            <path d="M42 33 L30 12" stroke="#08080C" strokeWidth="0.5" opacity="0.35" />

            {/* Near-side horizontal stabiliser */}
            <path d="M42 38 L24 47 L31 47 L58 40 Z" fill="#D5DBE5" stroke="#08080C" strokeWidth="0.7" strokeLinejoin="round" />

            {/* Fuselage */}
            <path d={FUSELAGE} fill={`url(#${uid}-body)`} />

            {/* Livery (clipped to fuselage) */}
            <g clipPath={`url(#${uid}-clip)`}>
              {/* Blue belly */}
              <path d="M20 46 L20 39 C40 44 70 44.5 100 44.5 L150 43.5 L150 50 L20 50 Z" fill="#0057FF" />
              {/* Orange accent line */}
              <path d="M22 38.4 C42 43.4 72 43.8 100 43.8 L150 42.8" stroke="#FF6B00" strokeWidth="1.1" />
              {/* Subtle top highlight */}
              <path d="M30 33.4 L118 33.4 C130 33.4 140 35.5 146 39" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.8" />
            </g>

            {/* Fuselage outline */}
            <path d={FUSELAGE} stroke="#08080C" strokeWidth="1" strokeLinejoin="round" />

            {/* Cockpit windows */}
            <path d="M126 35.2 L137 36.8 L134.5 39 L124 38 Z" fill="#08080C" opacity="0.9" />
            <path d="M127 35.8 L130 36.2" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.5" />

            {/* Passenger windows */}
            {windows.map((x) => (
              <rect key={x} x={x} y="36" width="2.4" height="3.2" rx="1.1" fill="#1B2A44" opacity="0.85" />
            ))}

            {/* Doors */}
            <rect x="116" y="35.5" width="3" height="7" rx="1" stroke="#08080C" strokeWidth="0.5" opacity="0.5" />
            <rect x="49" y="35.5" width="3" height="6.5" rx="1" stroke="#08080C" strokeWidth="0.5" opacity="0.5" />

            {/* Brand name */}
            <text
              x="86"
              y="43"
              fill="#FFFFFF"
              fontSize="5"
              fontWeight="900"
              fontFamily="system-ui, -apple-system, sans-serif"
              textAnchor="middle"
              letterSpacing="0.7"
            >
              veer
            </text>

            {/* Near-side wing (swept back) */}
            <path d="M104 43 L70 68 L60 68 L78 43 Z" fill={`url(#${uid}-wing)`} stroke="#08080C" strokeWidth="0.8" strokeLinejoin="round" />
            {/* Winglet */}
            <path d="M60 68 L58 61 L63 61 L66 68 Z" fill="#0057FF" stroke="#08080C" strokeWidth="0.6" strokeLinejoin="round" />
            {/* Flap / aileron lines */}
            <path d="M92 46 L66 65" stroke="#08080C" strokeWidth="0.5" opacity="0.35" />
            <path d="M84 44.5 L64 66" stroke="#08080C" strokeWidth="0.4" opacity="0.25" />

            {/* Engine pylon + nacelle */}
            <path d="M90 49 L96 49 L95 52 L91 52 Z" fill="#8F9AAB" />
            <path d="M82 53 C82 50.5 88 49.5 100 49.5 L102 49.5 L102 60.5 L100 60.5 C88 60.5 82 58.5 82 56 Z" fill={`url(#${uid}-engine)`} stroke="#08080C" strokeWidth="0.8" strokeLinejoin="round" />
            {/* Intake */}
            <ellipse cx="102" cy="55" rx="2.2" ry="5.5" fill="#08080C" />
            <ellipse cx="102" cy="55" rx="1.2" ry="4" fill="#2B3446" className="cl-anim-fan" />
            <path d="M87 52 L99 52" stroke="#FF6B00" strokeWidth="1" strokeLinecap="round" />

            {/* Nose gear door hint + belly line */}
            <path d="M108 45.6 L116 45.6" stroke="#08080C" strokeWidth="0.5" opacity="0.4" />
          </g>

          {/* Flight path */}
          <path
            d="M6 74 C36 68 64 72 90 66 C112 61 124 64 154 58"
            stroke="#08080C"
            strokeWidth="1.6"
            strokeDasharray="8, 7"
            strokeLinecap="round"
            className="cl-anim-sky"
            opacity="0.4"
          />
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