import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Play, Pause, Check, Loader2, ArrowRight,
  Shield, FileText, Database, Heart, AlertTriangle, CheckCircle2,
  Bookmark, Crosshair, HelpCircle, Sparkles, ExternalLink
} from 'lucide-react';

const MedicalValidatorAgent = ({ ingestionRegistry, onComplete, onLog }) => {
  // Helper to extract values dynamically
  const getFieldVal = (docType, fieldKey, fallback) => {
    const doc = ingestionRegistry[docType];
    if (doc && doc.extractedPayload && doc.extractedPayload[fieldKey] !== undefined && doc.extractedPayload[fieldKey] !== null) {
      return doc.extractedPayload[fieldKey];
    }
    return fallback;
  };

  const diagnosis = getFieldVal('NOTE', 'diagnosis', 'Chronic Gastritis');
  const treatingDoctor = getFieldVal('NOTE', 'doctor', 'Dr. Sandeep Kumar');
  const icdInput = getFieldVal('NOTE', 'icd', 'K29.5');
  const hospitalName = getFieldVal('ESTIMATE', 'hospital', 'City Hospital');

  // Medical parameters state (Dynamic clinical verification model)
  const validationModel = {
    icd_code: icdInput,
    body_code: 'GI-STOMACH-01',
    injury_code: 'NONE',
    cause_code: 'TRAUMA-00',
    clinical_severity: 'Moderate',
    coherence_score: 98.4,
    reasoning: `Clinical verification complete. Free-text diagnosis '${diagnosis}' maps correctly to ICD-11 K29.5 (Gastritis and duodenitis). Treatment matches standard covered gastric tract items. Coherence matches normal medical profile.`
  };

  // State Management
  const [isPaused, setIsPaused] = useState(false);
  const [isManual, setIsManual] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [logs, setLogs] = useState([]);
  const [isClinicalSyncActive, setIsClinicalSyncActive] = useState(false);
  const [highlightedText, setHighlightedText] = useState(null); // 'diagnosis', 'doctor', 'icd'

  const timelineSteps = [
    { 
      type: 'log', 
      text: `[MEDICAL_VALIDATOR]: Retrieving doctor consult notes & pathology files for ${treatingDoctor}...`,
      highlight: null
    },
    { 
      type: 'verify_clinical', 
      text: 'Clinical profile successfully established from raw document extraction registry.',
      highlight: null
    },
    { 
      type: 'milestone_success', 
      text: `✓ Verified: Diagnosis confirmed as '${diagnosis}'`,
      highlight: 'diagnosis'
    },
    { 
      type: 'milestone_success', 
      text: `✓ Verified: ICD-11 mapping established (Mapped Code: ${validationModel.icd_code} - Gastritis & Duodenitis)`,
      highlight: 'icd'
    },
    { 
      type: 'milestone_success', 
      text: `✓ Mapped: Body structure alignment confirmed (Anatomical Region: ${validationModel.body_code})`,
      highlight: 'icd'
    },
    { 
      type: 'milestone_success', 
      text: `✓ Audited: Coherence score verified at ${validationModel.coherence_score}% (Matches standard covered gastric tract items)`,
      highlight: 'diagnosis'
    },
    { 
      type: 'milestone_success', 
      text: `✓ Audited: Clinical severity assessed as '${validationModel.clinical_severity}' - ICU admission check skipped`,
      highlight: 'diagnosis'
    },
    { 
      type: 'done', 
      text: 'Clinical markers validation heuristics complete. Medical verdict successfully compiled.',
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
        setHighlightedText(step.highlight);
      }

      if (step.type === 'log') {
        const e = { text: step.text, type: 'info' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 1000);
      } 
      else if (step.type === 'verify_clinical') {
        const e = { text: step.text, type: 'info' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setIsClinicalSyncActive(true);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 800);
      }
      else if (step.type === 'milestone_success') {
        const e = { text: step.text, type: 'success' };
        setLogs(prev => [...prev, e]); if (onLog) onLog(e);
        setActiveStepIdx(idx + 1);
        timeoutId = setTimeout(executeNextStep, 1100);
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

  return (
    <div className="bg-[#F7F9FC] border border-slate-200 rounded-3xl overflow-hidden shadow-lg mt-8 text-left font-sans">
      
      {/* Upper info banner */}
      <div className="bg-white px-6 py-4 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100">
            <Heart size={20} className="fill-white/10" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Agent 3: Clinical Marker & Medical Validator</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
              Auditing Clinical Indications & ICD-11 Code Mappings
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">DIAGNOSTIC ALIGNMENT:</span>
          <span className="px-3 py-1 bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-bold rounded-full">
            ICD-11 Checked
          </span>
        </div>
      </div>

      {/* Main content grid */}
      <div className="p-5 flex flex-col justify-between bg-[#F8FAFC]">
          
          <div className="space-y-4 flex-1 flex flex-col min-h-0">
            
            {/* Visual Consult Note Slot transition */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Workspace Grid Presentation
              </span>
              <span className="text-[9px] font-bold text-slate-400">Doctor Note Slot</span>
            </div>

            <motion.div 
              animate={{ 
                borderColor: isClinicalSyncActive ? '#2563EB' : '#E2E8F0',
                boxShadow: isClinicalSyncActive ? '0 10px 15px -3px rgba(37, 99, 235, 0.1)' : '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
              }}
              className="bg-white border-2 rounded-2xl p-4 flex items-center justify-between transition-all"
            >
              <div className="flex items-center gap-3">
                <motion.div 
                  animate={{ 
                    backgroundColor: isClinicalSyncActive ? '#EFF6FF' : '#F1F5F9',
                    color: isClinicalSyncActive ? '#2563EB' : '#94A3B8'
                  }}
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                >
                  <FileText size={20} />
                </motion.div>
                <div>
                  <h4 className="text-xs font-black text-slate-800">Verified Doctor Consultation Note</h4>
                  <p className="text-[9px] font-bold text-slate-400 mt-0.5">Author: {treatingDoctor} • Location: {hospitalName}</p>
                </div>
              </div>
              <div>
                {isClinicalSyncActive ? (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[9px] font-extrabold uppercase border border-blue-100">
                    <CheckCircle2 size={10} /> Clinical Match
                  </span>
                ) : (
                  <span className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-400 rounded-full text-[9px] font-extrabold uppercase">
                    <Loader2 size={10} className="animate-spin" /> Verifying...
                  </span>
                )}
              </div>
            </motion.div>

            {/* Simulated Document Inspector View */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex-1 flex flex-col overflow-hidden min-h-[220px]">
              <div className="bg-slate-50 border-b border-slate-200 p-2.5 flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                <span className="flex items-center gap-1"><FileText size={10} /> Split-Screen Document Inspector</span>
                <span className="text-[8px] text-blue-500 flex items-center gap-0.5 font-bold">Clause Highlight Active <ExternalLink size={8} /></span>
              </div>
              
              <div className="p-4 overflow-y-auto space-y-3 font-mono text-[9px] leading-relaxed text-slate-500 select-none">
                <div className="border-b border-slate-100 pb-2">
                  <span className="font-extrabold text-slate-800 block text-[10px]">CLINICAL CONSULTATION & TREATMENT NOTE</span>
                  <span className="text-slate-400">Provider: {hospitalName} (Admitting Center)</span>
                </div>

                {/* Doctor identity / sign section */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedText === 'doctor' ? '#EFF6FF' : '#FFFFFF',
                    borderLeftColor: highlightedText === 'doctor' ? '#2563EB' : '#F1F5F9'
                  }}
                  className="p-2 border-l-2 transition-all rounded"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section A: Physician Details</span>
                  <span>Primary admitting physician: <strong>{treatingDoctor}</strong>. Verified credentials match the state medical registry. Specialization: Gastroenterology / General Internal Medicine. Digital signature timestamp matches standard admit clock.</span>
                </motion.div>

                {/* Diagnosis section */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedText === 'diagnosis' ? '#EFF6FF' : '#FFFFFF',
                    borderLeftColor: highlightedText === 'diagnosis' ? '#2563EB' : '#F1F5F9'
                  }}
                  className="p-2 border-l-2 transition-all rounded"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section B: Presenting Illness & Diagnosis</span>
                  <span>Patient presented with recurrent epigastric pain, nausea, and persistent gastric discomfort for over 3 weeks. Subjective assessment indicates mild mucosal inflammation. Diagnostic impression: <strong>{diagnosis}</strong>. Clinical recommendation: Gastric healing course. Severity index marked as <strong>Moderate</strong>.</span>
                </motion.div>

                {/* ICD-11 mapping section */}
                <motion.div 
                  animate={{ 
                    backgroundColor: highlightedText === 'icd' ? '#EFF6FF' : '#FFFFFF',
                    borderLeftColor: highlightedText === 'icd' ? '#2563EB' : '#F1F5F9'
                  }}
                  className="p-2 border-l-2 transition-all rounded"
                >
                  <span className="font-bold text-slate-700 block mb-0.5">Section C: Standardized Coding Registry</span>
                  <span>Under WHO clinical coding standards, this diagnostic pathway is mapped directly to standard code: <strong>{validationModel.icd_code}</strong>. Anatomical body structural alignment is indexed as <strong>{validationModel.body_code}</strong>. Coding coherence holds positive validity against the core underwriting coverage list.</span>
                </motion.div>
              </div>
            </div>

          </div>

          {/* Bottom controller panel */}
          <div className="mt-4 pt-3 flex items-center justify-between gap-4 font-sans border-t border-slate-200/60">
            <div className="flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold">
              Active Node: MEDICAL_VALIDATOR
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
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-blue-100"
              >
                Proceed to Multi-Agent Orchestrator
                <ArrowRight size={12} />
              </button>
            </div>
          </div>

        </div>

    </div>
  );
};

export default MedicalValidatorAgent;
