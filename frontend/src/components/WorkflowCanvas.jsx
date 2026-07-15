import React from 'react';
import { motion } from 'framer-motion';
import AgentNode from './AgentNode';
import { ArrowRight } from 'lucide-react';

const WorkflowCanvas = ({ activeNodeId, workflowEdges }) => {
  // A simple visual representation of the DAG using Flexbox
  
  const nodes = [
    { id: 'FNOL_AGENT', label: 'FNOL Agent', icon: 'FileText' },
    { id: 'POLICY_VALIDATOR', label: 'Policy Validator', icon: 'Shield' },
    { id: 'MEDICAL_VALIDATOR', label: 'Medical Validator', icon: 'Activity' },
    { id: 'FRAUD_DETECTOR', label: 'Fraud Detector', icon: 'AlertTriangle' },
    { id: 'TPA_VALIDATOR', label: 'TPA Validator', icon: 'Database' },
    { id: 'BILLING_VALIDATOR', label: 'Billing Validator', icon: 'IndianRupee' },
    { id: 'SETTLEMENT_AGENT', label: 'Settlement Agent', icon: 'CheckCircle' }
  ];

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 overflow-x-auto shadow-inner">
      <div className="flex items-center gap-4 min-w-max">
        {nodes.map((node, index) => (
          <React.Fragment key={node.id}>
            <AgentNode 
              nodeId={node.id}
              label={node.label}
              icon={node.icon}
              isActive={activeNodeId === node.id}
              isCompleted={nodes.findIndex(n => n.id === activeNodeId) > index || activeNodeId === 'COMPLETED'}
            />
            {index < nodes.length - 1 && (
              <motion.div
                initial={{ opacity: 0.3 }}
                animate={{ 
                  opacity: (nodes.findIndex(n => n.id === activeNodeId) > index || activeNodeId === 'COMPLETED') ? 1 : 0.3,
                  x: [0, 5, 0] 
                }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="text-slate-300"
              >
                <ArrowRight size={24} className={(nodes.findIndex(n => n.id === activeNodeId) > index || activeNodeId === 'COMPLETED') ? "text-blue-500" : ""} />
              </motion.div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default WorkflowCanvas;
