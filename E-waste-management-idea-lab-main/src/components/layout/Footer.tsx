import React from 'react';
import { Recycle, Mail, MapPin, ArrowUpRight } from 'lucide-react';

interface Props {
  setActiveTab: (tab: string) => void;
  onOpenPickupModal: () => void;
}

export const Footer: React.FC<Props> = ({ setActiveTab, onOpenPickupModal }) => {
  const navigate = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-white/65 backdrop-blur-xl border-t border-[#D5E3D8] text-[#3A5A46] text-[13px] pb-24 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#D5E3D8]/70">
          {/* Brand summary */}
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center gap-2.5 text-[#14532D]">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#166534] to-[#10B981] flex items-center justify-center text-white shadow-[0_6px_16px_-4px_rgba(22,101,52,0.4)]">
                <Recycle className="w-4.5 h-4.5" />
              </div>
              <span className="text-base font-semibold tracking-tight">E-Cycle AI</span>
            </div>
            <p className="text-[#3A5A46] text-[13px] leading-relaxed max-w-sm">
              Circular electronics logistics for responsible collection, repair-first assessment, safe data preparation, and transparent pickup tracking.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="text-xs font-semibold text-[#14532D] uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2.5">
              <li>
                <button onClick={() => navigate('home')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Overview
                </button>
              </li>
              <li>
                <button onClick={() => navigate('centres')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Drop-Off Locations
                </button>
              </li>
              <li>
                <button onClick={() => navigate('assistant')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Device Repair Assessment
                </button>
              </li>
              <li>
                <button onClick={() => navigate('marketplace')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Reuse Marketplace
                </button>
              </li>
              <li>
                <button onClick={onOpenPickupModal} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Schedule Pickup
                </button>
              </li>
            </ul>
          </div>

          {/* Privacy & Account */}
          <div className="md:col-span-2 space-y-3.5">
            <h4 className="text-xs font-semibold text-[#14532D] uppercase tracking-wider">Account &amp; Safety</h4>
            <ul className="space-y-2.5">
              <li>
                <button onClick={() => navigate('login')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Sign In / Register
                </button>
              </li>
              <li>
                <button onClick={() => navigate('track')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Personal Tracking
                </button>
              </li>
              <li>
                <button onClick={() => navigate('privacy')} className="hover:text-[#166534] transition-colors cursor-pointer">
                  Data Privacy Hub
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="text-xs font-semibold text-[#14532D] uppercase tracking-wider">Contact</h4>
            <div className="space-y-2.5 text-[13px] text-[#3A5A46]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#166534] shrink-0" />
                <span>contact@ecycle-ai.org</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                <span>Campus Sustainability &amp; Electronics Collection Desk</span>
              </div>
            </div>
            <button
              onClick={onOpenPickupModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 glass-btn-primary text-xs font-semibold cursor-pointer"
            >
              <span>Schedule a Pickup</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5E7A68]">
          <div>
            © {new Date().getFullYear()} E-Cycle AI. Circular Electronics Logistics.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={() => navigate('privacy')} className="hover:text-[#166534] transition-colors cursor-pointer">
              Data Sanitization Guide
            </button>
            <span aria-hidden="true">·</span>
            <button onClick={() => navigate('login')} className="hover:text-[#166534] transition-colors cursor-pointer">
              Member Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
