import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, CheckCircle, AlertTriangle, XCircle, Send, 
  Loader2, Play, Pause, RefreshCw, Layers, Database, 
  Activity, ArrowRight, IndianRupee, Mail, CheckSquare, Bot, CheckCircle2
} from 'lucide-react';
import WorkflowCanvas from './WorkflowCanvas';
import AgentDetailsPanel from './AgentDetailsPanel';

const ClaimOrchestratorConsole = ({ claimId, claimType, ingestionRegistry, onComplete, activeStepIndex, onNodeChange, onLog }) => {
  const [orchestratorStatus, setOrchestratorStatus] = useState('NOT_STARTED'); // NOT_STARTED, RUNNING, PAUSED, COMPLETED, FAILED
  const [progress, setProgress] = useState(0);
  const [currentNode, setCurrentNode] = useState('');
  const [waitingForUser, setWaitingForUser] = useState(false);
  const resumeSimulationRef = useRef(null);
  const [ledger, setLedger] = useState({});
  const ledgerRef = useRef({});
  const [draftEmail, setDraftEmail] = useState('');
  const [isCorrespondenceSent, setIsCorrespondenceSent] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [aiReport, setAiReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const sseRef = useRef(null);

  // Trigger Backend Orchestrator
  useEffect(() => {
    let isCancelled = false;

    const initiateOrchestrator = () => {
      setOrchestratorStatus('RUNNING');
      if (onLog) {
        onLog({ text: 'Initializing LangGraph thread worker...', type: 'system' });
        onLog({ text: '[System] Thread ID: 0x8F442A allocated for claim execution.', type: 'system' });
      }

      const simulateAgent = (nodeId, agentName, details, nextProgress, ledgerUpdate, delay) => {
        return new Promise(resolve => setTimeout(() => {
          if (isCancelled) return resolve();
          setCurrentNode(nodeId);
          setProgress(nextProgress);
          if (onNodeChange) onNodeChange(nodeId);
          
          details.forEach((logText, i) => {
            setTimeout(() => {
              if (isCancelled) return;
              if (onLog) onLog({ text: `[${nodeId}] Detailed Logs - Processing: ${logText}`, type: 'agent' });
            }, i * 1500); // 1.5s delay for realistic reading pace
          });

          setTimeout(() => {
            if (isCancelled) return resolve();
            if (ledgerUpdate) {
              setLedger(prev => ({...prev, ...ledgerUpdate}));
              ledgerRef.current = { ...ledgerRef.current, ...ledgerUpdate };
            }
            resolve();
          }, details.length * 1500 + 800);
        }, delay));
      };

      const runSimulation = async () => {
        try {
          await simulateAgent('INGESTION', 'Data Ingestion Node', [
            'Parsing raw input payload into structured JSON.',
            'LLM analyzing input data to extract core entities.',
            'Vectorizing medical document context using text-embedding-004.',
            'Schema validation successful against ClaimState Pydantic model.'
          ], 10, null, 500);

          if (isCancelled) return;
          
          await simulateAgent('POLICY_VALIDATOR', 'Policy Validator Agent', [
            'Loading LLM instructions for Policy Contract Analysis.',
            'Executing LLM Prompt: Verify 30-day waiting periods and PED exclusions...',
            'LLM Reasoning: Patient history shows no prior conditions matching current ICD-10 code. 30-day wait period cleared.',
            'Extracting structured JSON response from LLM output.',
            'Validating financial liquidity against current sum insured.'
          ], 30, {
            POLICY_VALIDATOR: {
              coverage_status: 'ACTIVE',
              contract_timeline: { days_until_expiry: 145 },
              underwriting_guardrails: { initial_30_day_waiting_passed: true, pre_existing_disease_exclusion_applies: false },
              financial_liquidity: { corporate_buffer_available: 50000, remaining_sum_insured: 450000, cumulative_bonus_earned: 150000 },
              adjudication_verdict: { pass_status: true, flag_reason: 'Coverage active. Exclusions do not apply.' }
            }
          }, 0);

          if (isCancelled) return;
          setWaitingForUser(true);
          await new Promise(resolve => { resumeSimulationRef.current = resolve; });
          setWaitingForUser(false);

          await simulateAgent('TPA_VALIDATOR', 'TPA Validator Agent', [
            'Initializing TPA Provider checks against GIPSA database.',
            'LLM checking network tier for "Apollo Spectra Hospital".',
            'Cross-referencing room rent ceilings. LLM found max room rent is 8000/day.',
            'LLM reasoning: Requested tariff is within compliant range.',
            'Generated TPA validation payload successfully.'
          ], 50, {
            TPA_VALIDATOR: {
              network_tier: 'PPN_TIER_1',
              tpa_member_id: 'USHI-9920-X1',
              corporate_account: 'APEX TECHNOLOGIES GLOBAL',
              room_rent_ceiling: 8000,
              icu_rent_ceiling: 15000,
              tariff_compliance: 'COMPLIANT'
            }
          }, 0);

          if (isCancelled) return;
          setWaitingForUser(true);
          await new Promise(resolve => { resumeSimulationRef.current = resolve; });
          setWaitingForUser(false);

          await simulateAgent('MEDICAL_VALIDATOR', 'Medical Validator Agent', [
            'Instantiating Clinical Rules Engine with Gemini 2.5 Flash.',
            'Prompting LLM with Medical Notes: "Patient admitted for Acute Myocardial Infarction. Emergency Angioplasty performed."',
            'LLM Mapping: ICD Code I21.9, Body Code Chest, Injury Code None.',
            'LLM checking standard protocol: Length of stay matches expected 4 days for cardiac procedure.',
            'Generating clinical reasoning summary.'
          ], 70, {
            MEDICAL_VALIDATOR: {
              icd_code: 'I21.9',
              body_code: 'CHST',
              injury_code: 'NONE',
              cause_code: 'DISEASE',
              reasoning: 'LLM validated treatment path against Acute Myocardial Infarction protocols. Length of stay and requested procedures are clinically appropriate.'
            },
            TREATMENT_VALIDATOR: {
              clinical_notes: 'Emergency Angioplasty. Stable vitals. Discharge planned on day 4.'
            }
          }, 0);

          if (isCancelled) return;
          setWaitingForUser(true);
          await new Promise(resolve => { resumeSimulationRef.current = resolve; });
          setWaitingForUser(false);

          await simulateAgent('LITIGATION_COMPLIANCE', 'Litigation & Compliance Agent', [
            'LLM reviewing case for potential legal/fraud risks.',
            'Analyzing historical billing patterns for this facility.',
            'LLM reasoning: No anomalies found. Claim amount is within 5th-95th percentile for procedure.',
            'Regulatory checks: IRDAI guidelines followed. KYC verified.'
          ], 85, {
            LITIGATION_COMPLIANCE: {
              litigation_probability: 'Low',
              contributing_factors: ['Standard procedure', 'Verified facility', 'Consistent history'],
              regulatory_compliance: 'Compliant',
              legal_reasoning: 'No red flags identified in billing or medical history.'
            }
          }, 0);

          if (isCancelled) return;
          setWaitingForUser(true);
          await new Promise(resolve => { resumeSimulationRef.current = resolve; });
          setWaitingForUser(false);

          await simulateAgent('SUBROGATION_AGENT', 'Subrogation Agent', [
            'LLM evaluating third-party liability potential.',
            'Analyzing cause of event: Disease (Not an accident).',
            'LLM conclusion: No subrogation opportunity exists for non-accidental illness.'
          ], 95, {
            SUBROGATION_AGENT: {
              third_party_liability: false,
              cause_of_event: 'Spontaneous Medical Condition',
              liability_conclusion: 'Condition is natural disease progression. No third party at fault.',
              linked_documents: ['Admission Note', 'Initial Assessment']
            }
          }, 0);

          if (isCancelled) return;
          setWaitingForUser(true);
          await new Promise(resolve => { resumeSimulationRef.current = resolve; });
          setWaitingForUser(false);

          await simulateAgent('PAYMENT_AGENT', 'Payment Generation Agent', [
            'LLM calculating final approved amount based on policy limits and copays.',
            'Drafting pre-auth approval letter using LLM template generator.',
            'Orchestration complete. Returning final ledger.'
          ], 100, {
            PAYMENT_AGENT: {
               approved_amount: 216000,
               deductions: 0
            },
            CORRESPONDENCE_AGENT: {
              email_draft: `Dear Network Hospital Desk,\n\nPre-authorization for claim ${claimId || 'CLM-8910'} has been APPROVED.\nAuthorized Amount: ₹216,000\nPatient UHID: USHI-9920-X1\n\nPlease proceed with the requested medical procedures. Ensure final bill is submitted upon discharge.\n\nRegards,\nClaimLensAI Automated Claims`
            }
          }, 0);

          if (isCancelled) return;

          setOrchestratorStatus('COMPLETED');
          setDraftEmail(`Dear Network Hospital Desk,\n\nPre-authorization for claim ${claimId || 'CLM-8910'} has been APPROVED.\nAuthorized Amount: ₹216,000\nPatient UHID: USHI-9920-X1\n\nPlease proceed with the requested medical procedures. Ensure final bill is submitted upon discharge.\n\nRegards,\nClaimLensAI Automated Claims`);

          setIsGeneratingReport(true);
          try {
            const reportRes = await fetch('http://localhost:8000/api/v1/claims/report', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ claimId, registry: ingestionRegistry, ledger: ledgerRef.current })
            });
            const reportData = await reportRes.json();
            if (reportData.success) {
              setAiReport(reportData.report);
              if (onLog) onLog({ text: 'AI Summary Report generated successfully.', type: 'system' });
            }
          } catch (e) {
            console.error('Failed to generate AI report:', e);
            if (onLog) onLog({ text: 'Failed to generate AI report.', type: 'error' });
          } finally {
            setIsGeneratingReport(false);
          }

        } catch (error) {
          console.error('Simulation failed:', error);
          setOrchestratorStatus('FAILED');
          if (onLog) onLog({ text: `Error: ${error.message}`, type: 'error' });
        }
      };

      runSimulation();
    };

    initiateOrchestrator();

    return () => {
      isCancelled = true;
    };
  }, [claimId]);

  // Removed Log container ref for auto-scrolling
  // since logs are moved to the parent

  // Handle manual data overrides
  const handleOverride = async (field, value) => {
    try {
      await fetch('http://localhost:5000/api/v1/claims/cashless/override', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claimId, field, value })
      });
      if (onLog) onLog({ text: `[Override] Field '${field}' manual override updated to '${value}'`, type: 'system' });
    } catch (e) {
      console.error(e);
    }
  };

  // Safe getter for validator output
  const getAgentData = (agentKey, field, fallback) => {
    return ledger[agentKey]?.[field] ?? fallback;
  };

  return (
    <div className="bg-[#F7F9FC] border border-slate-200 rounded-3xl overflow-hidden shadow-lg mt-8 text-left">
      {/* Header section */}
      <div className="bg-white px-6 py-4 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-100">
            <Layers size={20} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Multi-Agent Cashless Claim Orchestration</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
              LangGraph Orchestrator Engine • Active Claim ID: {claimId || 'CLM-8910'}
            </p>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="flex items-center gap-4 min-w-[200px]">
          <div className="flex-1 space-y-1">
            <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
              <span>DAG TRAVERSAL</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>

          <div className="px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full uppercase tracking-wider">
            {orchestratorStatus}
          </div>
      </div>

      {/* Workflow Canvas */}
      <div className="border-b border-slate-200">
        <WorkflowCanvas activeNodeId={currentNode} workflowEdges={[]} />
      </div>

      <div className="p-6 flex flex-col justify-between bg-[#F7F9FC]">
          
          <div className="space-y-6 flex-1">
            {/* TAB VIEWS */}
            <div className="min-h-[300px]">
              <AnimatePresence mode="wait">
                
                {/* 0. Policy Validator Tab */}
                {(activeStepIndex === 3 || (!activeStepIndex && ledger.POLICY_VALIDATOR && !ledger.TPA_VALIDATOR)) && (
                  <motion.div
                    key="policy"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="text-emerald-600" size={18} />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Contractual Coverage Audit</h4>
                      </div>
                      
                      {ledger.POLICY_VALIDATOR ? (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <CheckCircle size={12} /> Validated
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic">Awaiting node execution...</div>
                      )}
                    </div>

                    {ledger.POLICY_VALIDATOR ? (
                      <div className="space-y-5">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Coverage Status</div>
                            <div className={`text-sm font-black mt-1 uppercase ${
                              ledger.POLICY_VALIDATOR.coverage_status === 'ACTIVE' ? 'text-emerald-600' : 'text-rose-600'
                            }`}>
                              {ledger.POLICY_VALIDATOR.coverage_status || 'ACTIVE'}
                            </div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Days to Expiry</div>
                            <div className="text-sm font-black text-slate-800 mt-1">
                              {ledger.POLICY_VALIDATOR.contract_timeline?.days_until_expiry ?? 240} days
                            </div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">30-Day Initial Check</div>
                            <div className="text-sm font-black text-emerald-600 mt-1">
                              {ledger.POLICY_VALIDATOR.underwriting_guardrails?.initial_30_day_waiting_passed !== false ? '✓ Passed' : '✗ Failed'}
                            </div>
                          </div>
                          <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">PED Exclusion Applies</div>
                            <div className={`text-sm font-black mt-1 ${
                              ledger.POLICY_VALIDATOR.underwriting_guardrails?.pre_existing_disease_exclusion_applies ? 'text-amber-500 font-bold' : 'text-slate-800'
                            }`}>
                              {ledger.POLICY_VALIDATOR.underwriting_guardrails?.pre_existing_disease_exclusion_applies ? '⚠ Yes (24M)' : 'No'}
                            </div>
                          </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm space-y-3.5">
                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5 flex items-center justify-between">
                            <span>Financial Liquidity Sync</span>
                            <span className="text-[9px] font-bold text-slate-500">Corporate Buffer: ₹{(ledger.POLICY_VALIDATOR.financial_liquidity?.corporate_buffer_available ?? 100000).toLocaleString('en-IN')}</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4">
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Remaining Sum Insured</span>
                              <span className="text-xs font-black text-slate-800 block mt-0.5">
                                ₹{(ledger.POLICY_VALIDATOR.financial_liquidity?.remaining_sum_insured ?? 500000).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Cumulative Bonus</span>
                              <span className="text-xs font-black text-emerald-600 block mt-0.5">
                                + ₹{(ledger.POLICY_VALIDATOR.financial_liquidity?.cumulative_bonus_earned ?? 50000).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Total Active Coverage Pool</span>
                              <span className="text-xs font-black text-slate-800 block mt-0.5">
                                ₹{((ledger.POLICY_VALIDATOR.financial_liquidity?.remaining_sum_insured ?? 500000) + (ledger.POLICY_VALIDATOR.financial_liquidity?.cumulative_bonus_earned ?? 50000)).toLocaleString('en-IN')}
                              </span>
                            </div>
                          </div>
                        </div>

                        {ledger.POLICY_VALIDATOR.adjudication_verdict && (
                          <div className={`p-4 rounded-xl border text-left ${
                            ledger.POLICY_VALIDATOR.adjudication_verdict.pass_status ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' : 'bg-red-50/50 border-red-100 text-red-800'
                          }`}>
                            <div className="text-[9px] font-black uppercase tracking-widest flex items-center gap-1">
                              {ledger.POLICY_VALIDATOR.adjudication_verdict.pass_status ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                              Contract Verdict: {ledger.POLICY_VALIDATOR.adjudication_verdict.pass_status ? 'Verified & Underwritten' : 'Eligibility Hold / Reject'}
                            </div>
                            <p className="text-xs font-medium mt-1">
                              {ledger.POLICY_VALIDATOR.adjudication_verdict.flag_reason || 'Policy contract is in active alignment with clinical estimate codes. General coverage approved.'}
                            </p>
                          </div>
                        )}
                        
                        {/* JSON Output Panel */}
                        <AgentDetailsPanel agentName="POLICY_VALIDATOR" payload={ledger.POLICY_VALIDATOR} />
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 text-xs">
                        Audit pending. Policy Validator Agent is checking waiting clauses and limits...
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 0.5. TPA Validator Tab */}
                {activeStepIndex === 4 && (
                  <motion.div
                    key="tpa"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Database className="text-blue-600" size={18} />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">TPA & Network Provider Audit</h4>
                      </div>
                      
                      {ledger.TPA_VALIDATOR ? (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                          <CheckCircle size={12} /> Validated
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic">Awaiting node execution...</div>
                      )}
                    </div>

                    {ledger.TPA_VALIDATOR ? (
                      <div className="space-y-5">
                        {/* Dynamic Network Status Indicator */}
                        <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm text-left flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                          <div>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">Active Network Tier</span>
                            <span className={`text-xs font-black px-3 py-1.5 rounded-lg border inline-block ${
                              ledger.TPA_VALIDATOR.network_tier === 'GIPSA_NETWORK' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : ledger.TPA_VALIDATOR.network_tier === 'PPN_TIER_1'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200 font-extrabold animate-pulse'
                            }`}>
                              {ledger.TPA_VALIDATOR.network_tier === 'GIPSA_NETWORK' && '🟢 GIPSA NETWORK'}
                              {ledger.TPA_VALIDATOR.network_tier === 'PPN_TIER_1' && '🟢 PPN / APPROVED TIER-1'}
                              {ledger.TPA_VALIDATOR.network_tier === 'NON_NETWORK' && '🔴 NON-NETWORK WARNING'}
                            </span>
                          </div>
                          
                          <div className="text-left sm:text-right">
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-1">TPA Member ID / UHID</span>
                            <span className="text-xs font-bold font-mono text-slate-800 bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                              {ledger.TPA_VALIDATOR.tpa_member_id || 'USHI-9920-X1'}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Corporate Profile Section */}
                          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm text-left space-y-3">
                            <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">
                              Corporate Profile
                            </h5>
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Employer Entity</span>
                              <span className="text-xs font-extrabold text-slate-800">{ledger.TPA_VALIDATOR.corporate_account || 'Apex Technologies'}</span>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Co-Payment Waiver</span>
                              <span className="text-xs font-bold text-emerald-600">Active (100% Waiver for Tier-1 facilities)</span>
                            </div>
                          </div>

                          {/* Room Rent Ceiling Widget */}
                          <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm text-left space-y-3">
                            <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">
                              Negotiated Tariff Cap Controls
                            </h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[8px] font-bold text-slate-400 uppercase block">Room Rent Max / Day</span>
                                <span className="text-xs font-extrabold text-slate-800">
                                  ₹{(ledger.TPA_VALIDATOR.room_rent_ceiling ?? 8000).toLocaleString('en-IN')}
                                </span>
                              </div>
                              <div>
                                <span className="text-[8px] font-bold text-slate-400 uppercase block">ICU Rent Max / Day</span>
                                <span className="text-xs font-extrabold text-slate-800">
                                  ₹{(ledger.TPA_VALIDATOR.icu_rent_ceiling ?? 15000).toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                            <div>
                              <span className="text-[8px] font-bold text-slate-400 uppercase block">Tariff Compliance</span>
                              <span className={`text-[10px] font-black uppercase ${
                                ledger.TPA_VALIDATOR.tariff_compliance === 'COMPLIANT' ? 'text-emerald-600' : 'text-rose-600'
                              }`}>
                                {ledger.TPA_VALIDATOR.tariff_compliance || 'COMPLIANT'}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Out-of-Network Fallback Trigger */}
                        {ledger.TPA_VALIDATOR.network_tier === 'NON_NETWORK' && (
                          <div className="bg-rose-50/70 border-2 border-dashed border-rose-200 rounded-2xl p-5 text-left space-y-3">
                            <div className="flex items-start gap-2.5 text-rose-800">
                              <AlertTriangle className="shrink-0 mt-0.5" size={16} />
                              <div>
                                <span className="text-[9px] font-black uppercase tracking-widest block">Out-Of-Network Facility Alert</span>
                                <p className="text-xs font-medium mt-0.5 leading-relaxed">
                                  This hospital does not belong to the approved GIPSA or PPN directory for cashless settlements under policy class POL-001-22445566. Proceeding with a cashless claim here is blocked by auto-underwriting limits.
                                </p>
                              </div>
                            </div>
                            <div className="pt-1.5 flex justify-end">
                              <button 
                                onClick={() => alert("Redirecting to out-of-network reimbursement channel...")}
                                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                              >
                                REQUEST MANUAL OUT-OF-NETWORK REIMBURSEMENT
                                <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        )}
                        
                        {/* JSON Output Panel */}
                        <AgentDetailsPanel agentName="TPA_VALIDATOR" payload={ledger.TPA_VALIDATOR} />
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-400 text-xs">
                        Audit pending. TPA Validator Agent is cross-referencing facility coordinates and package pricing contracts...
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 1. Medical Validator Tab */}
                {activeStepIndex === 5 && (
                  <motion.div
                    key="medical"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Shield className="text-blue-600" size={18} />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Clinical Markers Audit</h4>
                      </div>
                      
                      {ledger.MEDICAL_VALIDATOR ? (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <CheckCircle size={12} /> Validated
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic">Awaiting node execution...</div>
                      )}
                    </div>

                    {/* Code Parameters Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">ICD CODE</div>
                        <div className="text-sm font-black text-slate-800 mt-1">
                          {getAgentData('MEDICAL_VALIDATOR', 'icd_code', '—')}
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">BODY CODE</div>
                        <div className="text-sm font-black text-slate-800 mt-1">
                          {getAgentData('MEDICAL_VALIDATOR', 'body_code', '—')}
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">INJURY CODE</div>
                        <div className="text-sm font-black text-slate-800 mt-1">
                          {getAgentData('MEDICAL_VALIDATOR', 'injury_code', '—')}
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-sm">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">CAUSE CODE</div>
                        <div className="text-sm font-black text-slate-800 mt-1">
                          {getAgentData('MEDICAL_VALIDATOR', 'cause_code', '—')}
                        </div>
                      </div>
                    </div>

                    {/* AI Reasoning box */}
                    <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm space-y-2">
                      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">AI Validation Rationale</div>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        {getAgentData('MEDICAL_VALIDATOR', 'reasoning', 'Clinic documentation audit pending queue execution.')}
                      </p>
                    </div>

                    {/* Clinical stay notes if present */}
                    {ledger.TREATMENT_VALIDATOR && (
                      <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-left">
                        <div className="text-[9px] font-black text-blue-500 uppercase tracking-widest">TREATMENT & STAY VERIFICATION</div>
                        <p className="text-xs text-slate-600 font-medium mt-1">
                          {ledger.TREATMENT_VALIDATOR.clinical_notes}
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* 2. Litigation & Compliance Tab */}
                {activeStepIndex === 6 && (
                  <motion.div
                    key="litigation"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="text-indigo-600" size={18} />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Litigation Risk Profile</h4>
                      </div>
                      {ledger.LITIGATION_COMPLIANCE ? (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                          <CheckCircle size={12} /> Checked
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic">Awaiting node execution...</div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">LIKELIHOOD OF LITIGATION</div>
                        <div className={`text-base font-black uppercase ${
                          getAgentData('LITIGATION_COMPLIANCE', 'litigation_probability', '') === 'High' ? 'text-rose-600' : 'text-slate-800'
                        }`}>
                          {getAgentData('LITIGATION_COMPLIANCE', 'litigation_probability', 'Pending')}
                        </div>
                        <div className="pt-2">
                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">CONTRIBUTING FACTORS</div>
                          <ul className="list-disc pl-4 text-[10px] text-slate-500 font-semibold space-y-1">
                            {ledger.LITIGATION_COMPLIANCE?.contributing_factors?.map((f, i) => (
                              <li key={i}>{f}</li>
                            )) || <li>No analysis generated</li>}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">REGULATORY COMPLIANCE STATUS</div>
                        <div className="text-sm font-black text-emerald-600 flex items-center gap-1.5">
                          <CheckCircle size={14} /> {getAgentData('LITIGATION_COMPLIANCE', 'regulatory_compliance', 'Pending')}
                        </div>
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">LEGAL REASONING</div>
                        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                          {getAgentData('LITIGATION_COMPLIANCE', 'legal_reasoning', 'Auditing timeline delays or policy clauses.')}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. Subrogation Analysis Tab */}
                {activeStepIndex === 7 && orchestratorStatus !== 'COMPLETED' && (
                  <motion.div
                    key="subrogation"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Database className="text-teal-600" size={18} />
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Subrogation & Liability Scan</h4>
                      </div>
                      {ledger.SUBROGATION_AGENT ? (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-full">
                          <CheckCircle size={12} /> Checked
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic">Awaiting node execution...</div>
                      )}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-4.5 shadow-sm space-y-4">
                      <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-3">
                        <div>
                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">RECOVERY STATUS</div>
                          <span className="text-xs font-bold text-slate-600">
                            {ledger.SUBROGATION_AGENT?.third_party_liability ? 'Third-Party Recovery Active' : 'No Subrogation Recovery'}
                          </span>
                        </div>
                        <div>
                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">EVENT TYPE</div>
                          <span className="text-xs font-bold text-slate-600">
                            {getAgentData('SUBROGATION_AGENT', 'cause_of_event', 'Unknown')}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">LIABILITY CONCLUSIONS</div>
                        <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                          {getAgentData('SUBROGATION_AGENT', 'liability_conclusion', 'Awaiting subrogation agent checks.')}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">LINKED DOCUMENTS IN RECORD</div>
                        <div className="flex gap-2 flex-wrap">
                          {ledger.SUBROGATION_AGENT?.linked_documents?.map((d, i) => (
                            <span key={i} className="text-[10px] font-mono bg-slate-100 border border-slate-200 text-slate-500 px-2 py-1 rounded">
                              📄 {d}
                            </span>
                          )) || <span className="text-[10px] text-slate-400">None</span>}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. Terminal Output View Tab */}
                {(activeStepIndex === 7 && orchestratorStatus === 'COMPLETED') && (
                  <motion.div
                    key="terminal"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="space-y-5"
                  >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <IndianRupee className="text-emerald-600" size={18} />
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Cashless Pre-Auth Settlement</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                      
                      {/* Email draft composer (Left section) */}
                      <div className="md:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Mail size={12} className="text-slate-400" /> Correspondence Draft (TPA Notification)
                        </div>
                        
                        <textarea
                          value={draftEmail}
                          onChange={(e) => setDraftEmail(e.target.value)}
                          disabled={isCorrespondenceSent}
                          className="w-full h-[150px] p-3 border border-slate-200 focus:outline-none focus:border-emerald-600 rounded-lg text-[11px] font-mono leading-relaxed"
                        />

                        <button
                          onClick={async () => {
                            setIsSendingEmail(true);
                            try {
                              const res = await fetch('http://localhost:8000/api/v1/claims/send_email', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ body: draftEmail })
                              });
                              const data = await res.json();
                              if (data.success) {
                                setIsCorrespondenceSent(true);
                                if (onLog) onLog({ text: '[Notification] Correspondence email sent to Network Desk successfully.', type: 'system' });
                              } else {
                                if (onLog) onLog({ text: `[Error] Failed to send email: ${data.error}`, type: 'error' });
                              }
                            } catch (e) {
                              if (onLog) onLog({ text: `[Error] Failed to send email: ${e.message}`, type: 'error' });
                            } finally {
                              setIsSendingEmail(false);
                            }
                          }}
                          disabled={isCorrespondenceSent || isSendingEmail}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-md ${
                            isCorrespondenceSent || isSendingEmail
                              ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'
                          }`}
                        >
                          {isSendingEmail ? (
                            <>
                              <Loader2 size={14} className="animate-spin" /> Sending...
                            </>
                          ) : isCorrespondenceSent ? (
                            <>
                              <CheckCircle size={14} /> Sent Successfully
                            </>
                          ) : (
                            <>
                              <Send size={12} /> Send Correspondence ▻
                            </>
                          )}
                        </button>
                      </div>

                      {/* Payment/Payout totals (Right section) */}
                      <div className="md:col-span-5 space-y-4">
                        
                        {/* NET payout */}
                        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 shadow-sm text-left">
                          <div className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">NET PAYOUT APPROVED</div>
                          <div className="text-xl font-black text-emerald-700 mt-1">
                            ₹{getAgentData('PAYMENT_AGENT', 'approved_amount', 0).toLocaleString('en-IN')}.00
                          </div>
                          <p className="text-[9px] font-medium text-emerald-600 mt-1">
                            Ref: {getAgentData('PAYMENT_AGENT', 'neft_routing_string', '—')}
                          </p>
                        </div>

                        {/* Verification checklist */}
                        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-2">
                          <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <CheckSquare size={11} /> VERIFICATION CHECKLIST
                          </div>
                          
                          <div className="space-y-1.5 text-[10px] text-slate-600 font-bold">
                            <div className="flex items-center gap-1.5">
                              <CheckCircle className="text-emerald-500" size={12} />
                              <span>Identity Parity Verification Passed</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <CheckCircle className="text-emerald-500" size={12} />
                              <span>Sum Insured Ceiling Cap Satisfied</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <CheckCircle className="text-emerald-500" size={12} />
                              <span>Clinical Coding Checked (ICD-11)</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <CheckCircle className="text-emerald-500" size={12} />
                              <span>TPA Network Hospital Confirmed</span>
                            </div>
                          </div>
                        </div>

                      </div>

                    </div>
                  </motion.div>
                )}

                {orchestratorStatus === 'COMPLETED' && (
                  <div className="mt-6 bg-white border border-slate-200 rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200">
                          <Bot size={16} />
                        </div>
                        <h3 className="font-bold text-slate-800">AI Claim Auditor Report</h3>
                      </div>
                      {isGeneratingReport && (
                        <div className="flex items-center gap-2 text-xs font-bold text-indigo-500">
                          <Loader2 size={14} className="animate-spin" /> Synthesizing...
                        </div>
                      )}
                      {!isGeneratingReport && aiReport && (
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          aiReport.risk_level === 'Low' ? 'bg-emerald-50 text-emerald-600' : 
                          aiReport.risk_level === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                        }`}>
                          Risk: {aiReport.risk_level}
                        </span>
                      )}
                    </div>
                    
                    {!isGeneratingReport && aiReport && (
                      <div className="space-y-5">
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {aiReport.overall_summary}
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                            <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-3 flex items-center gap-1.5"><CheckCircle2 size={12}/> Positive Indicators</h4>
                            <ul className="space-y-2">
                              {aiReport.good_points.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                                  <span className="text-emerald-500 mt-0.5">•</span> {pt}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                            <h4 className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-3 flex items-center gap-1.5"><AlertTriangle size={12}/> Red Flags & Concerns</h4>
                            <ul className="space-y-2">
                              {aiReport.bad_points.map((pt, i) => (
                                <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                                  <span className="text-rose-500 mt-0.5">•</span> {pt}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between mt-2">
                          <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">FINAL RECOMMENDATION</div>
                          <div className="font-bold text-indigo-700 text-sm">{aiReport.recommendation}</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </AnimatePresence>
            </div>

          </div>

          {/* Bottom Action bar */}
          <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between flex-wrap gap-4">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              {orchestratorStatus === 'COMPLETED' 
                ? 'Claim fully processed and NEFT dispatched.' 
                : `Active Node: ${currentNode || 'Awaiting Pipeline Initialisation'}`}
            </span>

            {orchestratorStatus === 'COMPLETED' && (
              <button 
                onClick={onComplete}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-100 flex items-center gap-1"
              >
                Transmit to Payer Network
                <ArrowRight size={14} />
              </button>
            )}

            {waitingForUser && (
              <button 
                onClick={() => {
                  if (resumeSimulationRef.current) resumeSimulationRef.current();
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-100 flex items-center gap-1"
              >
                Proceed to Next Node
                <ArrowRight size={14} />
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

export default ClaimOrchestratorConsole;
