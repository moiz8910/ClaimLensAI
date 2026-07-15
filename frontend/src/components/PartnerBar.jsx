import React from 'react';

const PartnerBar = () => {
  const partners = ['APOLLO', 'FORTIS', 'MAX', 'MANIPAL', 'MEDANTA'];

  return (
    <div className="py-12 border-y border-slate-100 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">
          Partnered with 500+ Network Hospitals Across India
        </p>
        <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-40 grayscale">
          {partne?.map((p) => (
            <span key={p} className="text-xl md:text-2xl font-black tracking-tighter text-slate-600 hover:text-midnight-navy transition-colors cursor-default">
              {p}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PartnerBar;
