"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Compass, ShieldAlert, Plane } from 'lucide-react';

export default function TrackingMap({ shipmentData }) {
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    if (shipmentData?.coordinates) {
      setCoords(shipmentData.coordinates);
    }
  }, [shipmentData]);

  const originStr = shipmentData?.origin || "Ahmedabad, IN";
  const destStr = shipmentData?.destination || "United States";
  const currentLoc = shipmentData?.currentLocation || "In Transit";

  if (!coords) {
    return (
      <div className="w-full bg-dark-light rounded-[24px] border border-white/5 overflow-hidden p-6 md:p-8 shadow-premium relative flex flex-col justify-center min-h-[300px] h-full">
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes flightGlideDark {
            0% {
              left: 0%;
              transform: translate(-50%, -50%) rotate(0deg);
            }
            48% {
              transform: translate(-50%, -50%) rotate(0deg);
            }
            50% {
              transform: translate(-50%, -50%) rotate(10deg);
            }
            52% {
              transform: translate(-50%, -50%) rotate(0deg);
            }
            98% {
              left: 98%;
              transform: translate(-50%, -50%) rotate(0deg);
            }
            100% {
              left: 98%;
              transform: translate(-50%, -50%) rotate(0deg);
            }
          }
          .animate-flight-glide-dark {
            animation: flightGlideDark 6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
            top: 50%;
          }
        `}} />

        <div className="flex items-center justify-between w-full gap-4 relative py-8">
          
          {/* Origin Pin */}
          <div className="flex flex-col items-center text-center shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center border border-primary/30 shadow-lg shadow-primary/10 animate-pulse">
              <MapPin className="w-6 h-6" />
            </div>
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider mt-2">Origin</span>
            <span className="font-heading font-bold text-sm text-white mt-1 max-w-[120px] truncate" title={originStr}>
              {originStr.split(',')[0]}
            </span>
          </div>

          {/* Animated Flight Path */}
          <div className="flex-1 min-h-[48px] flex items-center relative px-2">
            {/* Dashed background line */}
            <div className="absolute left-0 right-0 h-[2px] border-t-2 border-dashed border-white/10 z-0"></div>
            
            {/* Glowing progress line */}
            <div className="absolute left-0 h-[2px] bg-gradient-to-r from-primary via-accent to-secondary z-10" style={{ width: '100%' }}></div>
            
            {/* Airplane Icon */}
            <div className="absolute z-20 animate-flight-glide-dark" style={{ left: '0%', transform: 'translateY(-50%)' }}>
              <div className="w-9 h-9 rounded-2xl bg-accent text-white flex items-center justify-center shadow-lg shadow-accent/40 border border-white/20 rotate-90">
                <Plane className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Destination Pin */}
          <div className="flex flex-col items-center text-center shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-accent/20 text-accent flex items-center justify-center border border-accent/30 shadow-lg shadow-accent/10">
              <MapPin className="w-6 h-6" />
            </div>
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider mt-2">Destination</span>
            <span className="font-heading font-bold text-sm text-white mt-1 max-w-[120px] truncate" title={destStr}>
              {destStr.split(',')[0]}
            </span>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-dark-light rounded-[24px] border border-white/5 overflow-hidden p-6 shadow-premium relative h-full flex flex-col justify-between">
      {/* Map Stats Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Compass className="w-5 h-5 text-secondary animate-spin" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Live Position System</span>
            <p className="text-sm font-heading font-bold text-white mt-0.5">GPS Tracking Activated</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-white/40 uppercase font-bold tracking-wider">Current Lat/Long</span>
          <p className="text-xs font-numbers font-medium text-secondary mt-0.5">
            {coords.current[0].toFixed(4)}° N, {coords.current[1].toFixed(4)}° E
          </p>
        </div>
      </div>

      {/* Simulated Vector Route Plotter */}
      <div className="relative flex-1 w-full min-h-[240px] bg-dark rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center p-4">
        {/* Radar grids */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />

        {/* Origin Node */}
        <div className="absolute left-10 md:left-20 flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary text-primary">
            <MapPin className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-heading font-bold text-white/80">{originStr.split(',')[0]}</span>
        </div>

        {/* Route Line Connector with pulsing dashes */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M 120 128 Q 250 80, 380 128"
            fill="none"
            stroke="#0057FF"
            strokeWidth="2"
            strokeDasharray="5 5"
            className="opacity-40"
          />
          {/* Active vehicle indicator */}
          <circle r="6" fill="#FF6B00" className="shadow-lg shadow-secondary/50">
            <animateMotion
              dur="6s"
              repeatCount="indefinite"
              path="M 120 128 Q 250 80, 380 128"
            />
          </circle>
        </svg>

        {/* Destination Node */}
        <div className="absolute right-10 md:right-20 flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center border border-accent text-accent">
            <MapPin className="w-4 h-4" />
          </div>
          <span className="text-[10px] font-heading font-bold text-white/80">{destStr.split(',')[0]}</span>
        </div>

        {/* Floating marker HUD representing current location */}
        <div className="absolute bottom-6 bg-dark/90 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-xl flex items-center gap-2 shadow-2xl">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-white">Current Node: {currentLoc}</span>
        </div>
      </div>

      {/* Map Footer status */}
      <p className="text-white/40 text-[10px] text-center mt-4">
        *Disclaimer: Live location feed updates based on international air-traffic transponder frequencies.
      </p>
    </div>
  );
}
