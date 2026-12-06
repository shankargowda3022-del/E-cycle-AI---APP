import React from 'react';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { Reveal } from '../common/Reveal';

interface Props {
  onOpenPrivacyHub: () => void;
}

export const DataSecuritySection: React.FC<Props> = ({ onOpenPrivacyHub }) => {
  const steps = [
    {
      num: '01',
      title: 'Back up personal files',
      desc: 'Copy documents, photos, and local project folders to an encrypted external drive or cloud storage before wiping.'
    },
    {
      num: '02',
      title: 'Sign out & remove device locks',
      desc: 'Disable Apple Activation Lock, Find My Device, or Google Factory Reset Protection so functional devices can be refurbished.'
    },
    {
      num: '03',
      title: 'Perform a full factory reset',
      desc: 'Use your operating system’s built-in full drive erase or factory reset option rather than deleting individual folders.'
    },
    {
      num: '04',
      title: 'Isolate damaged batteries',
      desc: 'Cover exposed battery terminals with non-conductive tape and flag swollen or punctured cells during pickup scheduling.'
    }
  ];

  return (
    <section className="py-20 sm:py-24 bg-gradient-to-br from-[#F0F7F3]/80 via-[#F0FDF4]/70 to-[#F8FAF7] border-b border-[#D5E3D8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#D5E3D8]/70">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Data Security &amp; Responsible Disposal</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#14532D] mt-2">
              Protect your privacy before handover
            </h2>
            <p className="text-[15px] text-[#3A5A46] mt-3 max-w-2xl leading-relaxed">
              Every user should sanitize personal storage before donating or recycling electronics. Follow these four preparation steps or consult our OS-specific guides.
            </p>
          </div>

          <button
            onClick={onOpenPrivacyHub}
            className="inline-flex items-center gap-2 px-4 py-2.5 glass-btn-secondary text-xs font-semibold shrink-0 cursor-pointer"
          >
            <span>Open Data Privacy Hub</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#166534]" />
          </button>
        </Reveal>

        <Reveal delayMs={60} className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-5">
          {steps.map((s) => (
            <div
              key={s.num}
              className="glass-card glass-card-interactive p-6 sm:p-7"
            >
              <div className="text-xs font-mono font-semibold text-[#10B981] mb-2">{s.num}</div>
              <h3 className="text-lg font-semibold text-[#14532D]">{s.title}</h3>
              <p className="text-sm text-[#3A5A46] mt-2 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
};
