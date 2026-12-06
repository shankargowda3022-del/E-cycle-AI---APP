import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const AboutAndFaq: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How do I track my electronic waste pickup?',
      a: 'Sign in or create an account before scheduling a pickup. Once your request is submitted, you receive a personal tracking ID visible exclusively inside your authenticated dashboard and tracking view.'
    },
    {
      q: 'Why is a login required to view tracking details?',
      a: 'Pickup requests include personal contact details, pickup addresses, and device serial information. Requiring authentication ensures only you—and authorized collection personnel handling your request—can access your records.'
    },
    {
      q: 'How should I prepare my device before collection?',
      a: 'Back up your data, sign out of cloud accounts (such as Apple ID or Google Account) to disable activation locks, remove SIM or memory cards, and perform a factory reset.'
    },
    {
      q: 'What should I do if a battery is swollen or damaged?',
      a: 'Do not puncture, bend, or place a swollen lithium-ion battery in regular waste. Cover exposed metal contacts with non-conductive tape, store it in a rigid container away from heat, and note the battery condition on your pickup request.'
    },
    {
      q: 'What happens to devices that still work?',
      a: 'Devices that pass basic diagnostics are prioritized for repair, component harvesting, or refurbishment so they can remain in productive use before eventual material recycling.'
    }
  ];

  return (
    <section className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
        {/* About E-Cycle AI */}
        <Reveal className="glass-panel p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534]">
              About E-Cycle AI
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#14532D]">
              Practical infrastructure for circular electronics
            </h2>
          </div>

          <div className="lg:col-span-8 space-y-4 text-[15px] text-[#3A5A46] leading-relaxed">
            <p>
              E-Cycle AI is a circular electronics logistics platform built to make responsible device disposal straightforward for individuals, campus communities, and local collection partners.
            </p>
            <p>
              Rather than treating retired electronics as undifferentiated scrap, the platform helps users evaluate repair options first, prepare personal data safely, schedule organized pickups or drop-offs, and follow their own request status privately from submission to completion.
            </p>
          </div>
        </Reveal>

        {/* FAQ 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-4 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534]">
              Frequently Asked Questions
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#14532D]">
              Common questions
            </h2>
            <p className="text-sm text-[#3A5A46] leading-relaxed">
              Clear answers on account-private tracking, device preparation, and battery safety.
            </p>
          </Reveal>

          <Reveal delayMs={60} className="lg:col-span-8 space-y-3">
            {faqs.map((f, i) => {
              const isOpen = openFaqIndex === i;
              return (
                <div
                  key={i}
                  className={`glass-card overflow-hidden transition-all ${
                    isOpen ? 'border-[#166534]/35 bg-white/90' : ''
                  }`}
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 text-[15px] font-medium text-[#14532D] hover:text-[#166534] transition-colors cursor-pointer"
                  >
                    <span>{f.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#10B981] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5E7A68] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-[#3A5A46] leading-relaxed border-t border-[#D5E3D8]/50 pt-3">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </Reveal>
        </div>
      </div>
    </section>
  );
};
