import React from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';

const AgentNode = ({ nodeId, label, icon, isActive, isCompleted }) => {
  const IconComponent = Icons[icon] || Icons.Cpu;

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`relative flex flex-col items-center justify-center p-4 min-w-[120px] rounded-2xl border-2 transition-all ${
        isActive 
          ? 'bg-blue-50 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
          : isCompleted 
            ? 'bg-emerald-50 border-emerald-500' 
            : 'bg-white border-slate-200'
      }`}
    >
      {/* Node Status Indicator */}
      <div className={`absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${
        isActive ? 'bg-blue-500' : isCompleted ? 'bg-emerald-500' : 'bg-slate-300'
      }`}>
        {isActive ? (
          <Icons.Loader2 size={10} className="text-white animate-spin" />
        ) : isCompleted ? (
          <Icons.Check size={10} className="text-white font-bold" />
        ) : (
          <div className="w-1.5 h-1.5 rounded-full bg-white" />
        )}
      </div>

      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
        isActive ? 'bg-blue-100 text-blue-600' : isCompleted ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'
      }`}>
        <IconComponent size={20} />
      </div>

      <span className={`text-[10px] font-black uppercase text-center ${
        isActive ? 'text-blue-700' : isCompleted ? 'text-emerald-700' : 'text-slate-500'
      }`}>
        {label}
      </span>
      
      {isActive && (
        <span className="text-[8px] font-bold text-blue-500 animate-pulse mt-1">Processing...</span>
      )}
    </motion.div>
  );
};

export default AgentNode;
