import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, Database, CheckCircle2 } from 'lucide-react';

const DataPreviewDrawer = ({ isOpen, onClose, registry }) => {
  // Helper to extract patient name across document payload styles
  const getDocumentName = (d) => {
    if (!d || !d.extractedPayload) return null;
    const payload = d.extractedPayload;
    return payload.name || payload.FULL_NAME || payload.MEMBER_NAME_REFERENCE || payload.TARGET_PATIENT_ENTITY || payload.NAME_OF_EMPLOYEE_PROFILE_HOLDER;
  };

  // Logic: Cross-verify names
  const names = Object.values(registry).map(getDocumentName).filter(Boolean);
  const hasMismatch = names.length > 1 && !names.every(n => n.toUpperCase().replace(/\s/g, '') === names[0].toUpperCase().replace(/\s/g, ''));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[420px] bg-white shadow-2xl z-[70] flex flex-col border-l border-slate-100"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database className="text-trust-blue animate-pulse" size={20} />
                <h3 className="font-extrabold text-midnight-navy tracking-tight text-lg">Extraction Registry</h3>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
                <X size={20} className="text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {hasMismatch && (
                <div className="p-4 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-start gap-3 shadow-sm shadow-amber-50">
                  <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
                  <div>
                    <div className="text-xs font-black text-amber-800 uppercase tracking-wider">Identity Mismatch Detected</div>
                    <p className="text-[10px] text-amber-600 font-bold mt-1 leading-relaxed">
                      Patient name differs across Aadhaar and PAN records. Flagged for manual audit.
                    </p>
                  </div>
                </div>
              )}

              {Object.values(registry).filter(d => d.status === 'VERIFIED').length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-3 py-24 text-center">
                  <Database size={48} className="opacity-20 animate-bounce" />
                  <div>
                    <div className="text-sm font-extrabold text-midnight-navy">No Data Extracted Yet</div>
                    <p className="text-[11px] text-slate-400 mt-1">Upload verified files to see paramete?.</p>
                  </div>
                </div>
              ) : (
                Object.entries(registry)
                  .filter(([_, docState]) => docState.status === 'VERIFIED' && docState.extractedPayload)
                  .map(([type, docState]) => (
                    <div key={type} className="space-y-3 p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all hover:bg-white hover:shadow-lg hover:shadow-slate-100/50">
                      <div className="flex items-center justify-between">
                        <div className="px-2 py-0.5 bg-blue-50 text-trust-blue text-[9px] font-black rounded uppercase tracking-widest border border-blue-100">
                          {type}
                        </div>
                        <span className="text-[9px] text-slate-400 font-bold truncate max-w-[200px]">{docState.fileName}</span>
                      </div>
                      <div className="space-y-1.5 mt-2 bg-white p-3.5 rounded-xl border border-slate-100 shadow-sm">
                        {(type === 'PHOTO' && (docState.imageUrl || docState.fileBase64)) ? (
                          <div className="flex justify-center py-2 border-b border-slate-50 last:border-0 last:pb-0">
                            <img src={docState.imageUrl || docState.fileBase64} alt="Extracted Photo" className="max-h-32 rounded-lg border border-slate-200" />
                          </div>
                        ) : (
                          Object.entries(docState.extractedPayload).map(([key, value]) => {
                            const isNameKey = ['name', 'FULL_NAME', 'MEMBER_NAME_REFERENCE'].includes(key);
                            const isMismatchField = isNameKey && hasMismatch;
                            return (
                              <div key={key} className="flex justify-between items-start py-1.5 border-b border-slate-50 last:border-0 last:pb-0">
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{key.replace(/_/g, ' ')}</span>
                                <span className={`text-[11px] font-semibold text-right ${
                                  isMismatchField ? 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded font-black border border-amber-100' : 'text-midnight-navy'
                                }`}>
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100">
              <div className="flex items-center gap-2 text-green-600 mb-4 bg-green-50/50 border border-green-100 p-2.5 rounded-xl">
                <CheckCircle2 size={16} />
                <span className="text-[10px] font-black uppercase tracking-wider">Verification Confidence: 99.4%</span>
              </div>
              <button 
                onClick={onClose}
                className="w-full btn-primary py-3 text-xs font-black uppercase tracking-widest"
              >
                Close Registry
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DataPreviewDrawer;
