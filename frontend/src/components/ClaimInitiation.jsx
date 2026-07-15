import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Icons from 'lucide-react';
import { Search, ChevronDown, Check, Info, Hospital, Upload, Link, MapPin, ShieldCheck, ShieldAlert, Navigation } from 'lucide-react';
import { CLAIM_TYPES } from '../config/claimTypes';

const ClaimInitiation = ({ currentType, onTypeChange, selectedNetworkHospital, setSelectedNetworkHospital }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [hospitalRecords, setHospitalRecords] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [userCoords, setUserCoords] = useState(null);
  const [locationStatus, setLocationStatus] = useState('idle'); // 'idle' | 'acquiring' | 'granted' | 'denied'
  const [radiusKm, setRadiusKm] = useState(50);
  
  const selectedConfig = CLAIM_TYPES[currentType];
  
  const acquireLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('unsupported');
      setUserCoords({
        latitude: 18.5913,
        longitude: 73.7389
      });
      setLocationStatus('granted');
      return;
    }
    setLocationStatus('acquiring');
    
    // Safety fallback timeout to clear hangs
    const safetyTimeout = setTimeout(() => {
      console.warn("Geolocation safety timeout triggered, falling back to Pune coordinates.");
      setUserCoords({
        latitude: 18.5913,
        longitude: 73.7389
      });
      setLocationStatus('granted');
    }, 1500);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(safetyTimeout);
        setUserCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocationStatus('granted');
      },
      (error) => {
        clearTimeout(safetyTimeout);
        console.warn("Geolocation acquisition failed, falling back to Pune demo coords", error);
        setUserCoords({
          latitude: 18.5913,
          longitude: 73.7389
        });
        setLocationStatus('granted');
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  useEffect(() => {
    if (selectedConfig.id === 'cashless') {
      acquireLocation();
    }
  }, [currentType]);

  useEffect(() => {
    if (selectedConfig.id !== 'cashless') return;

    const delayDebounce = setTimeout(async () => {
      setIsSearching(true);
      try {
        const dummyData = [
          {
            id: 'hosp_1',
            name: 'Apollo Spectra Hospital',
            address: 'Aundh',
            city: 'Pune',
            distance_km: 2.4,
            is_cashless_approved: true
          },
          {
            id: 'hosp_2',
            name: 'Ruby Hall Clinic',
            address: 'Sassoon Road',
            city: 'Pune',
            distance_km: 8.1,
            is_cashless_approved: true
          },
          {
            id: 'hosp_3',
            name: 'City Care Hospital',
            address: 'Kothrud',
            city: 'Pune',
            distance_km: 4.5,
            is_cashless_approved: false
          }
        ];
        
        let results = dummyData;
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          results = dummyData.filter(h => 
            h.name.toLowerCase().includes(query) || 
            h.address.toLowerCase().includes(query) ||
            h.city.toLowerCase().includes(query)
          );
        }
        
        // Simulate distance filtering loosely if desired, but for dummy data let's just return all
        
        setHospitalRecords(results);
      } catch (err) {
        console.error("Failed searching hospitals", err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, userCoords, radiusKm, currentType]);

  const groupedTypes = useMemo(() => {
    const groups = {};
    Object.entries(CLAIM_TYPES).forEach(([key, value]) => {
      if (!groups[value.category]) groups[value.category] = [];
      if (value.label.toLowerCase().includes(searchTerm.toLowerCase())) {
        groups[value.category].push({ key, ...value });
      }
    });
    return groups;
  }, [searchTerm]);



  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
      <div className="mb-8">
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
          1. Select Claim Category
        </label>
        
        {/* Searchable Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-trust-blue transition-all group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-trust-blue shadow-sm">
                <Check size={18} />
              </div>
              <span className="font-bold text-midnight-navy">{selectedConfig?.label || 'Select Type'}</span>
            </div>
            <ChevronDown size={20} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-2xl z-20 overflow-hidden"
                >
                  <div className="p-3 border-b border-slate-50">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                      <input
                        type="text"
                        placeholder="Search claim types..."
                        className="w-full pl-10 pr-4 py-2 bg-slate-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        autoFocus
                      />
                    </div>
                  </div>
                  
                  <div className="max-h-[400px] overflow-y-auto">
                    {Object.entries(groupedTypes).map(([category, types]) => {
                      const rawCategoryIcon = category === 'Hospitalization' ? Icons.Hospital : 
                                             category === 'Specialized Care' ? Icons.Stethoscope : 
                                             category === 'Benefit & Emergency' ? Icons.ShieldAlert :
                                             Icons.Globe;
                      const CategoryIconComponent = rawCategoryIcon || Icons.Globe;
                      
                      return types.length > 0 && (
                        <div key={category}>
                          <div className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50 flex items-center gap-2">
                            {React.createElement(CategoryIconComponent, { size: 12 })}
                            {category}
                          </div>
                          {types.map((type) => {
                            const TypeIconComponent = Icons[type.steps[0].icon] || Icons.FileText;
                            return (
                              <button
                                key={type.key}
                                onClick={() => {
                                  onTypeChange(type.key);
                                  setIsOpen(false);
                                }}
                                className="w-full flex items-center justify-between px-4 py-4 hover:bg-blue-50 transition-colors text-left border-b border-slate-50 last:border-0"
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`p-2 rounded-lg ${currentType === type.key ? 'bg-trust-blue text-white' : 'bg-slate-100 text-slate-400'}`}>
                                    {React.createElement(TypeIconComponent, { size: 16 })}
                                  </div>
                                  <span className={`text-sm ${currentType === type.key ? 'text-trust-blue font-bold' : 'text-slate-600'}`}>
                                    {type.label}
                                  </span>
                                </div>
                                {currentType === type.key && <Check size={16} className="text-trust-blue" />}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Contextual Fields */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentType}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          className="space-y-6"
        >
          {selectedConfig.id === 'cashless' && (
            <div className="p-6 bg-slate-50/50 border border-slate-100 rounded-3xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-trust-blue">
                  <Hospital size={20} className="stroke-[2.5]" />
                  <span className="text-sm font-black uppercase tracking-wider">Network Hospital Lookup</span>
                </div>
                
                {locationStatus === 'acquiring' && (
                  <span className="text-[10px] text-slate-400 font-bold animate-pulse flex items-center gap-1">
                    <Navigation size={12} className="animate-spin" /> Acquiring Geolocation...
                  </span>
                )}
                {locationStatus === 'granted' && (
                  <span className="text-[10px] text-green-600 font-bold flex items-center gap-1 bg-green-50 px-2 py-1 rounded-md">
                    <MapPin size={12} /> Geolocation Active
                  </span>
                )}
                {(locationStatus === 'denied' || locationStatus === 'idle') && (
                  <button 
                    onClick={acquireLocation}
                    type="button"
                    className="text-[10px] text-trust-blue hover:underline font-bold flex items-center gap-1 bg-blue-50/50 px-2 py-1 rounded-md border border-blue-100"
                  >
                    <Navigation size={12} /> Enable Location Sorting
                  </button>
                )}
              </div>

              {selectedNetworkHospital ? (
                /* Selected Hospital Card */
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-5 bg-white border border-blue-100 rounded-2xl shadow-sm relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50/30 rounded-full translate-x-8 -translate-y-8 -z-10 group-hover:scale-110 transition-transform" />
                  
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1.5 flex-1">
                      <h4 className="font-extrabold text-midnight-navy text-base">{selectedNetworkHospital.name}</h4>
                      <p className="text-xs text-slate-500 font-medium">{selectedNetworkHospital.address}, {selectedNetworkHospital.city}</p>
                      
                      <div className="flex flex-wrap gap-2 pt-2">
                        {selectedNetworkHospital.distance_km !== null && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-extrabold">
                            <MapPin size={11} /> {selectedNetworkHospital.distance_km} km away
                          </span>
                        )}
                        {selectedNetworkHospital.is_cashless_approved ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-lg text-[10px] font-extrabold border border-green-100">
                            <ShieldCheck size={11} /> Cashless Pre-Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-extrabold border border-amber-100">
                            <ShieldAlert size={11} /> Out of Network
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setSelectedNetworkHospital(null)}
                      type="button"
                      className="px-3 py-1.5 border border-slate-100 hover:border-red-100 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl text-xs font-black transition-all"
                    >
                      Change
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Search Interface */
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text"
                      placeholder="Search hospital name, city, or address..."
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 hover:border-slate-300 transition-colors"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Distance Radius slider if location granted */}
                  {userCoords && (
                    <div className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-2xl text-xs">
                      <span className="font-bold text-slate-500">Search Radius</span>
                      <div className="flex items-center gap-3 flex-1 justify-end max-w-xs">
                        <input 
                          type="range" 
                          min="10" 
                          max="200" 
                          step="10"
                          value={radiusKm}
                          onChange={(e) => setRadiusKm(Number(e.target.value))}
                          className="w-2/3 h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-trust-blue"
                        />
                        <span className="font-extrabold text-midnight-navy min-w-[45px] text-right">{radiusKm} km</span>
                      </div>
                    </div>
                  )}

                  {/* Skeletons while searching */}
                  {isSearching && (
                    <div className="space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse bg-white border border-slate-100/80 p-4 rounded-2xl flex justify-between items-center">
                          <div className="space-y-2 flex-1">
                            <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                            <div className="h-3 bg-slate-100 rounded w-1/2"></div>
                          </div>
                          <div className="w-12 h-6 bg-slate-100 rounded-lg"></div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Results List */}
                  {!isSearching && hospitalRecords.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm max-h-[300px] overflow-y-auto divide-y divide-slate-50"
                    >
                      {hospitalRecords.map(h => (
                        <button
                          key={h.id}
                          onClick={() => setSelectedNetworkHospital(h)}
                          type="button"
                          className="w-full flex items-start justify-between p-4 hover:bg-blue-50/40 text-left transition-colors group"
                        >
                          <div className="space-y-1 pr-4">
                            <div className="font-extrabold text-midnight-navy group-hover:text-trust-blue transition-colors text-sm">
                              {h.name}
                            </div>
                            <div className="text-xs text-slate-400 font-medium">
                              {h.address}, {h.city}
                            </div>
                            <div className="flex gap-2 pt-1">
                              {h.distance_km !== null && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-400">
                                  <MapPin size={10} /> {h.distance_km} km
                                </span>
                              )}
                              {h.is_cashless_approved ? (
                                <span className="text-[10px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                                  Cashless Approved
                                </span>
                              ) : (
                                <span className="text-[10px] font-extrabold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                                  Out of Network
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="self-center px-3 py-1.5 bg-slate-50 group-hover:bg-trust-blue text-slate-500 group-hover:text-white rounded-xl text-xs font-black uppercase transition-all">
                             Select
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}

                  {/* Fallback Empty State */}
                  {!isSearching && hospitalRecords.length === 0 && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-6 bg-amber-50/30 border border-dashed border-amber-200 rounded-3xl text-center space-y-4"
                    >
                      <div className="mx-auto w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center text-amber-500">
                        <ShieldAlert size={24} />
                      </div>
                      <div className="space-y-1">
                        <h5 className="font-extrabold text-midnight-navy text-sm">No matching network facilities discovered</h5>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">This hospital might not have an active cashless agreement with your current plan.</p>
                      </div>
                      <button 
                        onClick={() => {
                          onTypeChange('REIMBURSEMENT');
                          alert("Switched category to Reimbursement Claim. You can now upload and submit bills manually after treatment.");
                        }}
                        type="button"
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-md shadow-amber-100"
                      >
                        Request Manual Out-of-Network Reimbursement
                      </button>
                    </motion.div>
                  )}
                </div>
              )}
            </div>
          )}

          {(selectedConfig.id === 'reimbursement' || selectedConfig.id.includes('hosp')) && (
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl border-dashed">
              <div className="flex items-center gap-2 mb-4 text-slate-500">
                <Upload size={18} />
                <span className="text-sm font-bold">Bill Upload Zone</span>
              </div>
              <div className="h-32 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
                <p>Drag and drop hospital bills here</p>
                <button className="text-trust-blue font-bold hover:underline">Browse Files</button>
              </div>
            </div>
          )}

          {selectedConfig.requiresParentClaim && (
            <div className="p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
              <div className="flex items-center gap-2 mb-4 text-indigo-600">
                <Link size={18} />
                <span className="text-sm font-bold">Parent Claim Linkage</span>
              </div>
              <input
                type="text"
                placeholder="Enter original Hospitalization Claim ID..."
                className="w-full p-3 bg-white border border-slate-100 rounded-xl text-sm"
              />
              <p className="mt-2 text-[10px] text-slate-400">
                This claim will be linked to your primary hospitalization for benefit calculation.
              </p>
            </div>
          )}


        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ClaimInitiation;
