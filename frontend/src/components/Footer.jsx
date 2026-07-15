import React from 'react';
import { Shield } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-6 h-6 bg-trust-blue rounded flex items-center justify-center text-white">
                <Shield size={16} />
              </div>
              <span className="text-lg font-bold text-midnight-navy">ClaimLensAI</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
              The future of healthcare financing and claim integrity. AI-first platform for modern insure?.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-midnight-navy mb-6">Product</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><a href="#" className="hover:text-trust-blue transition-colors">Solutions</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">API Docs</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">Network</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-midnight-navy mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><a href="#" className="hover:text-trust-blue transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">Contact Us</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">Status</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-midnight-navy mb-6">Legal</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><a href="#" className="hover:text-trust-blue transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">Terms</a></li>
              <li><a href="#" className="hover:text-trust-blue transition-colors">Security</a></li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400">© 2024 ClaimLensAI. All rights reserved.</p>
          <div className="flex gap-6 text-xs text-slate-400">
            <a href="#" className="hover:text-slate-600">Twitter</a>
            <a href="#" className="hover:text-slate-600">LinkedIn</a>
            <a href="#" className="hover:text-slate-600">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
