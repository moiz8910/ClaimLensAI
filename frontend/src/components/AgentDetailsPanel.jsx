import React from 'react';
import { Terminal, Database } from 'lucide-react';

const AgentDetailsPanel = ({ agentName, payload }) => {
  return (
    <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl mt-4">
      {/* Header */}
      <div className="bg-slate-800 px-4 py-3 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal size={14} className="text-emerald-400" />
          <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">{agentName} State</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        </div>
      </div>
      
      {/* JSON Payload */}
      <div className="p-4 bg-[#0F172A] text-left overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
        {payload ? (
          <pre className="text-[11px] leading-relaxed font-mono text-emerald-400/90">
            {JSON.stringify(payload, null, 2)}
          </pre>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <Database size={24} className="mb-2 opacity-50" />
            <span className="text-xs font-medium">Awaiting Execution Data...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentDetailsPanel;
