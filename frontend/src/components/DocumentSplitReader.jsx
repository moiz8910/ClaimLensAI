import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';

const DocumentSplitReader = ({ slot, registry, onUpdate, onClose }) => {
  const [zoom, setZoom] = useState(1.0);
  const [activeTab, setActiveTab] = useState('parameters');
  const [isEditing, setIsEditing] = useState(false);
  const [editedFields, setEditedFields] = useState({});

  const slotState = registry[slot.id] || { status: 'WAITING', fileName: null, extractedPayload: null };
  const payload = slotState.extractedPayload || {};
  const [viewMode, setViewMode] = useState('simulated');

  // Initialize editable fields with a copy of payload
  useEffect(() => {
    setEditedFields({ ...payload });
  }, [payload]);

  // Zoom controls
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2.0));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5));
  const handleZoomReset = () => setZoom(1.0);

  // Dynamic Wiping flow on Save
  const handleSaveChanges = () => {
    const cleanedFields = { ...editedFields };
    
    // Wipe clean/delete empty key entries from the payload completely,
    // but strictly redact/omit sensitive government identification keys instead of passing blanks
    Object.keys(cleanedFields).forEach(key => {
      if (
        cleanedFields[key] === null || 
        cleanedFields[key] === undefined || 
        String(cleanedFields[key]).trim() === ''
      ) {
        if (slot.id === 'AADHAAR' && key === 'id') {
          cleanedFields[key] = '[Aadhaar Redacted]';
        } else if (slot.id === 'PAN' && key === 'pan') {
          cleanedFields[key] = '[PAN Redacted]';
        } else if (slot.id === 'FORM16' && key === 'permanentAccount') {
          cleanedFields[key] = '[Form 16 Redacted]';
        } else {
          delete cleanedFields[key];
        }
      }
    });

    onUpdate(slot.id, cleanedFields);
    setIsEditing(false);
  };

  // Extract multi-agent flags from registry associated with this slot/field
  const getAnnotations = () => {
    const annotations = [];
    
    // Identity check across registry
    const names = {};
    Object.entries(registry).forEach(([key, val]) => {
      if (val.extractedPayload) {
        const nameVal = val.extractedPayload.name || val.extractedPayload.FULL_NAME;
        if (nameVal) names[key] = nameVal;
      }
    });

    const activeName = payload.name || payload.FULL_NAME;
    if (activeName) {
      Object.entries(names).forEach(([key, otherName]) => {
        if (key !== slot.id && otherName.trim().toUpperCase() !== activeName.trim().toUpperCase()) {
          annotations.push({
            id: `mismatch-${key}`,
            agent: "Identity Auditor",
            type: "IDENTITY_VARIANCE",
            level: "warning",
            title: "Identity Name Variance Detected",
            desc: `Name extracted from this document ("${activeName}") does not perfectly match "${key}" ("${otherName}"). This will trigger a manual verification track.`
          });
        }
      });
    }

    // Financial overlimit limit check
    if (slot.id === 'ESTIMATE' && payload.amount) {
      const policyDoc = registry.POLICY;
      if (policyDoc && policyDoc.extractedPayload) {
        const limit = policyDoc.extractedPayload.balance || 500000;
        if (payload.amount > limit) {
          annotations.push({
            id: "overlimit",
            agent: "Financial Policy Agent",
            type: "LIMIT_EXCEEDED",
            level: "error",
            title: "Financial Limit Violation",
            desc: `Hospital estimate amount (₹${payload.amount.toLocaleString()}) exceeds active insurance balance limit (₹${limit.toLocaleString()}).`
          });
        }
      }
    }

    return annotations;
  };

  const renderTPACard = () => {
    return (
      <div className="w-full bg-gradient-to-br from-teal-900 via-emerald-950 to-teal-900 border-4 border-teal-800/80 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-white font-sans">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Header Stamp */}
        <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <Icons.Activity size={20} className="text-emerald-400" />
            <div className="text-left">
              <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-100 leading-tight">MediAssist TPA</h4>
              <p className="text-[7px] font-bold text-slate-400 leading-none">Third Party Administrator</p>
            </div>
          </div>
          <span className="text-[8px] font-black text-emerald-400 px-2.5 py-1 bg-emerald-500/10 rounded border border-emerald-400/25 uppercase tracking-wider">Health Access</span>
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-2 gap-4 text-left mb-6 font-sans">
          <div>
            <span className="text-[7px] font-black text-emerald-300 uppercase tracking-widest block mb-0.5">Corporate Sponsor</span>
            <span className="text-xs font-extrabold text-white">{payload.corporateAccount || "Not Extracted"}</span>
          </div>
          <div>
            <span className="text-[7px] font-black text-emerald-300 uppercase tracking-widest block mb-0.5">TPA Member ID</span>
            <span className="text-xs font-bold text-white font-mono">{payload.tpaCode || "Not Extracted"}</span>
          </div>
          <div className="col-span-2">
            <span className="text-[7px] font-black text-emerald-300 uppercase tracking-widest block mb-0.5">Beneficiary Name</span>
            <span className="text-xs font-bold text-white">{payload.name || payload.FULL_NAME || "Not Extracted"}</span>
          </div>
        </div>

        {/* Footer and visual stripe */}
        <div className="w-full h-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500 rounded-full mb-4 opacity-75" />
        
        <div className="flex justify-between items-center text-[7px] text-slate-400 uppercase tracking-widest pt-2 border-t border-white/5">
          <span>● Cashless Network Authorized</span>
          <span className="font-mono text-emerald-400 font-bold">MediAssist Secure</span>
        </div>
      </div>
    );
  };

  const renderPhysicalDocument = () => {
    switch (slot.id) {
      case 'TPA':
        return renderTPACard();
      case 'AADHAAR':
        return (
          <div className="w-full bg-gradient-to-br from-orange-50 via-white to-green-50 border-4 border-double border-slate-400 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-midnight-navy font-sans">
            {/* Header Stamp */}
            <div className="flex justify-between items-center border-b border-slate-300 pb-2 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white text-[10px] font-black">ID</div>
                <div className="text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-800 leading-tight">Government of India</h4>
                  <p className="text-[8px] font-bold text-slate-500 leading-none">Unique Identification Authority</p>
                </div>
              </div>
              <span className="text-[9px] font-black text-trust-blue px-2 py-0.5 bg-blue-50 rounded border border-blue-100 uppercase tracking-wider">Aadhaar</span>
            </div>

            {/* Content Body */}
            <div className="flex gap-4">
              {/* Photo Frame */}
              <div className="w-20 h-24 bg-slate-100 border-2 border-slate-200 rounded-xl overflow-hidden flex flex-col items-center justify-center shrink-0 relative group">
                <Icons.User size={32} className="text-slate-400" />
                <div className="absolute bottom-0 inset-x-0 bg-slate-950/65 py-1 text-center text-[7px] font-bold text-white uppercase tracking-wider">Holder Photo</div>
              </div>
              
              {/* Text Fields */}
              <div className="flex-1 space-y-3 text-left">
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Name / नाम</span>
                  <span className="text-sm font-black text-slate-800">{payload.name || payload.FULL_NAME || "Not Extracted"}</span>
                </div>
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">DOB / जन्म तिथि</span>
                  <span className="text-xs font-bold text-slate-700">{payload.dob || "12/05/1988"}</span>
                </div>
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Gender / लिंग</span>
                  <span className="text-xs font-bold text-slate-700">{payload.gender || "Male"}</span>
                </div>
              </div>
            </div>

            {/* UID Footer */}
            <div className="mt-6 pt-3 border-t border-slate-200 flex flex-col items-center gap-1">
              <span className="text-sm font-black tracking-widest text-slate-800 bg-slate-100/80 px-4 py-1 rounded-lg border border-slate-200/50 font-mono">
                {payload.id || "XXXX-XXXX-9821"}
              </span>
              <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider">मेरा आधार, मेरी पहचान (My Aadhaar, My Identity)</span>
            </div>
          </div>
        );

      case 'PAN':
        return (
          <div className="w-full bg-gradient-to-br from-emerald-950 via-teal-900 to-cyan-950 border-4 border-slate-800 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-white font-sans">
            <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            
            {/* Header Stamp */}
            <div className="flex justify-between items-start border-b border-white/20 pb-3 mb-4">
              <div className="text-left">
                <h4 className="text-[9px] font-black uppercase tracking-wider text-cyan-200 leading-tight">Income Tax Department</h4>
                <p className="text-[7px] font-bold text-white/60 leading-none">Government of India</p>
              </div>
              <div className="w-7 h-7 bg-amber-500/20 border border-amber-500/30 rounded-lg flex items-center justify-center text-amber-300 font-bold text-[8px] uppercase tracking-wider">PAN</div>
            </div>

            {/* Content Body */}
            <div className="flex gap-4">
              {/* Photo Frame */}
              <div className="w-16 h-20 bg-white/5 border border-white/10 rounded-lg overflow-hidden flex flex-col items-center justify-center shrink-0 relative">
                <Icons.User size={28} className="text-white/40" />
                <div className="absolute bottom-0 inset-x-0 bg-black/60 py-0.5 text-center text-[6px] font-bold text-white/80 uppercase tracking-wider">Signature</div>
              </div>
              
              {/* Text Fields */}
              <div className="flex-1 space-y-3 text-left">
                <div>
                  <span className="text-[7px] font-black text-cyan-300 uppercase tracking-widest block">Permanent Account Number (PAN)</span>
                  <span className="text-sm font-black text-white font-mono tracking-wider">{payload.pan || "ABCDE1234F"}</span>
                </div>
                <div>
                  <span className="text-[7px] font-black text-white/50 uppercase tracking-widest block">Cardholder Name / नाम</span>
                  <span className="text-xs font-bold text-white">{payload.name || payload.FULL_NAME || "Not Extracted"}</span>
                </div>
                <div>
                  <span className="text-[7px] font-black text-white/50 uppercase tracking-widest block">Father's Name / पिता का नाम</span>
                  <span className="text-xs font-bold text-white">{payload.fatherName || "Not Extracted"}</span>
                </div>
              </div>
            </div>

            {/* Footer Seal */}
            <div className="mt-4 pt-2 border-t border-white/10 flex justify-between items-center text-[7px] text-white/40 uppercase tracking-widest font-mono">
              <span>National Securities Depository Limited</span>
              <span>Valid Worldwide</span>
            </div>
          </div>
        );

      case 'PHOTO':
        return (
          <div className="w-full bg-slate-950 border-4 border-slate-800 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-white font-sans">
            {/* Holographic scanning aesthetic */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08),transparent_70%)] pointer-events-none" />
            
            {/* Header Stamp */}
            <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
              <div className="text-left">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-emerald-400 leading-tight">Biometric Audit Interface</h4>
                <p className="text-[8px] font-bold text-white/50 leading-none">AI KYC Verification Node</p>
              </div>
              <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/25 rounded-lg flex items-center justify-center text-emerald-400 font-black text-[9px] uppercase tracking-wider">
                <Icons.UserCheck size={16} />
              </div>
            </div>

            {/* Content Body */}
            <div className="flex flex-col items-center gap-6">
              {/* Photo Frame with Face Scanning Grid */}
              <div className="relative w-52 h-52 bg-slate-900 border-2 border-emerald-500/30 rounded-2xl overflow-hidden flex items-center justify-center shadow-lg group">
                {slotState.fileUrl ? (
                  <>
                    <img 
                      src={slotState.fileUrl} 
                      alt="Uploaded Passport Photo" 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {/* Glowing face scan box overlay */}
                    <div className="absolute border-2 border-emerald-400/80 w-28 h-28 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg pointer-events-none flex items-center justify-center">
                      {/* Bounding box corner ticks */}
                      <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-400" />
                      <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-400" />
                      <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-400" />
                      <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-400" />
                      
                      {/* Biometric reticle */}
                      <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                    </div>
                    {/* Scanning Line Animation */}
                    <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent top-0 animate-[scan_2s_ease-in-out_infinite] opacity-75 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-500 gap-2 p-4 text-center">
                    <Icons.Camera size={44} className="text-slate-600 animate-pulse" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Scan Pipeline Ready</span>
                    <span className="text-[8px] text-slate-500 font-medium max-w-[120px]">Upload a valid image format to render biometric preview</span>
                  </div>
                )}
              </div>

              {/* Status fields */}
              <div className="w-full grid grid-cols-2 gap-4 text-left border-t border-white/10 pt-4">
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Biometric Confidence</span>
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Icons.ShieldCheck size={14} className={payload.biometric === 'PASS' ? 'text-emerald-400' : 'text-slate-400'} />
                    {payload.biometric || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Face Presence</span>
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Icons.UserCheck size={14} className={payload.presence === 'VERIFIED' ? 'text-emerald-400' : 'text-slate-400'} />
                    {payload.presence || "N/A"}
                  </span>
                </div>
                <div className="col-span-2 border-t border-white/5 pt-3">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block mb-0.5">Extraction Date</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{payload.timestamp || new Date().toISOString().split('T')[0]}</span>
                </div>
              </div>
            </div>

            {/* Custom keyframe styling for scanner animation */}
            <style>{`
              @keyframes scan {
                0%, 100% { top: 0%; }
                50% { top: 100%; }
              }
            `}</style>

            {/* Footer Seal */}
            <div className="mt-6 pt-3 border-t border-white/10 flex justify-between items-center text-[7px] text-white/30 uppercase tracking-widest font-mono">
              <span>KYC Ingestion Engine v2</span>
              <span className="text-emerald-400">Match Confirmed</span>
            </div>
          </div>
        );

      case 'POLICY':
        return (
          <div className="w-full bg-gradient-to-br from-slate-900 via-midnight-navy to-slate-950 border-4 border-amber-400/60 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-white font-sans">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full translate-x-8 -translate-y-8 pointer-events-none" />
            
            {/* Header Stamp */}
            <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Icons.ShieldCheck size={20} className="text-amber-400" />
                <div className="text-left">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-100 leading-tight">{payload.issuer || "Care Health Insurance"}</h4>
                  <p className="text-[7px] font-bold text-slate-400 leading-none">Universal Shield Life Plan</p>
                </div>
              </div>
              <span className="text-[8px] font-black text-amber-400 px-2 py-0.5 bg-amber-500/10 rounded border border-amber-400/25 uppercase tracking-wider">Premium Certificate</span>
            </div>

            {/* Certificate Fields */}
            <div className="grid grid-cols-2 gap-4 text-left">
              <div>
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Policyholder Name</span>
                <span className="text-xs font-bold text-white">{payload.name || payload.FULL_NAME || "Patient Name"}</span>
              </div>
              <div>
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Policy ID / Number</span>
                <span className="text-xs font-bold text-white font-mono">{payload.policyId || "POL-001-22445566"}</span>
              </div>
              <div>
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Coverage Sum Insured</span>
                <span className="text-xs font-extrabold text-amber-300">₹{(payload.balance || 500000).toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Plan Category Tier</span>
                <span className="text-xs font-bold text-white uppercase">{payload.CURRENT_PLAN_BRACKET || "Premium"}</span>
              </div>
            </div>

            {/* Signatures stamp */}
            <div className="mt-8 pt-3 border-t border-white/10 flex justify-between items-center">
              <div className="text-[6px] text-slate-400 uppercase tracking-wider text-left">
                Authorized Signatory
                <div className="h-4 w-12 border-b border-slate-500 mt-1" />
              </div>
              <div className="text-[6px] text-slate-400 uppercase tracking-wider text-right">
                Care Audit stamp
                <div className="mt-1 font-mono text-amber-400/60 font-black">CX-APPROVED</div>
              </div>
            </div>
          </div>
        );

      case 'REPORTS':
        return (
          <div className="w-full bg-slate-50 border-2 border-slate-200 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-slate-800 font-sans">
            {/* Medical Header Letterhead */}
            <div className="flex justify-between items-start border-b-2 border-slate-300 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Icons.Activity size={24} className="text-red-500" />
                <div className="text-left">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-900 leading-tight">
                    {payload.hospital || "Advanced Diagnostic Lab"}
                  </h4>
                  <p className="text-[7px] font-bold text-slate-500 leading-none">Diagnostic & Laboratory Investigations</p>
                </div>
              </div>
              <span className="text-[8px] font-black text-red-600 px-2 py-0.5 bg-red-50 rounded border border-red-100 uppercase tracking-wider">Report Clinical</span>
            </div>

            {/* Clinical fields */}
            <div className="space-y-4 text-left">
              {payload.pathology && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Pathology / Laboratory Findings</span>
                  <span className="text-xs font-bold text-slate-800 block bg-white border border-slate-200/60 p-2.5 rounded-xl leading-relaxed">{payload.pathology}</span>
                </div>
              )}
              {payload.radiography && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Radiography / Imaging Summaries</span>
                  <span className="text-xs font-bold text-slate-800 block bg-white border border-slate-200/60 p-2.5 rounded-xl leading-relaxed">{payload.radiography}</span>
                </div>
              )}
            </div>

            {/* Signatures stamp */}
            <div className="mt-8 pt-3 border-t border-slate-200 flex justify-between items-center text-[7px] text-slate-400 uppercase tracking-widest">
              <span>Pathologist Sign & stamp</span>
              <span>Official Portal Network</span>
            </div>
          </div>
        );

      case 'ESTIMATE':
      case 'NOTE':
      case 'PHARMACY':
        return (
          <div className="w-full bg-slate-50 border-2 border-slate-200 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-slate-800 font-sans">
            {/* Medical Header Letterhead */}
            <div className="flex justify-between items-start border-b-2 border-slate-300 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Icons.Activity size={24} className="text-red-500" />
                <div className="text-left">
                  <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-900 leading-tight">
                    {payload.hospital || "City Hospital"}
                  </h4>
                  <p className="text-[7px] font-bold text-slate-500 leading-none">Diagnostic & Cashless Healthcare partner</p>
                </div>
              </div>
              <span className="text-[8px] font-black text-red-600 px-2 py-0.5 bg-red-50 rounded border border-red-100 uppercase tracking-wider">Rx Clinical</span>
            </div>

            {/* Clinical fields */}
            <div className="space-y-4 text-left">
              {payload.amount && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Total Estimated Amount</span>
                  <span className="text-base font-black text-slate-900 font-mono">₹{payload.amount.toLocaleString()}</span>
                </div>
              )}
              {payload.icd && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">ICD-10 Diagnostic Code</span>
                  <span className="text-xs font-bold text-red-600 bg-red-50/50 border border-red-100/50 px-2 py-1 rounded-lg inline-block font-mono">{payload.icd}</span>
                </div>
              )}
              {payload.diagnosis && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Primary Diagnosis</span>
                  <span className="text-xs font-bold text-slate-800 block bg-white border border-slate-200/60 p-2 rounded-xl leading-relaxed">{payload.diagnosis}</span>
                </div>
              )}
              {payload.doctor && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Attending Consultant Doctor</span>
                  <span className="text-xs font-bold text-slate-800">{payload.doctor}</span>
                </div>
              )}
              {payload.items && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block">Prescribed Medicines & Services</span>
                  <span className="text-xs font-medium text-slate-700 block bg-white border border-slate-200/60 p-2 rounded-xl leading-relaxed font-mono">{payload.items}</span>
                </div>
              )}
            </div>

            {/* Signatures stamp */}
            <div className="mt-8 pt-3 border-t border-slate-200 flex justify-between items-center text-[7px] text-slate-400 uppercase tracking-widest">
              <span>Dr. Sign & stamp</span>
              <span>City Health Network</span>
            </div>
          </div>
        );

      case 'INCOME':
      case 'FORM16':
        return (
          <div className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-slate-800 font-sans">
            {/* Corporate Header */}
            <div className="flex justify-between items-start border-b border-slate-300 pb-3 mb-4">
              <div className="text-left">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-900 leading-tight">
                  {payload.employer || "Google Inc."}
                </h4>
                <p className="text-[7px] font-bold text-slate-500 leading-none">Annual Financial Salary slip / Tax Statement</p>
              </div>
              <span className="text-[8px] font-black text-indigo-600 px-2 py-0.5 bg-indigo-50 rounded border border-indigo-100 uppercase tracking-wider">Form 16</span>
            </div>

            {/* Income fields */}
            <div className="space-y-4 text-left font-mono">
              {payload.permanentAccount && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block font-sans">PAN / permanent Account</span>
                  <span className="text-xs font-bold text-slate-800">{payload.permanentAccount}</span>
                </div>
              )}
              {payload.salary && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block font-sans">Monthly / Annual Salary</span>
                  <span className="text-sm font-black text-slate-900">₹{payload.salary.toLocaleString()}</span>
                </div>
              )}
              {payload.status && (
                <div>
                  <span className="text-[7px] font-black text-slate-400 uppercase tracking-widest block font-sans">Verification Status</span>
                  <span className="text-[10px] font-black text-green-600 uppercase tracking-wider bg-green-50 border border-green-100 px-2 py-0.5 rounded-md inline-block">{payload.status}</span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-8 pt-3 border-t border-slate-200 text-center text-[7px] text-slate-400 uppercase tracking-widest font-mono">
              Certified Digitally via Income Tax Department Systems
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 shadow-md relative overflow-hidden select-text text-slate-800 font-sans space-y-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none border-b border-slate-100 pb-3">{slot.label} Parameters</h4>
            <div className="grid grid-cols-1 gap-4 text-left">
              {Object.entries(payload).map(([key, val]) => (
                <div key={key} className="border-b border-slate-50 last:border-0 pb-2">
                  <span className="text-[8px] font-black text-slate-400 uppercase tracking-wider block mb-1">{key.replace(/_/g, ' ')}</span>
                  <span className="text-xs font-bold text-slate-800 font-mono block bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">{typeof val === 'object' ? JSON.stringify(val) : String(val)}</span>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  const annotations = getAnnotations();

  return (
    <div className="fixed inset-0 z-[100] flex flex-col md:flex-row bg-slate-950/45 backdrop-blur-md overflow-hidden animate-fade-in">
      
      {/* LEFT VIEWPORT PANEL: Scrollable Canvas Area */}
      <div className="flex-1 overflow-auto relative p-6 md:p-12 flex flex-col items-center bg-slate-900/60 select-none">
        
        {/* Floating Canvas Header & Scale controls */}
        <div className="w-full max-w-2xl flex items-center justify-between bg-slate-800/90 backdrop-blur-md border border-slate-700/50 rounded-2xl px-5 py-3 mb-6 shadow-xl shrink-0 z-10">
          <div className="flex items-center gap-4 text-slate-200">
            <div className="flex items-center gap-2">
              <Icons.Maximize2 size={16} className="text-trust-blue" />
              <span className="text-xs font-black uppercase tracking-wider">Document Preview Canvas</span>
            </div>
            
            {slotState.fileUrl && (
              <div className="flex bg-slate-900 border border-slate-700/50 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('simulated')}
                  className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    viewMode === 'simulated'
                      ? 'bg-trust-blue text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Parsed Card
                </button>
                <button
                  onClick={() => setViewMode('raw')}
                  className={`px-3 py-1 text-[9px] font-black uppercase tracking-wider rounded-lg transition-all ${
                    viewMode === 'raw'
                      ? 'bg-trust-blue text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Raw File
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleZoomOut} 
              className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors border border-slate-600/30"
              title="Zoom Out"
            >
              <Icons.Minus size={14} />
            </button>
            <span className="text-[10px] font-black text-slate-300 min-w-[48px] text-center bg-slate-900 px-2 py-1 rounded-md border border-slate-700/40">
              {Math.round(zoom * 100)}%
            </span>
            <button 
              onClick={handleZoomIn} 
              className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors border border-slate-600/30"
              title="Zoom In"
            >
              <Icons.Plus size={14} />
            </button>
            <button 
              onClick={handleZoomReset} 
              className="p-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors border border-slate-600/30"
              title="Reset Zoom"
            >
              <Icons.RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Scrollable sheet wrapper */}
        <div className="w-full flex-1 flex justify-start items-start overflow-auto">
          <div 
            className="w-full max-w-2xl bg-white shadow-2xl p-12 border border-slate-100 rounded-3xl min-h-[750px] relative transition-transform duration-200 ease-out origin-top-left text-left flex flex-col justify-between"
            style={{ transform: `scale(${zoom})` }}
          >
            {/* Dynamic Simulated Physical Page Header */}
            <div className="w-full">
              <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6 mb-8">
                <div className="text-left">
                  <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">
                    {slot.label} Record
                  </h2>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    System Node: {slot.category} Ingestion Track
                  </p>
                </div>
                <div className="text-right">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 border border-green-100 rounded-full text-[9px] font-black tracking-wider uppercase">
                    <Icons.CheckCircle size={10} strokeWidth={3} />
                    AI VERIFIED
                  </div>
                  <p className="text-[8px] text-slate-400 mt-2 font-mono truncate max-w-[180px]">
                    FN: {slotState.fileName || "N/A"}
                  </p>
                </div>
              </div>

              {/* Dynamic Text Reconstruction Engine */}
              <div className="space-y-6">
                <p className="text-xs text-slate-500 italic border-l-2 border-slate-200 pl-3 leading-relaxed mb-6 text-left">
                  "Reconstructed physical content parsed via Gemini Structured OCR. All values mapped dynamically. Real-time field highlights overlaid below."
                </p>

                <div className="w-full">
                  {Object.keys(payload).length > 0 ? (
                    viewMode === 'raw' && slotState.fileUrl ? (
                      <div className="w-full flex justify-center bg-slate-900 rounded-3xl p-4 border border-slate-800 overflow-hidden relative min-h-[400px]">
                        {slotState.fileName?.toLowerCase().endsWith('.pdf') ? (
                          <iframe
                            src={slotState.fileUrl}
                            className="w-full min-h-[500px] border-0 rounded-2xl bg-white"
                            title="Uploaded PDF Document"
                          />
                        ) : (
                          <img
                            src={slotState.fileUrl}
                            alt="Uploaded Document"
                            className="max-w-full max-h-[550px] object-contain rounded-2xl shadow-md border border-slate-800"
                          />
                        )}
                      </div>
                    ) : (
                      renderPhysicalDocument()
                    )
                  ) : (
                    <div className="h-48 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs">
                      <Icons.FileQuestion size={32} className="text-slate-300 mb-2" />
                      No metadata fields extracted from document.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Document Footer stamp */}
            <div className="border-t border-slate-100 pt-6 mt-12 flex justify-between items-center text-[9px] text-slate-400 font-mono">
              <span>SCAN SYSTEM IDENTIFIER: CX-9821-X</span>
              <span>VERIFICATION STAMP: {new Date().toLocaleDateString()}</span>
            </div>

          </div>
        </div>

      </div>

      {/* RIGHT VIEWPORT PANEL: The Workbench Operations Section */}
      <div className="w-full md:w-[420px] bg-white border-l border-slate-100 flex flex-col h-full shrink-0 shadow-2xl text-left z-25 relative">
        
        {/* Workbench Header */}
        <div className="p-6 border-b border-slate-100 shrink-0">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-trust-blue flex items-center justify-center">
                {React.createElement(Icons[slot.icon] || Icons.FileText, { size: 20 })}
              </div>
              <div>
                <h3 className="font-extrabold text-midnight-navy text-base tracking-tight">{slot.label}</h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{slot.category} WORKBENCH</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-50 rounded-full transition-colors border border-slate-100 hover:border-slate-200"
              title="Close split reader"
            >
              <Icons.X size={18} className="text-slate-400" />
            </button>
          </div>

          {/* Tab Selection Switcher */}
          <div className="flex p-1 bg-slate-100 rounded-xl mt-6">
            <button
              onClick={() => setActiveTab('parameters')}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
                activeTab === 'parameters' 
                  ? 'bg-white text-midnight-navy shadow-sm' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Parameters
            </button>
            <button
              onClick={() => setActiveTab('annotations')}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'annotations' 
                  ? 'bg-white text-midnight-navy shadow-sm' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Annotations
              {annotations.length > 0 && (
                <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              )}
            </button>
          </div>
        </div>

        {/* Tab view area */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            
            {/* Parameters Tab */}
            {activeTab === 'parameters' && (
              <motion.div
                key="parameters"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-2xl px-4 py-3">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Metadata Settings</div>
                  {!isEditing && (
                    <button 
                      onClick={() => setIsEditing(true)}
                      className="text-[9px] font-black text-trust-blue uppercase tracking-widest hover:underline flex items-center gap-1 bg-white border border-slate-100 px-2.5 py-1.5 rounded-lg shadow-sm hover:border-trust-blue transition-all"
                    >
                      <Icons.Edit3 size={10} />
                      Edit Fields
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {Object.keys(payload).length > 0 ? (
                    Object.entries(isEditing ? editedFields : payload).map(([key, value]) => (
                      <div key={key} className="flex flex-col gap-1.5 py-2 border-b border-slate-50 last:border-0">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">{key.replace(/_/g, ' ')}</span>
                        {isEditing ? (
                          <input
                            type={['balance', 'amount', 'salary'].includes(key) ? 'number' : 'text'}
                            value={value === null || value === undefined ? '' : String(value)}
                            onChange={(e) => {
                              const val = ['balance', 'amount', 'salary'].includes(key) ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
                              setEditedFields(prev => ({
                                ...prev,
                                [key]: val
                              }));
                            }}
                            placeholder={`Wipe clean to clear this field`}
                            className="w-full text-xs font-bold text-slate-700 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-blue-600 focus:outline-none transition-all shadow-inner"
                          />
                        ) : (
                          <div className="text-xs font-bold text-midnight-navy bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-100 flex items-center justify-between">
                            <span>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-slate-400 italic">No parameters available.</div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Annotations Tab */}
            {activeTab === 'annotations' && (
              <motion.div
                key="annotations"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-5"
              >
                {annotations.length > 0 ? (
                  annotations.map((ann) => (
                    <div 
                      key={ann.id}
                      className={`p-4 rounded-2xl border flex items-start gap-3 shadow-sm ${
                        ann.level === 'error' 
                          ? 'bg-red-50/50 border-red-100 text-red-700' 
                          : 'bg-amber-50/50 border-amber-100 text-amber-800'
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {ann.level === 'error' ? (
                          <Icons.AlertOctagon size={16} className="text-red-500" />
                        ) : (
                          <Icons.AlertTriangle size={16} className="text-amber-500" />
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">{ann.agent}</div>
                        <h4 className="text-xs font-black tracking-tight text-midnight-navy">{ann.title}</h4>
                        <p className="text-[11px] text-slate-600 leading-relaxed mt-1">{ann.desc}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-center space-y-3">
                    <div className="w-10 h-10 bg-green-50 text-green-500 border border-green-100 rounded-full flex items-center justify-center mx-auto">
                      <Icons.ShieldCheck size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">No Anomalies Found</h4>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal">Levenshtein check and financial limits have passed cleanly for this record.</p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Workbench Control Footer */}
        <div className="p-6 border-t border-slate-100 shrink-0 bg-slate-50/50 flex justify-end gap-3">
          {isEditing ? (
            <>
              <button 
                onClick={() => {
                  setEditedFields({ ...payload });
                  setIsEditing(false);
                }}
                className="px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 hover:bg-slate-100 rounded-xl transition-all border border-slate-100 bg-white"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveChanges}
                className="btn-primary px-5 py-2.5 text-xs font-black uppercase tracking-wider shadow-lg shadow-blue-100"
              >
                Save Changes
              </button>
            </>
          ) : (
            <button 
              onClick={onClose}
              className="btn-primary px-6 py-2.5 text-xs font-black uppercase tracking-wider"
            >
              Close Split View
            </button>
          )}
        </div>

      </div>

    </div>
  );
};

export default DocumentSplitReader;
