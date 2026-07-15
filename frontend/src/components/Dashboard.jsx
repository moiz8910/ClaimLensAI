import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, CheckCircle, AlertTriangle, XCircle,
  RefreshCw, FileText, Building2, IndianRupee, Calendar, ShieldCheck
} from 'lucide-react';

const API_BASE = 'http://localhost:8000';

const Dashboard = ({ currentView, onViewChange }) => {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDashboardStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Adding dynamic cache-buster param to ensure fresh data
      const res = await fetch(`${API_BASE}/api/v1/dashboard/stats?_cb=${Date.now()}`);
      if (!res.ok) throw new Error("Failed to fetch dashboard intelligence");
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Cache-busting trigger: fetching whenever the view switches back to 'dashboard'
  useEffect(() => {
    if (currentView === 'dashboard') {
      fetchDashboardStats();
    }
  }, [currentView, fetchDashboardStats]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-100">
            <CheckCircle size={12} /> Approved
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-bold border border-red-100">
            <XCircle size={12} /> Rejected
          </span>
        );
      case 'FLAGGED_FOR_MANUAL_REVIEW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-bold border border-amber-100">
            <AlertTriangle size={12} /> Flagged
          </span>
        );
      case 'INITIALIZED':
      case 'WAITING':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
            <Activity size={12} className="animate-pulse" /> Processing
          </span>
        );
    }
  };

  const stats = data?.stats || {
    totalClaims: 0,
    approvedCount: 0,
    rejectedCount: 0,
    flaggedCount: 0,
    initializedCount: 0,
    fraudPrevented: "0%",
    avgProcessingTime: "0 hrs",
    accuracy: "100%"
  };

  const claims = data?.claims || [];

  return (
    <section className="py-12 bg-slate-50/50 min-h-screen px-6">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h2 className="text-3xl font-black tracking-tight text-midnight-navy font-['Inter'] flex items-center gap-2">
              Claims Control Intelligence
            </h2>
            <p className="text-sm text-slate-500 mt-1">Real-time analytical view of ongoing multi-agent claim settlements.</p>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={fetchDashboardStats} 
              disabled={isLoading}
              className="p-3 border border-slate-100 hover:bg-slate-50 rounded-xl transition-all text-slate-500 bg-white shadow-sm flex items-center justify-center disabled:opacity-50"
            >
              <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            </button>

            <button 
              onClick={() => onViewChange('create_claim')}
              className="btn-primary py-3 px-6 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-blue-100"
            >
              Claims
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-800 rounded-2xl border border-red-100 text-sm font-semibold flex items-center gap-2">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        {/* Dynamic Metric Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {/* Card 1: Total */}
          <motion.div 
            variants={itemVariants} 
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-slate-50 rounded-full translate-x-4 -translate-y-4 -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Volumes</span>
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
                <FileText size={18} />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-black text-midnight-navy">{stats.totalClaims}</div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Aggregated platform submissions</p>
            </div>
          </motion.div>

          {/* Card 2: Approved */}
          <motion.div 
            variants={itemVariants} 
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-green-50/50 rounded-full translate-x-4 -translate-y-4 -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Settled Claims</span>
              <div className="w-9 h-9 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                <IndianRupee size={18} />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-black text-green-600">{stats.approvedCount}</div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Cleared with zero leakage</p>
            </div>
          </motion.div>

          {/* Card 3: Flagged */}
          <motion.div 
            variants={itemVariants} 
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50/50 rounded-full translate-x-4 -translate-y-4 -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Flagged Reviews</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                <AlertTriangle size={18} />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-black text-amber-500">{stats.flaggedCount}</div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Requiring manual TPA audit</p>
            </div>
          </motion.div>

          {/* Card 4: Efficiency */}
          <motion.div 
            variants={itemVariants} 
            className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50/50 rounded-full translate-x-4 -translate-y-4 -z-10 group-hover:scale-110 transition-transform" />
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Adjudication Accuracy</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-trust-blue">
                <ShieldCheck size={18} />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-3xl font-black text-trust-blue">{stats.accuracy}</div>
              <p className="text-[10px] text-slate-400 font-medium mt-1">Audit verification accuracy</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Dynamic Analytics & Secondary Metric Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Registry Table */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-midnight-navy text-lg">Active Claims Registry</h3>
              <span className="text-[10px] font-bold bg-slate-50 text-slate-500 border border-slate-100 rounded-lg px-2.5 py-1">
                {claims.length} total records
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm divide-y divide-slate-100">
                <thead>
                  <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="pb-4 font-black">Claim Details</th>
                    <th className="pb-4 font-black">Provider Network</th>
                    <th className="pb-4 font-black">Requested Amount</th>
                    <th className="pb-4 font-black">Lifecycle State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {claims.length > 0 ? (
                    claims.map((claim) => (
                      <tr key={claim.id} className="group hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 pr-3">
                          <div className="font-extrabold text-midnight-navy group-hover:text-trust-blue transition-colors text-sm">
                            {claim.claimantName}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{claim.id}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-0.5">
                              <Calendar size={10} /> {claim.date}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 pr-3 text-xs text-slate-500 font-medium">
                          <div className="flex items-center gap-1.5">
                            <Building2 size={13} className="text-slate-400" />
                            {claim.hospitalName}
                          </div>
                        </td>
                        <td className="py-4 pr-3 text-sm font-extrabold text-midnight-navy">
                          <div className="flex items-center">
                            ₹{claim.requestedAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                          </div>
                        </td>
                        <td className="py-4">
                          {getStatusBadge(claim.status)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-12 text-center text-slate-400 text-sm">
                        No active claims records found. Initiate a new claim to begin.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational Secondary Analytics Sidecard */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-extrabold text-midnight-navy text-lg">System Metrics</h3>

            <div className="space-y-4">
              {/* Stat 1 */}
              <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Avg Processing Time</span>
                  <div className="text-xl font-black text-midnight-navy mt-0.5">{stats.avgProcessingTime}</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-trust-blue shadow-sm">
                  <Activity size={16} />
                </div>
              </div>

              {/* Stat 2 */}
              <div className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Fraud Prevented Ratio</span>
                  <div className="text-xl font-black text-green-600 mt-0.5">{stats.fraudPrevented}</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-green-600 shadow-sm">
                  <ShieldCheck size={16} />
                </div>
              </div>

              {/* Quick Guide Card */}
              <div className="p-5 bg-gradient-to-tr from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl space-y-3 mt-6">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white text-trust-blue border border-blue-100 rounded-full text-[9px] font-black uppercase tracking-wider">
                  TPA Intelligence
                </span>
                <h4 className="font-bold text-midnight-navy text-sm">Automated Triage Routing</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Claims passing all identity matching, network proximity scoring, and limit caps are approved instantly. Items exceeding policy ceilings or showing biometric mismatch trigger manual TPA reviews.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default Dashboard;
