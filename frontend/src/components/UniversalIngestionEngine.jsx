import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import DocumentSplitReader from './DocumentSplitReader';

import JSZip from 'jszip';

const DOC_SLOTS = [
  { id: 'AADHAAR', label: 'Aadhaar Card', category: 'KYC', icon: 'User' },
  { id: 'PAN', label: 'PAN Card', category: 'KYC', icon: 'CreditCard' },
  { id: 'PHOTO', label: 'Photo', category: 'KYC', icon: 'Camera' },
  { id: 'POLICY', label: 'Policy Card', category: 'Insurance', icon: 'Shield' },
  { id: 'TPA', label: 'TPA E-Card', category: 'Insurance', icon: 'IdCard' },
  { id: 'ESTIMATE', label: 'Hospital Estimate', category: 'Medical', icon: 'FileText' },
  { id: 'NOTE', label: "Doctor's Note", category: 'Medical', icon: 'Stethoscope' },
  { id: 'REPORTS', label: 'Diagnostic Reports', category: 'Medical', icon: 'Activity' },
  { id: 'PHARMACY', label: 'Pharmacy Bills', category: 'Medical', icon: 'Pill' },
  { id: 'INCOME', label: 'Income Proof', category: 'Financial', icon: 'TrendingUp' },
  { id: 'FORM16', label: 'Form 16', category: 'Financial', icon: 'FileCheck' },
];

