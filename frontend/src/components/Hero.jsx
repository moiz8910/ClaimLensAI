import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ArrowRight } from 'lucide-react';

const Hero = ({ onViewChange }) => {
  return (
    <section className="relative pt-20 pb-32 overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-slate-50 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-trust-blue text-xs font-bold uppercase tracking-wider mb-6">
            <Zap size={14} fill="currentColor" />
            AI-Powered Claims Orchestration
          </span>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-midnight-navy mb-6 leading-[1.1]">
            Insurance Claims,<br />
            <span className="text-trust-blue">Reimagined with AI.</span>
          </h1>

          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <button 
              onClick={() => onViewChange && onViewChange('create_claim')}
              className="btn-primary flex items-center gap-2 group"
            >
              Claims
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => onViewChange && onViewChange('dashboard')}
              className="btn-outline"
            >
              View Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
