import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const TestimonialsFaq: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How should I prepare my device before recycling or repair?',
      a: 'Back up important files and sign out of your accounts before handing over a device. For recycling, we recommend performing a factory reset when possible.'
    },
    {
      q: 'What should I do if my device battery is swollen?',
      a: 'Do not puncture or compress a swollen battery. Keep it in a cool, dry place and select the Hazardous condition option when submitting your request.'
    },
    {
      q: 'How do I choose between Recycling and Repair?',
      a: 'Select Repair if your device can be fixed or upgraded for continued use. Select Recycle if the device is no longer usable and should be processed for material recovery.'
    },
    {
      q: 'How can I track my submitted request?',
      a: 'Sign in to your account to view your personal tracking ID and follow each status update from submission to completion.'
    }
  ];

  return (
    <section className="py-16 sm:py-20 border-b border-[#D5E3D8]/70">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <Reveal className="lg:col-span-4 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#14532D]">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-[#3A5A46]">
              Clear answers on device preparation, battery safety, and request tracking.
            </p>
          </Reveal>

          <div className="lg:col-span-8 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="apple-glass-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-medium text-[#14532D]">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#166534] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#5E7A68] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#3A5A46] leading-relaxed border-t border-[#D5E3D8]/50 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