const UniversalIngestionEngine = ({ registry, onUpload, onDelete, onReplace, onUpdate }) => {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const categories = ['KYC', 'Insurance', 'Medical', 'Financial'];

  // Calculate verification count
  const verifiedCount = Object.values(registry).filter(item => item.status === 'VERIFIED').length;

  const handleZipUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const zip = new JSZip();
      const contents = await zip.loadAsync(file);
      for (const [filename, fileObj] of Object.entries(contents.files)) {
        if (fileObj.dir) continue;
        
        // Find matching slot based on filename
        let matchedDocType = null;
        for (const slot of DOC_SLOTS) {
          if (filename.toUpperCase().includes(slot.id)) {
            matchedDocType = slot.id;
            break;
          }
        }
        
        if (matchedDocType) {
          const blob = await fileObj.async("blob");
          const extractedFile = new File([blob], filename, { type: blob.type });
          onUpload(extractedFile, matchedDocType);
        }
      }
    } catch (err) {
      console.error("Error reading zip", err);
    }
  };

  return (
    <div className="mt-12 space-y-12 text-left">
      <div className="flex items-center justify-between border-b border-slate-100 pb-6">
        <div>
          <h3 className="text-xl font-extrabold text-midnight-navy tracking-tight">Universal Ingestion Engine</h3>
          <p className="text-xs text-slate-500 mt-1">Upload and extract target metadata parameters from all 11 core documents.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group/btn cursor-pointer">
            <input
              type="file"
              accept=".zip"
              className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full"
              onChange={handleZipUpload}
            />
            <button className="px-4 py-2 bg-trust-blue text-white hover:bg-trust-blue-dark rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2">
              <Icons.Archive size={16} />
              Upload ZIP
            </button>
          </div>
          <span className={`px-4 py-2 text-xs font-black rounded-full border transition-all ${
            verifiedCount === 11 
              ? 'bg-green-500 text-white border-green-500' 
              : 'bg-blue-50 text-trust-blue border-blue-100'
          }`}>
            {verifiedCount}/11 VERIFIED
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {categories.map(cat => (
          <div key={cat} className="space-y-4">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">{cat}</h4>
            <div className="space-y-4">
              {DOC_SLOTS.filter(s => s.category === cat).map(slot => {
                const Icon = Icons[slot.icon];
                const slotState = registry[slot.id] || { status: 'WAITING', fileName: null, extractedPayload: null };
                const currentStatus = slotState.status;
                const fileName = slotState.fileName;
                const payload = slotState.extractedPayload;

                return (
                  <div 
                    key={slot.id} 
                    className={`relative rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-blue-600 hover:shadow-lg hover:shadow-blue-50/50 flex flex-col justify-between min-h-[160px]`}
                  >
                    <div>
                      {/* Slot Header */}
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                          currentStatus === 'VERIFIED' ? 'bg-green-500 text-white' :
                          currentStatus === 'ERROR' ? 'bg-red-500 text-white' :
                          currentStatus === 'PROCESSING' ? 'bg-blue-600 text-white animate-pulse' :
                          'bg-slate-50 text-slate-400'
                        }`}>
                          {currentStatus === 'VERIFIED' ? <Icons.Check size={18} strokeWidth={3} /> : currentStatus === 'ERROR' ? <Icons.AlertCircle size={18} strokeWidth={3} /> : React.createElement(Icons[slot.icon] || Icons.FileText, { size: 18 })}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-midnight-navy truncate">{slot.label}</div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                            {currentStatus === 'PROCESSING' ? (
                              <span className="text-trust-blue animate-pulse">Extracting Data...</span>
                            ) : currentStatus === 'VERIFIED' ? (
                              <span className="text-green-600">Verified</span>
                            ) : currentStatus === 'ERROR' ? (
                              <span className="text-red-500">Extraction Failed</span>
                            ) : (
                              <span>Waiting</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* File Name & Preview Text */}
                      {fileName && (
                        <div className="mt-3 text-[11px] font-bold text-slate-500 truncate flex items-center gap-1.5">
                          <Icons.File size={12} className="text-slate-400 shrink-0" />
                          <span>{fileName}</span>
                        </div>
                      )}
                    </div>

                    {/* Interactive States / Control Tray */}
                    <div className="mt-4 pt-3 border-t border-slate-50">
                      {(currentStatus === 'WAITING' || currentStatus === 'ERROR') && (
                        <div className="relative group/btn cursor-pointer">
                          <input
                            type="file"
                            className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full"
                            onChange={(e) => onUpload(e.target.files[0], slot.id)}
                          />
                          <button className={`w-full py-2 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1.5 border ${currentStatus === 'ERROR' ? 'bg-red-50 text-red-500 border-red-100 hover:bg-red-500 hover:border-red-500' : 'bg-slate-50 text-slate-500 hover:bg-trust-blue border-slate-100 group-hover/btn:border-trust-blue'}`}>
                            <Icons.UploadCloud size={14} />
                            {currentStatus === 'ERROR' ? 'Retry Upload' : 'Upload File'}
                          </button>
                        </div>
                      )}

                      {currentStatus === 'PROCESSING' && (
                        <div className="py-2 text-[10px] font-bold text-center text-trust-blue uppercase tracking-wider animate-pulse flex items-center justify-center gap-1.5 bg-blue-50/50 rounded-xl">
                          <Icons.Cpu size={14} className="animate-spin" />
                          AI Agent Extracting Pattern Data...
                        </div>
                      )}

                      {currentStatus === 'VERIFIED' && (
                        <div className="flex gap-2">
                          {/* View details */}
                          <button 
                            onClick={() => {
                              setSelectedSlot(slot);
                            }}
                            className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1 border border-slate-100"
                            title="View Extracted Parameters"
                          >
                            <Icons.Eye size={12} />
                            View
                          </button>
                          
                          {/* Update/Replace */}
                          <div className="relative flex-1">
                            <input
                              type="file"
                              className="absolute inset-0 opacity-0 cursor-pointer z-10 w-full"
                              onChange={(e) => onReplace(e.target.files[0], slot.id)}
                            />
                            <button 
                              className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1 border border-slate-100"
                              title="Replace file"
                            >
                              <Icons.RefreshCw size={12} />
                              Update
                            </button>
                          </div>

                          {/* Delete */}
                          <button 
                            onClick={() => onDelete(slot.id)}
                            className="py-2 px-2.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl text-[9px] font-black uppercase tracking-wider transition-colors flex items-center justify-center border border-red-100/50"
                            title="Delete file"
                          >
                            <Icons.Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Dynamic Split-Screen Document Reader */}
      <AnimatePresence>
        {selectedSlot && (
          <DocumentSplitReader
            slot={selectedSlot}
            registry={registry}
            onUpdate={(slotId, updatedFields) => {
              onUpdate(slotId, updatedFields);
              setSelectedSlot(null);
            }}
            onClose={() => setSelectedSlot(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default UniversalIngestionEngine;
