import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '../common/Reveal';

interface Props {
  onOpenAssistant: () => void;
  onExploreCentres: () => void;
  onExploreMarketplace: () => void;
  onOpenTracking: () => void;
}

export const HowItWorks: React.FC<Props> = ({
  onOpenAssistant,
  onExploreCentres,
  onExploreMarketplace,
  onOpenTracking
}) => {
  const steps = [
    {
      step: '01',
      title: 'Prepare & Assess Your Device',
      desc: 'Back up personal files, sign out of cloud accounts, and use our diagnostic guide to check whether your device is a candidate for repair, reuse, or material recycling.',
      actionText: 'Open Device Triage Guide',
      action: onOpenAssistant
    },
    {
      step: '02',
      title: 'Schedule Pickup or Choose a Drop-Off Point',
      desc: 'Sign in to book a doorstep collection window or select a local drop-off hub from our directory. Safe packaging and battery handling guidelines are provided before handover.',
      actionText: 'View Drop-Off Locations',
      action: onExploreCentres
    },
    {
      step: '03',
      title: 'Repair, Reuse, or Responsible Recycling',
      desc: 'Working or repairable hardware is prioritized for refurbishment and community reuse. Non-functional equipment is dismantled into separated material streams.',
      actionText: 'Explore Reuse Marketplace',
      action: onExploreMarketplace
    },
    {
      step: '04',
      title: 'Track Your Personal Request Status',
      desc: 'Once your pickup is submitted, your private tracking ID appears in your personal dashboard so you can follow each stage from collection through completion.',
      actionText: 'Go to Personal Tracking',
      action: onOpenTracking
    }
  ];

  return (
    <section id="how-it-works" className="py-20 sm:py-24 border-b border-[#D5E3D8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Sticky Intro */}
          <Reveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534]">
              How E-Cycle AI Works
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#14532D] leading-[1.12] text-balance">
              A clear path from unused hardware to responsible recovery.
            </h2>
            <p className="text-[15px] text-[#3A5A46] leading-relaxed">
              Every step is designed to keep functioning electronics in use longer and ensure end-of-life devices are handled safely.
            </p>
          </Reveal>

          {/* Right Translucent Glass Process Steps */}
          <div className="lg:col-span-8 space-y-4">
            {steps.map((s, idx) => (
              <Reveal key={s.step} delayMs={idx * 50}>
                <div className="glass-card glass-card-interactive p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start group">
                  <div className="sm:col-span-2">
                    <span className="font-editorial text-4xl sm:text-5xl bg-gradient-to-br from-[#166534] to-[#10B981] bg-clip-text text-transparent leading-none tabular-nums">
                      {s.step}
                    </span>
                  </div>

                  <div className="sm:col-span-10 space-y-2.5">
                    <h3 className="text-lg sm:text-xl font-semibold text-[#14532D] tracking-tight">
                      {s.title}
                    </h3>

                    <p className="text-sm text-[#3A5A46] leading-relaxed max-w-2xl">
                      {s.desc}
                    </p>

                    <div className="pt-1">
                      <button
                        onClick={s.action}
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#166534] hover:text-[#10B981] transition-colors cursor-pointer"
                      >
                        <span>{s.actionText}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
