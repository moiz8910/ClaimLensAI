import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useClaimEngine } from '../hooks/useClaimEngine';
import * as Icons from 'lucide-react';
import ClaimInitiation from './ClaimInitiation';
import UniversalIngestionEngine from './UniversalIngestionEngine';
import DataPreviewDrawer from './DataPreviewDrawer';
import FormFillingAgent from './FormFillingAgent';
import PolicyValidatorAgent from './PolicyValidatorAgent';
import MedicalValidatorAgent from './MedicalValidatorAgent';
import ClaimOrchestratorConsole from './ClaimOrchestratorConsole';
import MultiAgentPipeline from './MultiAgentPipeline';
import { useState } from 'react';

const ClaimControl = () => {
  const { 
    claimType, 
    setClaimType, 
    workflow, 
    currentStep, 
    setCurrentStep,
    runAIValidation,
    isValidating,
    validationResult,
    ingestionRegistry,
    handleFileUpload,
    handleDeleteFile,
    handleReplaceFile,
    handleUpdateExtractedPayload,
    autoIngestDemo,
    runMultiAgentAnalysis,
    analysisReport,
    activeClaimId,
    commitClaimInitiation
  } = useClaimEngine();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedNetworkHospital, setSelectedNetworkHospital] = useState(null);
  const [showAgentFiller, setShowAgentFiller] = useState(false);
  const [showPolicyValidator, setShowPolicyValidator] = useState(false);
  const [showMedicalValidator, setShowMedicalValidator] = useState(false);
  const [showOrchestrator, setShowOrchestrator] = useState(false);
  const [isPipelineActive, setIsPipelineActive] = useState(false);
  const verifiedCount = Object.values(ingestionRegistry).filter(item => item.status === 'VERIFIED').length;

  React.useEffect(() => {
    setSelectedNetworkHospital(null);
  }, [claimType]);

  if (isPipelineActive) {
    return (
      <div className="fixed inset-0 z-50 bg-[#F7F9FC]">
        <MultiAgentPipeline 
          claimId={activeClaimId}
          claimType={claimType}
          ingestionRegistry={ingestionRegistry}
          onViewChange={() => setIsPipelineActive(false)}
        />
      </div>
    );
  }

  const isProceedDisabled = claimType === 'CASHLESS' && !selectedNetworkHospital;



  return (
    <section className="py-24 bg-slate-50/50">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-midnight-navy mb-4">Unified Claim Control</h2>
        <p className="text-slate-600 mb-12">Switch between claim types instantly with verified status tracking.</p>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-2 md:p-12 border border-slate-100">

          {/* Stepper */}
          <div className="relative flex items-center justify-between px-4 md:px-12">
            {/* Progress Bar Background */}
            <div className="absolute top-1/2 left-12 right-12 h-0.5 bg-slate-100 -translate-y-1/2 -z-10" />
            
            {/* Active Progress Bar */}
            <motion.div
              className="absolute top-1/2 left-12 h-0.5 bg-trust-blue -translate-y-1/2 -z-10 origin-left"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: currentStep / (workflow.length - 1) }}
              transition={{ duration: 0.5 }}
              style={{ width: 'calc(100% - 6rem)' }}
            />

            {workflow.map((step, idx) => {
              const IconComponent = Icons[step.icon] || Icons.FileText;
              const isCompleted = idx < currentStep;
              const isActive = idx === currentStep;

              return (
                <div key={step.id} className="relative flex flex-col items-center">
                  <motion.button
                    onClick={() => setCurrentStep(idx)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all border-2 ${
                      isCompleted ? 'bg-trust-blue border-trust-blue text-white' : 
                      isActive ? 'bg-white border-trust-blue text-trust-blue shadow-lg shadow-blue-100' :
                      'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    {isCompleted ? <Icons.Check size={20} strokeWidth={3} /> : <IconComponent size={20} />}
                  </motion.button>
                  <span className={`absolute -bottom-8 whitespace-nowrap text-xs font-bold uppercase tracking-wider ${
                    isActive ? 'text-midnight-navy' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Initiation Flow */}
          {workflow[currentStep].id === 'init' && (
            <div className="mt-12">
              <ClaimInitiation 
                currentType={claimType} 
                onTypeChange={setClaimType} 
                selectedNetworkHospital={selectedNetworkHospital}
                setSelectedNetworkHospital={setSelectedNetworkHospital}
              />
              <div className="mt-8 flex justify-center flex-col items-center gap-3">
                <button 
                  onClick={async () => {
                    if (!isProceedDisabled) {
                      if (selectedNetworkHospital) {
                        await commitClaimInitiation(
                          "Pending Document Extraction",
                          "POL-001-22445566",
                          selectedNetworkHospital.name,
                          450000.0
                        );
                      }
                      setCurrentStep(1);
                    }
                  }}
                  disabled={isProceedDisabled}
                  className={`btn-primary px-8 py-3 rounded-xl font-bold transition-all ${
                    isProceedDisabled 
                      ? 'opacity-40 cursor-not-allowed bg-slate-300 hover:bg-slate-300 shadow-none' 
                      : 'bg-trust-blue text-white hover:bg-trust-blue-dark'
                  }`}
                >
                  Proceed to {workflow[1].label}
                </button>
                {isProceedDisabled && (
                  <p className="text-xs text-amber-500 font-semibold flex items-center gap-1.5 animate-pulse uppercase tracking-wider">
                    <Icons.AlertTriangle size={14} />
                    Please select a network hospital to proceed
                  </p>
                )}
              </div>

            </div>
          )}

          {/* Workflow Expansion */}
          {(claimType === 'CASHLESS' || claimType === 'REIMBURSEMENT') && (
            <div className="space-y-12">
              {/* Universal Ingestion Engine */}
              {workflow[currentStep].id === 'validation' && (
                <div className="relative text-left">
                  <UniversalIngestionEngine 
                    registry={ingestionRegistry}
                    onUpload={handleFileUpload}
                    onDelete={handleDeleteFile}
                    onReplace={handleReplaceFile}
                    onUpdate={handleUpdateExtractedPayload}
                  />


                  
                  <div className="mt-8 flex flex-col items-center justify-center gap-4 border-t border-slate-100 pt-6">
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setIsDrawerOpen(true)}
                        className="btn-outline flex items-center gap-2"
                      >
                        <Icons.Database size={18} />
                        View Extraction Registry
                      </button>
                      
                      <button 
                        onClick={async () => {
                          await runMultiAgentAnalysis();
                          setIsPipelineActive(true);
                        }}
                        className="btn-primary flex items-center gap-2"
                      >
                        <Icons.ShieldCheck size={18} />
                        Run Multi-Agent Analysis
                      </button>
                    </div>
                  </div>

                  {/* Removing old inline agent flow from here since it moved to Pipeline UI */}
                  
                </div>
              )}
            </div>
          )}

          {/* Step Detail Card (Old) - Hide for Validation if using Ingestion Engine */}
          {workflow[currentStep].id !== 'init' && !((claimType === 'CASHLESS' || claimType === 'REIMBURSEMENT') && workflow[currentStep].id === 'validation') && (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${claimType}-${currentStep}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mt-20 p-6 bg-slate-50 rounded-2xl border border-slate-100 text-left flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-trust-blue shrink-0">
                  <Icons.Info size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-midnight-navy">Step {currentStep + 1}: {workflow[currentStep].label}</h4>
                      <p className="text-sm text-slate-500 mt-1">
                        {claimType === 'CASHLESS' && currentStep === 0 && "Hospital submits pre-authorization request with estimated costs and treatment plan."}
                        {workflow[currentStep].id === 'validation' && "Our Gemini-powered AI engine audits medical codes and cross-references them with policy coverage."}
                        {claimType === 'REIMBURSEMENT' && currentStep === 0 && "Upload all original bills, discharge summaries, and prescriptions via our secure portal."}
                        {!(workflow[currentStep].id === 'validation' || (claimType === 'CASHLESS' && currentStep === 0) || (claimType === 'REIMBURSEMENT' && currentStep === 0)) && "Platform is processing the current request with high-fidelity validation."}
                      </p>
                    </div>
                    
                    {workflow[currentStep].id === 'validation' && (
                      <button
                        onClick={() => runAIValidation({ claimType, step: workflow[currentStep].label })}
                        disabled={isValidating}
                        className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
                      >
                        {isValidating ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Icons.Cpu size={16} />
                            Run AI Audit
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {validationResult && workflow[currentStep].id === 'validation' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-6 p-4 bg-white rounded-xl border border-blue-100 shadow-sm"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">AI Audit Complete</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Medical Score</div>
                          <div className="text-lg font-black text-trust-blue">{(validationResult.medical_score * 100).toFixed(1)}%</div>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Fraud Risk</div>
                          <div className="text-lg font-black text-midnight-navy">{validationResult.fraud_flag ? 'High' : 'Low'}</div>
                        </div>
                      </div>
                      <div className="mt-3 p-3 bg-blue-50/50 rounded-lg">
                        <div className="text-[10px] font-bold text-blue-400 uppercase mb-1">AI Reasoning</div>
                        <p className="text-xs text-slate-600 italic">"{validationResult.reasoning || 'Claim data matches policy parameters and standard medical protocols.'}"</p>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Extraction Registry Drawer */}
          <DataPreviewDrawer 
            isOpen={isDrawerOpen} 
            onClose={() => setIsDrawerOpen(false)} 
            registry={ingestionRegistry} 
          />
        </div>
      </div>
    </section>
  );
};

export default ClaimControl;
