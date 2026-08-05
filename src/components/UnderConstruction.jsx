"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, Mail, MessageSquare, Send, CheckCircle, 
  ShieldAlert, Globe, Lock, HelpCircle, ArrowRight
} from 'lucide-react';
import { BRAND_NAME, CONTACT_INFO, COUNTRIES } from '@/constants';
import Link from 'next/link';

const inquirySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  email: z.string().email("Invalid email address"),
  country: z.string().min(2, "Select destination country"),
  message: z.string().min(10, "Please detail your package details"),
  captcha: z.string().min(1, "Solve the verification"),
});

export default function UnderConstruction() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [captchaChallenge, setCaptchaChallenge] = useState({ num1: 0, num2: 0 });
  const [statusIndex, setStatusIndex] = useState(0);

  const statusMessages = [
    "Optimizing global shipping networks...",
    "Syncing customs clearance APIs...",
    "Upgrading real-time tracking servers...",
    "Calibrating warehouse sorting systems...",
    "Polishing customer console interfaces..."
  ];

  const generateCaptcha = () => {
    const n1 = Math.floor(Math.random() * 9) + 1;
    const n2 = Math.floor(Math.random() * 9) + 1;
    setCaptchaChallenge({ num1: n1, num2: n2 });
  };

  useEffect(() => {
    generateCaptcha();
    
    // Cycle status messages
    const interval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % statusMessages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      country: "",
      message: "",
      captcha: "",
    }
  });

  const onSubmit = async (data) => {
    const expectedAnswer = captchaChallenge.num1 + captchaChallenge.num2;
    if (parseInt(data.captcha) !== expectedAnswer) {
      setError("Incorrect security answer. Please try again.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email,
          country: data.country,
          service: "Urgent Maintenance Inquiry",
          message: data.message,
          num1: captchaChallenge.num1,
          num2: captchaChallenge.num2,
          captchaAnswer: data.captcha
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit inquiry');
      }

      setSuccess(true);
      reset();
      generateCaptcha();
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err.message || "Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080C] text-white flex flex-col justify-between relative overflow-hidden font-sans select-none selection:bg-secondary selection:text-white">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-secondary/15 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 w-full z-30 bg-[#08080C]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div className="bg-white/95 backdrop-blur-md px-5 py-3 rounded-2xl flex items-center justify-center shadow-xl shadow-black/20 border border-white/30 transition-transform hover:scale-[1.02] duration-300">
            <img 
              src="/veer-international-logo.png" 
              alt="VEER International Logo" 
              className="h-12 sm:h-16 w-auto object-contain"
            />
          </div>

          <a 
            href={`https://wa.me/${CONTACT_INFO.whatsapp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#25D366]/10 border border-[#25D366]/20 hover:bg-[#25D366]/20 text-[#25D366] text-xs font-bold transition-all duration-300 shadow-md shadow-emerald-500/5 hover:-translate-y-0.5"
          >
            <MessageSquare size={14} />
            <span>WhatsApp Support</span>
          </a>
        </div>
      </header>

      {/* Main Grid Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Info Column */}
        <div className="lg:col-span-6 space-y-8 flex flex-col items-center lg:items-start text-center lg:text-left">
          
          {/* Animated Status Tag */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-secondary">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span>Calibrating Cargo Routes</span>
          </div>

          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight">
              We're Optimizing Our <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-400 to-secondary">
                Logistics Console
              </span>
            </h1>
            <p className="text-white/60 text-sm sm:text-base max-w-lg leading-relaxed mx-auto lg:mx-0">
              VEER International is upgrading its systems to deliver even faster global courier and cargo handling. We'll be live again very soon.
            </p>
          </div>

          {/* Logistics Animation Container */}
          <div className="relative w-72 h-72 flex items-center justify-center">
            {/* Global Rotating Ring */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="absolute w-64 h-64 border border-dashed border-primary/20 rounded-full"
            />
            {/* Secondary Opposite Ring */}
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
              className="absolute w-48 h-48 border border-dashed border-secondary/15 rounded-full"
            />

            {/* Pulsing center globe/shield */}
            <div className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-primary/10 to-secondary/10 flex items-center justify-center border border-white/5 backdrop-blur-md shadow-2xl">
              <Globe size={48} className="text-primary animate-pulse" />
            </div>

            {/* Floating parcel icons */}
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
              className="absolute top-8 right-12 w-10 h-10 rounded-xl bg-[#121217] border border-white/10 flex items-center justify-center text-secondary shadow-lg shadow-orange-500/5"
            >
              <Globe size={18} />
            </motion.div>

            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
              className="absolute bottom-8 left-12 w-10 h-10 rounded-xl bg-[#121217] border border-white/10 flex items-center justify-center text-primary shadow-lg shadow-blue-500/5"
            >
              <Phone size={18} />
            </motion.div>
          </div>

          {/* Dynamic Progress indicator */}
          <div className="w-full max-w-md space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold px-1 text-white/50">
              <div className="h-5 flex items-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={statusIndex}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="text-primary"
                  >
                    {statusMessages[statusIndex]}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-secondary">94% Done</span>
            </div>
            <div className="w-full h-2 bg-white/5 border border-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full w-[94%]" />
            </div>
          </div>

        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-6">
          <div className="bg-[#121217] border border-white/5 rounded-card p-6 md:p-8 shadow-2xl relative">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-secondary rounded-t-card" />
            
            <div className="mb-6 space-y-1">
              <h2 className="text-xl font-bold text-white">Need an Urgent Booking?</h2>
              <p className="text-xs text-white/40 leading-relaxed">
                Submit your parcel or cargo details below. Our Ahmedabad headquarters remains fully operational to dispatch shipments manually.
              </p>
            </div>

            {success && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-6 p-4 bg-success/5 border border-success/20 rounded-xl text-success text-xs flex gap-2"
              >
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Thank you! Your shipping query was received. Our team will contact you.</span>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-6 p-4 bg-error/5 border border-error/20 rounded-xl text-error text-xs flex gap-2"
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Your Name</label>
                  <input
                    type="text"
                    placeholder="Enter name"
                    {...register("name")}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all duration-200"
                  />
                  {errors.name && <span className="text-[10px] text-error">{errors.name.message}</span>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    placeholder="Enter phone"
                    {...register("phone")}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all duration-200"
                  />
                  {errors.phone && <span className="text-[10px] text-error">{errors.phone.message}</span>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    {...register("email")}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all duration-200"
                  />
                  {errors.email && <span className="text-[10px] text-error">{errors.email.message}</span>}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Destination Country</label>
                  <select
                    {...register("country")}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-primary transition-all duration-200"
                  >
                    <option value="" className="bg-[#121217]">Select country...</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.name} className="bg-[#121217]">
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                  {errors.country && <span className="text-[10px] text-error">{errors.country.message}</span>}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-wider">Package Details & Weight</label>
                <textarea
                  rows="3"
                  placeholder="Tell us what you are shipping (documents, medicines, commercial freight, student luggage)..."
                  {...register("message")}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white placeholder-white/20 focus:outline-none focus:border-primary transition-all duration-200 resize-none"
                />
                {errors.message && <span className="text-[10px] text-error">{errors.message.message}</span>}
              </div>

              {/* Captcha */}
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                  Security Check
                </span>
                <div className="flex items-center gap-3">
                  <div className="bg-primary/20 text-primary border border-primary/20 px-3 py-2 rounded-lg text-xs font-bold select-none shrink-0">
                    {captchaChallenge.num1} + {captchaChallenge.num2} = ?
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      placeholder="Solve math challenge"
                      {...register("captcha")}
                      className="w-full bg-white/5 border border-white/10 rounded-lg py-2 px-3 text-xs text-white placeholder-white/25 focus:outline-none focus:border-primary transition-all duration-200"
                    />
                  </div>
                </div>
                {errors.captcha && <span className="text-[10px] text-error block">{errors.captcha.message}</span>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary-dark hover:to-secondary-dark text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all duration-300 shadow-md shadow-primary/10 hover:shadow-primary/20"
              >
                {loading ? "Submitting Inquiry..." : "Submit Shipping Request"}
                <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/40 relative z-10">
        <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
        
        {/* Contact Links */}
        <div className="flex items-center gap-6">
          <a href={`tel:${CONTACT_INFO.phone}`} className="hover:text-white transition-colors flex items-center gap-1">
            <Phone size={12} />
            <span>{CONTACT_INFO.phone}</span>
          </a>
          <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-white transition-colors flex items-center gap-1">
            <Mail size={12} />
            <span>{CONTACT_INFO.email}</span>
          </a>
        </div>

        {/* Subtle Admin Door */}
        <Link 
          href="/veeradmin" 
          className="p-2 text-white/10 hover:text-white/30 transition-all rounded-lg"
          title="Admin Login"
        >
          <Lock size={12} />
        </Link>
      </footer>
    </div>
  );
}
