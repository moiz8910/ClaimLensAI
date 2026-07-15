import React, { useState, useRef, useEffect } from 'react';
import { Check, Loader2, Clock, ChevronRight } from 'lucide-react';
import FormFillingAgent from './FormFillingAgent';
import PolicyValidatorAgent from './PolicyValidatorAgent';
import MedicalValidatorAgent from './MedicalValidatorAgent';
import ClaimOrchestratorConsole from './ClaimOrchestratorConsole';
import { motion } from 'framer-motion';

const MultiAgentPipeline = ({ claimId, claimType, ingestionRegistry, onViewChange }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const currentStepRef = useRef(0);
  const [stepLogs, setStepLogs] = useState({});

  useEffect(() => {
    currentStepRef.current = currentStepIndex;
  }, [currentStepIndex]);

  const handleLog = (log) => {
    setStepLogs(prev => ({
      ...prev,
      [currentStepRef.current]: [...(prev[currentStepRef.current] || []), log]
    }));
  };

  const steps = [
    { id: 'claimant_data', title: 'Claimant Data' },
    { id: 'agent_2_policy', title: 'Agent 2 - Policy Validator' },
    { id: 'agent_3_medical', title: 'Agent 3 - Clinical Marker & Medical Validator' },
    { id: 'orchestrator_policy', title: 'Policy Validator' },
    { id: 'orchestrator_tpa', title: 'TPA Validator' },
    { id: 'orchestrator_medical', title: 'Medical Validator' },
    { id: 'orchestrator_litigation', title: 'Litigation & Compliance' },
    { id: 'orchestrator_subrogation', title: 'Subrogation Analysis' },
  ];

  const handleNext = () => {
    setCurrentStepIndex(prev => Math.min(prev + 1, steps.length - 1));
  };

  const handleOrchestratorNodeChange = (nodeId) => {
    // Map LangGraph node IDs to our step indexes
    const nodeMap = {
      'INGESTION': 3, // Start of orchestrator
      'POLICY_VALIDATOR': 3,
      'TPA_VALIDATOR': 4,
      'MEDICAL_VALIDATOR': 5,
      'LITIGATION_COMPLIANCE': 6,
      'SUBROGATION_AGENT': 7,
      'PAYMENT_AGENT': 7, // Keep at subrogation or final
    };
    if (nodeMap[nodeId] !== undefined) {
      setCurrentStepIndex(nodeMap[nodeId]);
    }
  };

  return (
    <div className="h-screen bg-[#F7F9FC] flex flex-col selection:bg-blue-100 selection:text-trust-blue">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-midnight-navy">Claim Processing Pipeline</h1>
          <div className="px-3 py-1 bg-blue-50 text-trust-blue rounded-full text-xs font-bold uppercase tracking-wider">
            Claim {claimId || 'CLM-8910'}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-widest">
          <span>Intake</span>
          <ChevronRight size={14} className="text-slate-300" />
          <span className="text-trust-blue">Validation</span>
          <ChevronRight size={14} className="text-slate-300" />
          <span>Risk & Adjudication</span>
        </div>
        <button 
          onClick={() => onViewChange('landing')}
          className="text-sm font-bold text-slate-500 hover:text-midnight-navy transition-colors"
        >
          Exit Pipeline
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Side Panel - Vertical Stepper Accordion */}
        <div className="w-1/3 min-w-[300px] max-w-[380px] bg-white border-r border-slate-200 overflow-y-auto p-6 shadow-sm z-10 flex flex-col">
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6 shrink-0">Workflow Progress</h3>
          
          <div className="space-y-4 pb-12 flex-1">
            {steps.map((step, idx) => {
              const isActive = idx === currentStepIndex;
              const isCompleted = idx < currentStepIndex;
              const isPending = idx > currentStepIndex;

              return (
                <div key={step.id} className={`p-4 rounded-2xl border transition-all ${
                  isActive ? 'bg-blue-50/50 border-trust-blue shadow-md' :
                  isCompleted ? 'bg-white border-emerald-100' :
                  'bg-slate-50/50 border-slate-100 opacity-60'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {isCompleted ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                          <Check size={16} strokeWidth={3} />
                        </div>
                      ) : isActive ? (
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-trust-blue shrink-0">
                          <Loader2 size={16} strokeWidth={3} className="animate-spin" />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <Clock size={16} strokeWidth={3} />
                        </div>
                      )}
                      <div>
                        <div className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${
                          isCompleted ? 'text-emerald-600' : isActive ? 'text-trust-blue' : 'text-slate-400'
                        }`}>
                          Step {idx + 1}
                        </div>
                        <div className={`font-semibold ${
                          isActive || isCompleted ? 'text-midnight-navy' : 'text-slate-500'
                        }`}>
                          {step.title}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {isActive && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-3 pt-3 border-t border-blue-100/50 overflow-hidden"
                    >
                      <div className="space-y-1.5 font-mono text-[10px] leading-relaxed max-h-[200px] overflow-y-auto pr-2">
                        {(stepLogs[idx] || []).map((log, lIdx) => (
                          <div key={lIdx} className={`pl-2 border-l-2 py-0.5 ${
                            log.type === 'success' ? 'border-emerald-500 text-emerald-600 font-semibold' :
                            log.type === 'alert' ? 'border-amber-500 text-amber-600 font-semibold' :
                            log.type === 'commit' || log.type === 'system' ? 'border-indigo-500 text-indigo-600 font-black' :
                            log.type === 'agent' ? 'border-blue-500 text-blue-600 font-semibold' :
                            'border-slate-300 text-slate-500'
                          }`}>
                            {log.text}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side Panel - Dynamic Content */}
        <div className="flex-1 bg-[#F7F9FC] overflow-y-auto p-6 md:p-10 relative">
          <div className="max-w-6xl mx-auto">
            {currentStepIndex === 0 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <FormFillingAgent 
                  ingestionRegistry={ingestionRegistry}
                  onComplete={handleNext}
                  onLog={handleLog}
                />
              </motion.div>
            )}
            
            {currentStepIndex === 1 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <PolicyValidatorAgent 
                  ingestionRegistry={ingestionRegistry}
                  onComplete={handleNext}
                  onLog={handleLog}
                />
              </motion.div>
            )}

            {currentStepIndex === 2 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <MedicalValidatorAgent 
                  ingestionRegistry={ingestionRegistry}
                  onComplete={handleNext}
                  onLog={handleLog}
                />
              </motion.div>
            )}

            {currentStepIndex >= 3 && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <ClaimOrchestratorConsole
                  claimType={claimType}
                  claimId={claimId}
                  ingestionRegistry={ingestionRegistry}
                  onNodeChange={handleOrchestratorNodeChange}
                  activeStepIndex={currentStepIndex}
                  onComplete={() => {}}
                  onLog={handleLog}
                />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiAgentPipeline;
