import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, RefreshCw, Layers, CheckCircle2, Circle, 
  Play, Pause, Upload, Loader2, Sparkles, Activity, 
  Cpu, FileText, Database, Settings, ArrowRight, UserCheck
} from 'lucide-react';

const CaseSetup = ({ onViewChange }) => {
  const [progress, setProgress] = useState(84);
  const [isProcessing, setIsProcessing] = useState(true);
  const [simulatedTime, setSimulatedTime] = useState(new Date().toLocaleTimeString());

  // Handle progress animation
  useEffect(() => {
    let interval;
    if (isProcessing) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            return 84; // Reset to loop the demo
          }
          return prev + 1;
        });
      }, 800);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  // Update clock/latency indicator
  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const steps = [
    { id: 1, label: 'Case Setup', status: 'active', desc: 'Document ingestion' },
    { id: 2, label: 'Entity Mapping', status: 'pending', desc: 'Extract identities' },
    { id: 3, label: 'Policy Analysis', status: 'pending', desc: 'Coverage limits audit' },
    { id: 4, label: 'Fraud Detection', status: 'pending', desc: 'Biometric & pattern scan' }
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC] font-sans antialiased text-slate-800">
      
      {/* 1ï¸âƒ£ TOP NAVBAR */}
      <nav className="sticky top-0 z-50 w-full bg-white border-b border-slate-200/80 px-6 py-3 shadow-sm">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          
          {/* Logo Section */}
          <div 
            onClick={() => onViewChange('landing')}
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-all"
          >
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-200">
              <Shield size={19} fill="currentColor" fillOpacity={0.2} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900 font-sans">
              ClaimLens<span className="text-blue-600">AI</span>
            </span>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/40">
            <button 
              onClick={() => onViewChange('dashboard')}
              className="px-5 py-2 text-sm font-semibold transition-all rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/40"
            >
              Dashboard
            </button>
            <button 
              onClick={() => onViewChange('case_setup')}
              className="px-5 py-2 text-sm font-bold transition-all rounded-lg text-blue-600 bg-white shadow-sm border border-slate-200/20 flex items-center gap-2"
            >
              Workflow Setup
              <span className="text-[9px] px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded-full font-bold uppercase tracking-wider border border-blue-100 animate-pulse">
                BETA
              </span>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setProgress(84);
                setIsProcessing(true);
              }}
              className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl transition-all text-slate-500 bg-white shadow-sm flex items-center justify-center"
              title="Refresh Pipeline Status"
            >
              <RefreshCw size={16} className={isProcessing ? "animate-spin" : ""} />
            </button>
            
            <div className="h-6 w-[1px] bg-slate-200" />

            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <div className="text-xs font-bold text-slate-900 leading-none">Anjali Raikwar</div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mt-1">Admin (TPA)</div>
              </div>
              <div className="w-9 h-9 rounded-full border-2 border-white shadow-sm overflow-hidden flex items-center justify-center">
                <img 
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Anjali" 
                  alt="Avatar" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

        </div>
      </nav>

      {/* Main Grid Wrapper */}
      <div className="max-w-[1600px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* 2ï¸âƒ£ LEFT SIDEBAR (Workflow Steps) */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-white border border-slate-200/70 rounded-2xl p-5 shadow-sm space-y-6">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">
                PROCESSING DATA
              </span>
              
              {/* Stepper Steps */}
              <div className="space-y-4">
                {steps.map((step) => {
                  const isActive = step.status === 'active';
                  return (
                    <div 
                      key={step.id} 
                      className={`flex items-start gap-3.5 p-3 rounded-xl transition-all ${
                        isActive 
                          ? 'bg-blue-50/50 border border-blue-100/50' 
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      <div className="mt-0.5">
                        {isActive ? (
                          <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white ring-4 ring-blue-100">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center bg-white">
                            <Circle size={8} className="text-slate-300 fill-slate-300" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className={`text-xs font-bold ${isActive ? 'text-blue-600' : 'text-slate-700'}`}>
                          {step.label}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">{step.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                  Workflow Navigation
                </span>
                <span className="text-[11px] font-bold text-slate-700 block mt-1">
                  11/11 Document Ingestion Completed
                </span>
              </div>
              <div>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                  Current Claim Process
                </span>
                <span className="text-[11px] font-bold text-slate-700 block mt-1">
                  Cashless Authorization Flow
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* 3ï¸âƒ£ MAIN CONTENT AREA */}
        <main className="lg:col-span-6 space-y-6">
          
          {/* Header Title */}
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Case Setup</h1>
              <p className="text-xs text-slate-500 mt-1 font-medium">Initializing automated claim analysis environment</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 border border-blue-100 rounded-xl text-xs font-bold">
              <Sparkles size={12} className="animate-pulse" /> AI Optimization Active
            </span>
          </div>

          {/* ðŸ”¹ PROCESSING CARD (Top Highlight) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            <div className="flex items-start gap-4">
              <div className={`w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-sm ${isProcessing ? 'animate-pulse' : ''}`}>
                {isProcessing ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Pause size={20} />
                )}
              </div>
              
              <div className="flex-1 min-w-0 space-y-1">
                <h3 className="text-sm font-bold text-slate-900">
                  {isProcessing ? 'Extracting information from documents for case creation...' : 'Extraction processing paused'}
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  Processing: <span className="font-semibold text-slate-600">Document_0821_Final.pdf</span> â€¢ {progress}% complete
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-5 space-y-2">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-blue-600 h-2 rounded-full"
                  initial={{ width: '84%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeInOut" }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <span>Ingestion Layer</span>
                <span>{progress}% Loaded</span>
              </div>
            </div>
          </div>

          {/* ðŸ”¹ THREE INFO CARDS (Grid - 3 columns) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Claim Identification */}
            <div className="bg-white border border-slate-200/70 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Identity matching
                </span>
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
                  <UserCheck size={14} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700">Claim Identification</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">Verifying user details against insurance registry database.</p>
              </div>
              {/* Skeleton placeholder */}
              <div className="space-y-2 pt-2">
                <div className="h-1.5 bg-slate-100 rounded-full w-full animate-pulse" />
                <div className="h-1.5 bg-slate-100 rounded-full w-5/6 animate-pulse" />
              </div>
            </div>

            {/* Card 2: Entity Mapping */}
            <div className="bg-white border border-slate-200/70 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Relation Graph
                </span>
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
                  <Database size={14} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700">Entity Mapping</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">Mapping TPA sponsor profiles with network clinical codes.</p>
              </div>
              {/* Progress placeholder */}
              <div className="pt-2 flex items-center gap-2">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-1.5 rounded-full w-2/3" />
                </div>
                <span className="text-[9px] font-extrabold text-blue-600 whitespace-nowrap">68%</span>
              </div>
            </div>

            {/* Card 3: Policy Analysis */}
            <div className="bg-white border border-slate-200/70 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition-all hover:shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  Ceiling Check
                </span>
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm">
                  <Cpu size={14} />
                </div>
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-700">Policy Analysis</h4>
                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">Parsing coverage boundaries and financial caps instantly.</p>
              </div>
              {/* Skeleton placeholder */}
              <div className="space-y-2 pt-2">
                <div className="h-1.5 bg-slate-100 rounded-full w-full animate-pulse" />
                <div className="h-1.5 bg-slate-100 rounded-full w-2/3 animate-pulse" />
              </div>
            </div>

          </div>

          {/* ðŸ”¹ RAW EXTRACTION FEED (Table/List) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Raw Extraction Feed</h3>
              <button 
                onClick={() => onViewChange('dashboard')}
                className="text-[10px] font-black uppercase text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
              >
                View All Documents <ArrowRight size={10} strokeWidth={3} />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              
              {/* Item 1 */}
              <div className="py-3.5 flex items-center justify-between group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <FileText size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">Incident_Photo_01.jpg</div>
                    <span className="text-[9px] text-slate-400 font-semibold uppercase">JPEG Image File</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold border border-blue-100">
                  ANALYZED
                </span>
              </div>

              {/* Item 2 */}
              <div className="py-3.5 flex items-center justify-between group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <FileText size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">Police_Report_NY_292.pdf</div>
                    <span className="text-[9px] text-slate-400 font-semibold uppercase">Portable Document Format</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 min-w-[120px] justify-end">
                  <div className="w-20 bg-slate-100 h-1 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-1 rounded-full w-[65%]" />
                  </div>
                  <span className="text-[9px] font-black text-slate-500">65%</span>
                </div>
              </div>

              {/* Item 3 */}
              <div className="py-3.5 flex items-center justify-between group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 shrink-0 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <FileText size={15} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800 truncate">Medical_Invoice_Kaiser.pdf</div>
                    <span className="text-[9px] text-slate-400 font-semibold uppercase">Portable Document Format</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 text-slate-500 rounded-full text-[10px] font-bold border border-slate-200">
                  QUEUED
                </span>
              </div>

            </div>
          </div>

        </main>

        {/* 4ï¸âƒ£ RIGHT SIDEBAR */}
        <aside className="lg:col-span-3 space-y-6">
          
          {/* ðŸ”¹ SYSTEM HEALTH CARD */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-xl space-y-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full translate-x-8 -translate-y-8 -z-0 group-hover:scale-110 transition-transform" />
            
            <div className="relative z-10 flex items-center justify-between">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                SYSTEM HEALTH
              </span>
              <Activity size={14} className="text-emerald-500 animate-pulse" />
            </div>

            <div className="relative z-10 space-y-1">
              <div className="text-4xl font-extrabold tracking-tight text-white">99.8%</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Operational Integrity</div>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
              <div>
                <span className="text-[9px] text-slate-500 font-bold block">STATUS</span>
                <span className="font-bold text-emerald-400">Stable</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-bold block">LATENCY</span>
                <span className="font-bold text-slate-300">12ms</span>
              </div>
            </div>
          </div>

          {/* ðŸ”¹ QUICK ACTIONS CARD */}
          <div className="bg-white border border-slate-200/70 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
              QUICK ACTIONS
            </span>

            <div className="space-y-3">
              <button 
                onClick={() => setIsProcessing(!isProcessing)}
                className="w-full flex items-center justify-center gap-2 py-3 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                {isProcessing ? (
                  <>
                    <Pause size={14} className="text-slate-500" />
                    Pause Processing
                  </>
                ) : (
                  <>
                    <Play size={14} className="text-blue-600 fill-blue-600" />
                    Resume Processing
                  </>
                )}
              </button>

              <button 
                onClick={() => alert("Manual upload wizard initiated. Select your file to queue it in the ingestion stack.")}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-100"
              >
                <Upload size={14} />
                Upload Manual
              </button>
            </div>
          </div>

        </aside>

      </div>
    </div>
  );
};

export default CaseSetup;
