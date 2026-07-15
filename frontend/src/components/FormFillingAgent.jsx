import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Play, Pause, Hand, Check, Loader2, ArrowRight,
  Activity, Globe, Search, RefreshCw, Star, Settings, User
} from 'lucide-react';

const FormFillingAgent = ({ ingestionRegistry, onComplete, onLog }) => {
  // Resolve registry values dynamically with improved extraction
  const getFieldVal = (docTypes, fieldKeys, fallback) => {
    if (!ingestionRegistry) return fallback;
    const docTypeList = Array.isArray(docTypes) ? docTypes : [docTypes];
    const fieldKeyList = Array.isArray(fieldKeys) ? fieldKeys : [fieldKeys];
    
    for (const type of docTypeList) {
      for (const key of Object.keys(ingestionRegistry)) {
        if (key.toUpperCase().includes(type.toUpperCase())) {
          const doc = ingestionRegistry[key];
          const payload = doc.extractedPayload || doc;
          for (const fieldKey of fieldKeyList) {
            if (payload[fieldKey] !== undefined && payload[fieldKey] !== null && payload[fieldKey] !== '') {
              return String(payload[fieldKey]);
            }
          }
        }
      }
    }
    return fallback;
  };

  const todayStr = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY

  const targetData = {
    submissionDate: todayStr,
    policyNumber: getFieldVal(['POLICY'], ['policyId', 'POLICY_NUMBER', 'ID'], 'POL-001-22445566'),
    policyStartDate: '01/01/2024',
    policyEndDate: getFieldVal(['POLICY'], ['expiryDate', 'expiry', 'endDate'], '31/12/2026'),
    name: getFieldVal(['AADHAAR', 'PAN', 'POLICY', 'TPA'], ['name', 'FULL_NAME'], 'Arjun V. Malhotra'),
    dob: getFieldVal(['AADHAAR', 'PAN'], ['dob', 'DATE_OF_BIRTH'], '12/05/1988'),
    employeeId: getFieldVal(['TPA', 'FORM16'], ['tpaCode', 'MEMBER_ID', 'tpa_member_id'], 'USHI-9920-X1'),
    employmentStatus: 'Full-time',
    designation: getFieldVal(['INCOME', 'FORM16'], ['designation', 'role'], 'Principal System Architect'),
    contactNumber: '+91 99824 5101'
  };

  // State Management
  const [isPaused, setIsPaused] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [logs, setLogs] = useState([]);
  const [currentFocus, setCurrentFocus] = useState(null);
  
  // Field values state (for typing simulation and manual edit override)
  const [formFields, setFormFields] = useState({
    submissionDate: '',
    policyNumber: '',
    policyStartDate: '',
    policyEndDate: '',
    name: '',
    dob: '',
    employeeId: '',
    employmentStatus: '',
    designation: '',
    contactNumber: ''
  });

  const timelineSteps = [
    { type: 'log', text: 'Eval: Unknown - Browser just started' },
    { type: 'log', text: 'Memory: [Initialized]' },
    { type: 'log', text: 'Next goal: Go to the claim form URL' },
    { type: 'link', text: 'Navigate to https://d1senlqwz0h81.cloudfront.net/add-claim', url: 'https://d1senlqwz0h81.cloudfront.net/add-claim' },
    { type: 'step_marker', text: 'Step 2' },
    { type: 'log', text: 'Eval: Success - Navigated to the page' },
    { type: 'log', text: 'Memory: DOM elements loaded' },
    { type: 'log', text: 'Next goal: Fill the form with provided data' },
    
    // Fill steps with typing animation & log synchronization
    { type: 'fill', field: 'submissionDate', label: 'DATE OF SUBMISSION', val: targetData.submissionDate },
    { type: 'fill', field: 'policyNumber', label: 'POLICY NUMBER', val: targetData.policyNumber },
    { type: 'fill', field: 'policyStartDate', label: 'POLICY START DATE', val: targetData.policyStartDate },
    { type: 'fill', field: 'policyEndDate', label: 'POLICY END DATE', val: targetData.policyEndDate },
    { type: 'fill', field: 'name', label: 'NAME', val: targetData.name },
    { type: 'fill', field: 'dob', label: 'DATE OF BIRTH', val: targetData.dob },
    { type: 'fill', field: 'employeeId', label: 'EMPLOYEE ID', val: targetData.employeeId },
    { type: 'fill', field: 'employmentStatus', label: 'EMPLOYMENT STATUS', val: targetData.employmentStatus },
    { type: 'fill', field: 'designation', label: 'DESIGNATION', val: targetData.designation },
    { type: 'fill', field: 'contactNumber', label: 'CONTACT NUMBER', val: targetData.contactNumber },
    
    { type: 'done', text: 'Verification finished. Ready to transmit.' }
  ];

  const activeStepIdxRef = useRef(activeStepIdx);
  const isPausedRef = useRef(isPaused);
  const isManualRef = useRef(isManual);

  // Sync refs to avoid dependency re-triggering of the master loop
  useEffect(() => {
    activeStepIdxRef.current = activeStepIdx;
    isPausedRef.current = isPaused;
    isManualRef.current = isManual;
  }, [activeStepIdx, isPaused, isManual]);

  // Master Orchestrator Loop
  useEffect(() => {
    let timeoutId = null;

    const executeNextStep = () => {
      // Check boundaries and manual/paused overrides
      if (isPausedRef.current || isManualRef.current) return;
      
      const idx = activeStepIdxRef.current;
      if (idx >= timelineSteps.length) return;

      const step = timelineSteps[idx];

      if (step.type === 'log') {
        const entry = { text: step.text, type: 'info' };
        setLogs(prev => [...prev, entry]);
        if (onLog) onLog(entry);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 700);
      } 
      else if (step.type === 'link') {
        const entry = { text: step.text, type: 'link', url: step.url };
        setLogs(prev => [...prev, entry]);
        if (onLog) onLog({ text: `Navigate to ${step.url}`, type: 'info' });
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 700);
      } 
      else if (step.type === 'step_marker') {
        const entry = { text: step.text, type: 'marker' };
        setLogs(prev => [...prev, entry]);
        if (onLog) onLog({ text: `── ${step.text} ──`, type: 'marker' });
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 600);
      } 
      else if (step.type === 'fill') {
        setCurrentFocus(step.field);
        const startEntry = { text: `Evaluating field: ${step.label}...`, type: 'info' };
        setLogs(prev => [...prev, startEntry]);
        if (onLog) onLog(startEntry);

        // Fast character-by-character typing animation
        let charIdx = 0;
        const targetVal = step.val;
        
        const typeInterval = setInterval(() => {
          if (isPausedRef.current || isManualRef.current) {
            clearInterval(typeInterval);
            return;
          }

          setFormFields(prev => ({
            ...prev,
            [step.field]: targetVal.slice(0, charIdx + 1)
          }));
          charIdx++;

          if (charIdx >= targetVal.length) {
            clearInterval(typeInterval);
            const commitEntry = { id: idx, text: `Added '${targetVal}' into fields`, type: 'commit' };
            setLogs(prev => [
              ...prev.filter(l => l.text !== `Evaluating field: ${step.label}...`),
              commitEntry
            ]);
            if (onLog) onLog(commitEntry);
            setCurrentFocus(null);
            setActiveStepIdx(idx + 1);
            timeoutId = setTimeout(executeNextStep, 800);
          }
        }, 50); // fast realistic typing speed
      } 
      else if (step.type === 'done') {
        const doneEntry = { id: idx, text: step.text, type: 'commit' };
        setLogs(prev => [...prev, doneEntry]);
        if (onLog) onLog(doneEntry);
        setActiveStepIdx(idx + 1);
      }
    };

    // Kick-start graph simulation
    if (!isPaused && !isManual) {
      timeoutId = setTimeout(executeNextStep, 400);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isPaused, isManual, activeStepIdx]);

  // Log container ref for auto-scrolling
  const logContainerRef = useRef(null);
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const handleFieldChange = (field, val) => {
    setFormFields(prev => ({
      ...prev,
      [field]: val
    }));
  };

  return (
    <div className="bg-[#F7F9FC] border border-slate-200 rounded-3xl overflow-hidden shadow-lg mt-8 text-left">
      
      {/* Simulation Dashboard Main Area */}
      <div className="p-5 flex flex-col justify-between bg-[#F7F9FC]">
          
          {/* Mock Browser Container */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex-1 flex flex-col">
            
            {/* Browser Address Bar */}
            <div className="bg-slate-50 border-b border-slate-200/60 p-3 flex items-center justify-between gap-4">
              {/* Traffic light dots */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
              </div>
              
              {/* Browser control arrows */}
              <div className="flex items-center gap-2 shrink-0 text-slate-400">
                <span>←</span>
                <span>→</span>
                <span className="text-xs">⟳</span>
              </div>

              {/* URL Address Box */}
              <div className="flex-1 bg-white border border-slate-200/80 rounded-lg py-1 px-3 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <div className="flex items-center gap-1.5 truncate">
                  <Globe size={11} className="text-slate-400 shrink-0" />
                  <span className="truncate">d1senlqwz0h81.cloudfront.net/add-claim</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-slate-400">
                  <Star size={11} />
                  <Settings size={11} />
                  <User size={11} />
                </div>
              </div>
            </div>

            {/* Virtual Web Portal Screen */}
            <div className="p-6 overflow-y-auto max-h-[380px] space-y-6">
              
              {/* Portal Header - Claim Portal Verification System (CQURE brand removed) */}
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-100">
                  <Shield size={16} />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 tracking-tight">Claim Portal Verification System</span>
                </div>
              </div>

              {/* Claim Description block */}
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-slate-800">Add New Claim</h4>
                <p className="text-[10px] text-slate-400 font-medium">Complete the form below to register a new insurance claim into the system.</p>
              </div>

              {/* Form Input Grid */}
              <form onSubmit={(e) => e.preventDefault()} className="space-y-5">
                
                {/* 1. Application Details Group */}
                <div className="space-y-3.5">
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                    Application Details
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {/* Submission date */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        DATE OF SUBMISSION
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.submissionDate}
                        onChange={(e) => handleFieldChange('submissionDate', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'submissionDate' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="DD/MM/YYYY"
                      />
                    </div>

                    {/* Policy ID */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        POLICY NUMBER
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.policyNumber}
                        onChange={(e) => handleFieldChange('policyNumber', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'policyNumber' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="Enter Policy ID"
                      />
                    </div>

                    {/* Start Date */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        POLICY START DATE
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.policyStartDate}
                        onChange={(e) => handleFieldChange('policyStartDate', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'policyStartDate' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="mm/dd/yyyy"
                      />
                    </div>

                    {/* End Date */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        POLICY END DATE
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.policyEndDate}
                        onChange={(e) => handleFieldChange('policyEndDate', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'policyEndDate' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="mm/dd/yyyy"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Claimant Details Group */}
                <div className="space-y-3.5">
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1">
                    Claimant Details
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        NAME
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'name' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="Enter full name"
                      />
                    </div>

                    {/* DOB */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        DATE OF BIRTH
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.dob}
                        onChange={(e) => handleFieldChange('dob', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'dob' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="DD/MM/YYYY"
                      />
                    </div>

                    {/* Employee ID */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        EMPLOYEE ID
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.employeeId}
                        onChange={(e) => handleFieldChange('employeeId', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'employeeId' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="EMP-XXXXX"
                      />
                    </div>

                    {/* Employment status */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        EMPLOYMENT STATUS
                      </label>
                      <select 
                        disabled={!isManual}
                        value={formFields.employmentStatus}
                        onChange={(e) => handleFieldChange('employmentStatus', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border border-slate-200/80 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-500 transition-all ${
                          currentFocus === 'employmentStatus' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80'
                        }`}
                      >
                        <option value="">Select Status</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>

                    {/* Designation */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        DESIGNATION
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.designation}
                        onChange={(e) => handleFieldChange('designation', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'designation' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="Position title"
                      />
                    </div>

                    {/* Contact Number */}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">
                        CONTACT NUMBER
                      </label>
                      <input 
                        type="text"
                        disabled={!isManual}
                        value={formFields.contactNumber}
                        onChange={(e) => handleFieldChange('contactNumber', e.target.value)}
                        className={`w-full p-2.5 bg-slate-50 border rounded-lg text-xs font-semibold focus:outline-none transition-all ${
                          currentFocus === 'contactNumber' 
                            ? 'border-blue-500 ring-2 ring-blue-100 bg-blue-50/20' 
                            : 'border-slate-200/80 focus:border-blue-500'
                        }`}
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>
                </div>

              </form>
            </div>
          </div>

          {/* Bottom Status bar & controls */}
          <div className="mt-4 pt-3 flex items-center justify-between flex-wrap gap-4 font-sans">
            
            {/* Live Indicator */}
            <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Live Browser Stream
              </span>
              <span>Latency: 42ms</span>
            </div>

            {/* Controller Buttons */}
            <div className="flex items-center gap-2">
              
              <button 
                onClick={() => {
                  if (isManual) {
                    setIsManual(false);
                  } else {
                    setIsPaused(!isPaused);
                  }
                }}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm bg-white"
              >
                {isPaused || isManual ? (
                  <>
                    <Play size={12} className="text-blue-600 fill-blue-600" />
                    Resume Agent
                  </>
                ) : (
                  <>
                    <Pause size={12} className="text-slate-500" />
                    Pause Agent
                  </>
                )}
              </button>

              <button 
                onClick={() => {
                  setIsManual(!isManual);
                  if (!isManual) {
                    setIsPaused(true);
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
                  isManual 
                    ? 'bg-amber-500 text-white shadow-amber-100 hover:bg-amber-600' 
                    : 'bg-blue-600 text-white shadow-blue-100 hover:bg-blue-700'
                }`}
              >
                <Hand size={12} />
                {isManual ? 'Release Control' : 'Take Control'}
              </button>

              {/* Complete and Submit action button */}
              {(activeStepIdx >= timelineSteps.length || isManual) && (
                <motion.button 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onClick={onComplete}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-emerald-100"
                >
                  Confirm & Submit
                  <ArrowRight size={12} />
                </motion.button>
              )}

            </div>

          </div>

      </div>

    </div>
  );
};

export default FormFillingAgent;
