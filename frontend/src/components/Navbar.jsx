import React from 'react';
import { Shield, Bell, HelpCircle, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';

const Navbar = ({ currentView, onViewChange, onLogout }) => {
  return (
    <nav className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 border-b border-slate-100 px-8">
      <div className="max-w-[1440px] mx-auto h-16 flex items-center justify-between">
        {/* Left Section */}
        <div 
          onClick={() => onViewChange && onViewChange('landing')}
          className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-all"
        >
          <div className="w-8 h-8 bg-trust-blue rounded-lg flex items-center justify-center text-white shadow-sm shadow-blue-200">
            <Shield size={18} fill="currentColor" fillOpacity={0.2} />
          </div>
          <span className="text-xl font-semibold tracking-tight text-midnight-navy font-['Inter']">ClaimLensAI</span>
        </div>
        
        {/* Center Section - Navigation Group */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
          <button 
            onClick={() => onViewChange && onViewChange('dashboard')}
            className={`px-5 py-2 text-sm transition-all rounded-lg ${
              currentView === 'dashboard'
                ? 'font-bold text-trust-blue bg-white shadow-sm border border-slate-100'
                : 'font-medium text-slate-500 hover:text-midnight-navy hover:bg-white/50'
            }`}
          >
            Dashboard
          </button>
          
          <button 
            onClick={() => onViewChange && onViewChange('create_claim')}
            className={`px-5 py-2 text-sm transition-all rounded-lg ${
              currentView === 'create_claim'
                ? 'font-bold text-trust-blue bg-white shadow-sm border border-slate-100'
                : 'font-medium text-slate-500 hover:text-midnight-navy hover:bg-white/50'
            }`}
          >
            Claims
          </button>
          
          <button 
            onClick={() => onViewChange && onViewChange('case_setup')}
            className={`px-5 py-2 text-sm transition-all rounded-lg flex items-center gap-2 ${
              currentView === 'case_setup'
                ? 'font-bold text-trust-blue bg-white shadow-sm border border-slate-100'
                : 'font-medium text-slate-500 hover:text-midnight-navy hover:bg-white/50'
            }`}
          >
            Workflow Setup
            <span className="text-[10px] px-1.5 py-0.5 bg-blue-50 text-trust-blue rounded-full font-bold uppercase tracking-wider border border-blue-100">
              Beta
            </span>
          </button>
        </div>
        
        {/* Right Section - Utility Cluster */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-midnight-navy hover:bg-slate-50 rounded-full transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full" />
            </button>
            <button className="p-2 text-slate-400 hover:text-midnight-navy hover:bg-slate-50 rounded-full transition-all">
              <HelpCircle size={20} />
            </button>
          </div>
          
          <div className="h-8 w-[1px] bg-slate-200 mx-1" />
          
          <button className="flex items-center gap-3 group">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold text-midnight-navy leading-none">Anjali Raikwar</div>
              <div className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mt-1">Admin (TPA)</div>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center group-hover:border-trust-blue transition-all">
              <img 
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Anjali" 
                alt="Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
          </button>

          <div className="h-8 w-[1px] bg-slate-200 mx-1 hidden sm:block" />

          <button 
            onClick={onLogout}
            title="Logout"
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
