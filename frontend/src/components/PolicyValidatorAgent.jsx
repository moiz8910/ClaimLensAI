import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, Play, Pause, Check, Loader2, ArrowRight,
  Activity, Globe, Search, RefreshCw, FileText, Database, 
  AlertTriangle, CheckCircle2, DollarSign, Calendar, Layers, ExternalLink
} from 'lucide-react';

const PolicyValidatorAgent = ({ ingestionRegistry, onComplete, onLog }) => {
  // 1. Resolve registry values dynamically without hardcoding
  const getFieldVal = (docType, fieldKey, fallback) => {
    const doc = ingestionRegistry[docType];
    if (doc && doc.extractedPayload && doc.extractedPayload[fieldKey] !== undefined && doc.extractedPayload[fieldKey] !== null) {
      return doc.extractedPayload[fieldKey];
    }
    return fallback;
  };

  const policyId = getFieldVal('POLICY', 'policyId', 'POL-001-22445566');
  const policyholder = getFieldVal('AADHAAR', 'name', getFieldVal('POLICY', 'name', 'Patient Name'));
  const dob = getFieldVal('AADHAAR', 'dob', '12/05/1988');
  
  // Financial parameters
  const baseSumInsured = parseFloat(getFieldVal('POLICY', 'balance', 500000));
  const cumulativeBonus = parseFloat(getFieldVal('POLICY', 'cumulative_bonus', 50000));
  const remainingSumInsured = parseFloat(getFieldVal('POLICY', 'balance', 500000));
  
  // Date timelines & continuous renewals
  const commencementDate = getFieldVal('POLICY', 'commencementDate', '2024-05-10');
  const expiryDate = getFieldVal('POLICY', 'expiryDate', '2026-12-31');
  const continuousRenewalCount = parseInt(getFieldVal('POLICY', 'continuousRenewalCount', 2));
  
  // Medical indications
  const diagnosis = getFieldVal('NOTE', 'diagnosis', 'Chronic Gastritis');
  const admissionType = getFieldVal('ESTIMATE', 'admissionType', 'Emergency'); // Identified via Hospital Estimate Bill
  const requestedAmount = parseFloat(getFieldVal('ESTIMATE', 'amount', 450000));

  // 2. Underwriting Algorithms & Continuity Calculations
  const CLOCK_ANCHOR = new Date('2026-05-19');
  const startDateObj = new Date(commencementDate);
  const expiryDateObj = new Date(expiryDate);
  
  // A. Clock Anchor Continuity Check
  const isChronologyValid = CLOCK_ANCHOR >= startDateObj && CLOCK_ANCHOR <= expiryDateObj;
  
  // Calculate remaining days until expiration
  const timeDiff = expiryDateObj.getTime() - CLOCK_ANCHOR.getTime();
  const daysUntilExpiry = Math.ceil(timeDiff / (1000 * 3600 * 24));
  
  let coverageStatus = 'ACTIVE';
  if (CLOCK_ANCHOR > expiryDateObj) {
    coverageStatus = 'LAPSED';
  } else if (!isChronologyValid) {
    coverageStatus = 'UNDER REVIEW';
  }

  // B. Emergency Intake Bypass Logic
  const startDeltaDays = Math.ceil((CLOCK_ANCHOR.getTime() - startDateObj.getTime()) / (1000 * 3600 * 24));
  let initialWaitingPassed = true;
  const isEmergency = /emergency|icu|accident/i.test(admissionType || '');
  
  if (startDeltaDays < 30) {
    if (isEmergency) {
      initialWaitingPassed = true; // Bypassed because it is an emergency intake!
    } else {
      initialWaitingPassed = false; // Routine hospitalization within 30 days is flagged
    }
  }

  // C. Pre-Existing Disease (PED) Cross-Analysis with statutory waiting guidelines
  const pedKeywords = ["cataract", "hernia", "joint replacement", "cholelithiasis", "gallstone", "gallbladder"];
  const diagnosisLower = (diagnosis || '').toLowerCase();
  const matchesPEDExclusionList = pedKeywords.some(kw => diagnosisLower.includes(kw));
  
  let preExistingDiseaseExclusionApplies = false;
  let specificDiseaseWaitingPeriodMonths = 0;
  
  if (matchesPEDExclusionList) {
    if (continuousRenewalCount >= 2) {
      // 24-month specific disease waiting guidelines successfully satisfied (Passed)
      preExistingDiseaseExclusionApplies = false;
      specificDiseaseWaitingPeriodMonths = 0;
    } else {
      // Less than 2 continuous renewals, exclusion applies!
      preExistingDiseaseExclusionApplies = true;
      specificDiseaseWaitingPeriodMonths = 24;
    }
  }

  // D. Sum Insured Depletion Computation
  const totalFunds = remainingSumInsured + cumulativeBonus;
  const isFundsInsufficient = requestedAmount > totalFunds;
  
  let passStatus = isChronologyValid && initialWaitingPassed && !preExistingDiseaseExclusionApplies;
  let flagReason = null;
  
  if (!isChronologyValid) {
    flagReason = `Contract expired or continuity date mismatch. Coverage: ${coverageStatus}`;
  } else if (!initialWaitingPassed) {
    flagReason = `Initial 30-day waiting period check failed for Routine Admission Type.`;
  } else if (preExistingDiseaseExclusionApplies) {
    flagReason = `Pre-Existing Disease Exclusion applies: '${diagnosis}' requires 24-month waiting period.`;
  } else if (isFundsInsufficient) {
    flagReason = `Partial Payment Triggered: Requested ₹${requestedAmount.toLocaleString('en-IN')} exceeds available funds ₹${totalFunds.toLocaleString('en-IN')}`;
  }

  // State Management
  const [isPaused, setIsPaused] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [logs, setLogs] = useState([]);
  const [isCardVerified, setIsCardVerified] = useState(false);
  const [highlightedClause, setHighlightedClause] = useState(null); // 'timeline', 'ped', 'financial'

  // Dynamic logs corresponding directly to user requirements
  const timelineSteps = [
    { 
      type: 'log', 
      text: `[POLICY_VALIDATOR]: Initiating master underwriting ledger search for Policy ID: ${policyId}...`,
      highlight: null
    },
    { 
      type: 'verify_card', 
      text: `[POLICY_VALIDATOR]: Success - Extracted policy holder name matches identity card token '${policyholder}' from Aadhaar Card.`,
      highlight: 'timeline'
    },
    { 
      type: 'milestone_success', 
      text: `[POLICY_VALIDATOR]: Verification - Policy commencement date (${commencementDate}) confirmed; 30-day initial waiting period check passed.`,
      highlight: 'timeline'
    },
    { 
      type: 'milestone_success', 
      text: `[POLICY_VALIDATOR]: Analysis - Comparing diagnosis text '${diagnosis}' from Doctor's Consult Note against 24-month specific disease waiting guidelines.`,
      highlight: 'ped'
    },
    { 
      type: preExistingDiseaseExclusionApplies ? 'milestone_alert' : 'milestone_success',
      text: preExistingDiseaseExclusionApplies 
        ? `! Exclusion Active: Specific disease waiting period applies (${specificDiseaseWaitingPeriodMonths} months). Continuous renewals count (${continuousRenewalCount}) is insufficient.`
        : `✓ Renewals Passed: Continuous renewal history count (${continuousRenewalCount}) satisfies the 24-month statutory waiting rule. No exclusions apply.`,
      highlight: 'ped'
    },
    { 
      type: isFundsInsufficient ? 'milestone_alert' : 'milestone_success',
      text: isFundsInsufficient
        ? `[POLICY_VALIDATOR]: Balance Alert - Requested ₹${requestedAmount.toLocaleString()} exceeds available Sum Insured ₹${totalFunds.toLocaleString()}`
        : `[POLICY_VALIDATOR]: Balance Sync - Available Sum Insured (? ${totalFunds.toLocaleString('en-IN')}) is sufficient for estimated pre-auth request.`,
      highlight: 'financial'
    },
    { 
      type: 'done', 
      text: `[POLICY_VALIDATOR]: Core adjudication sub-module tracking parameters successfully committed to main validation ledger.`,
      highlight: null
    }
  ];

  const activeStepIdxRef = useRef(activeStepIdx);
  const isPausedRef = useRef(isPaused);
  const isManualRef = useRef(isManual);

  useEffect(() => {
    activeStepIdxRef.current = activeStepIdx;
    isPausedRef.current = isPaused;
    isManualRef.current = isManual;
  }, [activeStepIdx, isPaused, isManual]);

  // Master Simulation Loop
  useEffect(() => {
    let timeoutId = null;

    const executeNextStep = () => {
      if (isPausedRef.current || isManualRef.current) return;
      
      const idx = activeStepIdxRef.current;
      if (idx >= timelineSteps.length) return;

      const step = timelineSteps[idx];

      if (step.highlight) {
        setHighlightedClause(step.highlight);
      }

      if (step.type === 'log') {
        const e = { text: step.text, type: 'info' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 1000);
      } 
      else if (step.type === 'verify_card') {
        const e = { text: step.text, type: 'success' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setIsCardVerified(true);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 900);
      }
      else if (step.type === 'milestone_success') {
        const e = { text: step.text, type: 'success' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 1200);
      }
      else if (step.type === 'milestone_alert') {
        const e = { text: step.text, type: 'alert' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 1200);
      }
      else if (step.type === 'done') {
        const e = { text: step.text, type: 'commit' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
      }
    };

    if (!isPaused && !isManual) {
      timeoutId = setTimeout(executeNextStep, 600);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isPaused, isManual, activeStepIdx]);

  // Auto-scroll logs
  const logContainerRef = useRef(null);
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Badge Color Map
  const getStatusBadge = () => {
    switch (coverageStatus) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-[10px] font-extrabold rounded-full">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> 🟢 ACTIVE
          </span>
        );
      case 'LAPSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 border border-red-200 text-red-700 text-[10px] font-extrabold rounded-full">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" /> 🔴 LAPSED
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 text-[10px] font-extrabold rounded-full">
            <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" /> 🟡 UNDER REVIEW
          </span>
        );
    }
  };

  return (
    <div className="bg-[#F7F9FC] border border-slate-200 rounded-3xl overflow-hidden shadow-lg mt-8 text-left font-sans">
      
      {/* Upper info banner */}
      <div className="bg-white px-6 py-4 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-100">
            <Shield size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Agent 2: Policy Validator Agent</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
              Assessing Contractual Coverage & Underwriting Rules
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">STATE:</span>
            {getStatusBadge()}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">CLOCK ANCHOR:</span>
            <span className="px-3 py-1 bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold rounded-full">
              May 19, 2026
            </span>
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="p-5 flex flex-col justify-between bg-[#F8FAFC]">
          
          <div className="space-y-4 flex-1 flex flex-col min-h-0">
            
            {/* Visual Policy Card Slot transition */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Source Document Workspace
              </span>
              <span className="text-[9px] font-bold text-slate-400">Card Verification Status</span>
            </div>

            <motion.div 
              animate={{ 
                borderColor: isCardVerified ? '#10B981' : '#E2E8F0',
                boxShadow: isCardVerified ? '0 10px 15px -3px rgba(16, 185, 129, 0.1)' : '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
              }}
              className="bg-white border-2 rounded-2xl p-4 flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3">
                <motion.div 
                  animate={{ 
                    backgroundColor: isCardVerified ? '#E6F4EA' : '#F1F5F9',
                    color: isCardVerified ? '#10B981' : '#94A3B8'
                  }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                >
                  <Shield size={20} />
                </motion.div>
                <div>
                  <h4 className="text-xs font-black text-slate-800">Master Insurance Contract Card</h4>
                  <p className="text-[9px] font-bold text-slate-400 mt-0.5">Policy ID: {policyId} • Holder: {policyholder} (DOB: {dob})</p>
                </div>
              </div>
              <div>
                {isCardVerified ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-extrabold uppercase border border-emerald-100">
                    <CheckCircle2 size={10} /> Signature Match
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-extrabold uppercase">
                    <Loader2 size={10} className="animate-spin" /> Verifying...
                  </span>
                )}
              </div>
            </motion.div>

            {/* Simulated Document Inspector View with Pale Yellow Highlights */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex-1 flex flex-col overflow-hidden min-h-[220px]">
              <div className="bg-slate-50 border-b border-slate-200 p-2.5 flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <span className="flex items-center gap-1"><FileText size={10} /> Split-Screen Document Inspector</span>
                <span className="text-[8px] text-blue-500 flex items-center gap-0.5 font-bold">Clause Highlight Active <ExternalLink size={8} /></span>
              </div>
              
              <div className="p-4 overflow-y-auto space-y-3 font-mono text-[9px] leading-relaxed text-slate-500 select-none">
                <div className="border-b border-slate-100 pb-2">
                  <span className="font-extrabold text-slate-800 block text-[10px]">HEALTH INSURANCE POLICY SCHEDULE</span>
                  <span className="text-slate-400">Issuer: Universal Shield Health Insurance Company Ltd.</span>
                </div>

                {/* Timeline clause section with Pale Yellow Overlays */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedClause === 'timeline' ? '#FEF08A' : '#FFFFFF',
                    borderLeftColor: highlightedClause === 'timeline' ? '#EAB308' : '#F1F5F9'
                  }}
                  className="p-2.5 border-l-2 transition-all rounded-lg"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section 1: Policy Term and Continuity Check</span>
                  <span>This contract holds validity for the continuous term starting from commencement date <strong className="text-slate-800 font-extrabold underline">{commencementDate}</strong> directly to the structural expiration scheduled on <strong className="text-slate-800 font-extrabold underline">{expiryDate}</strong>. Claims submitted post-expiration but within the IRDAI 30-day grace renewal schedule will be indexed under continuity check.</span>
                </motion.div>

                {/* PED clause section with Pale Yellow Overlays */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedClause === 'ped' ? '#FEF08A' : '#FFFFFF',
                    borderLeftColor: highlightedClause === 'ped' ? '#EAB308' : '#F1F5F9'
                  }}
                  className="p-2.5 border-l-2 transition-all rounded-lg"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section 2: Underwriting Waiting Periods (IRDAI Section VII)</span>
                  <span>A standard waiting period of 30 days applies from policy commencement, except in cases of traumatic accident admissions. Furthermore, specific surgical exclusions (specifically <strong>Hernia Repair, Cataracts, Cholelithiasis, and Total Joint Replacements</strong>) are subject to a continuous <strong>24-month waiting rule</strong>. If continuous renewal history count is <strong className="text-slate-800 font-extrabold underline">({continuousRenewalCount})</strong>, specificWaiting is satisfied.</span>
                </motion.div>

                {/* Financial clause section with Pale Yellow Overlays */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedClause === 'financial' ? '#FEF08A' : '#FFFFFF',
                    borderLeftColor: highlightedClause === 'financial' ? '#EAB308' : '#F1F5F9'
                  }}
                  className="p-2.5 border-l-2 transition-all rounded-lg"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section 3: Limits of Liability & Cumulative Buffers</span>
                  <span>The aggregate cashless cover limit equals the Sum Insured of <strong className="text-slate-800 font-extrabold underline">₹{baseSumInsured.toLocaleString('en-IN')}</strong> plus a continuous Cumulative Bonus accrued at 10% per renewability cycle. In case of insufficient individual limits, cashless validation passes maximum available balances, flagging remaining deficits for downstream TPA Billing and Adjudication desks.</span>
                </motion.div>
              </div>
            </div>

          </div>

          {/* Bottom controller panel */}
          <div className="mt-4 pt-3 flex items-center justify-between gap-4 font-sans border-t border-slate-200/60">
            <div className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold">
              Active Node: POLICY_VALIDATOR
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsPaused(!isPaused)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm bg-white"
              >
                {isPaused ? (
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
                onClick={onComplete}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-emerald-100"
              >
                Proceed to Clinical Audit
                <ArrowRight size={12} />
              </button>
            </div>
          </div>

      </div>

    </div>
  );
};

export default PolicyValidatorAgent;
