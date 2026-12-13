import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '../common/Reveal';

interface Props {
  onOpenPickupModal: () => void;
  onExploreCentres: () => void;
  onOpenTracking: () => void;
}

export const HowItWorks: React.FC<Props> = ({
  onOpenPickupModal,
  onExploreCentres,
  onOpenTracking
}) => {
  const steps = [
    {
      step: '01',
      title: 'Sign In & Submit Request',
      desc: 'Create an account, choose Recycle or Repair for your device, and select doorstep pickup or a local drop-off centre.',
      actionText: 'Schedule Pickup',
      action: onOpenPickupModal
    },
    {
      step: '02',
      title: 'Verified Partner Routing',
      desc: 'Recycling requests are routed directly to approved recyclers, while repair requests go exclusively to repair technicians.',
      actionText: 'View Drop-Off Centres',
      action: onExploreCentres
    },
    {
      step: '03',
      title: 'Track Status Privately',
      desc: 'Follow your device from acceptance through collection and completion using your private tracking ID.',
      actionText: 'Open My Tracking',
      action: onOpenTracking
    }
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-20 border-b border-[#D5E3D8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mb-10">
          <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[#166534]">
            How It Works
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#14532D] mt-2">
            Three simple steps from handover to recovery
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {steps.map((s, idx) => (
            <Reveal key={s.step} delayMs={idx * 50}>
              <div className="h-full glass-card glass-card-interactive p-6 flex flex-col justify-between space-y-5 group">
                <div className="space-y-2.5">
                  <span className="font-editorial text-4xl bg-gradient-to-br from-[#166534] to-[#10B981] bg-clip-text text-transparent leading-none tabular-nums">
                    {s.step}
                  </span>
                  <h3 className="text-lg font-semibold text-[#14532D] tracking-tight">
                    {s.title}
                  </h3>
                  <p className="text-sm text-[#3A5A46] leading-relaxed">
                    {s.desc}
                  </p>
                </div>

                <button
                  onClick={s.action}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#166534] hover:text-[#10B981] transition-colors cursor-pointer"
                >
                  <span>{s.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
