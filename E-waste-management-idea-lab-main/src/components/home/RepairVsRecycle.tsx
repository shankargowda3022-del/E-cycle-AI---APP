import React, { useState } from 'react';
import { Wrench, Repeat, Recycle, ArrowRight } from 'lucide-react';
import { Reveal } from '../common/Reveal';

interface Props {
  onOpenPickupModal: () => void;
  onExploreMarketplace: () => void;
  onOpenAssistant: () => void;
}

export const RepairVsRecycle: React.FC<Props> = ({
  onOpenPickupModal,
  onExploreMarketplace,
  onOpenAssistant
}) => {
  const [activeStrategy, setActiveStrategy] = useState<'repair' | 'reuse' | 'recycle'>('repair');

  const strategies = [
    {
      id: 'repair' as const,
      index: '01',
      label: 'Repair First',
      tagline: 'Extend the usable life of working or lightly damaged hardware',
      summary:
        'Many slow or aging devices only need a battery replacement, solid-state drive upgrade, thermal cleaning, or screen repair rather than full disposal.',
      idealFor: 'Laptops with degraded batteries, sluggish mechanical drives, worn keyboards, or minor display issues.',
      actionLabel: 'Check Device Repairability',
      icon: Wrench
    },
    {
      id: 'reuse' as const,
      index: '02',
      label: 'Refurbish & Reuse',
      tagline: 'Redistribute tested electronics for continued community use',
      summary:
        'Functional devices and tested modular components such as memory sticks, monitors, and power adapters can be wiped, inspected, and routed to new owners.',
      idealFor: 'Working laptops, tablets, monitors, and spare components replaced during routine upgrades.',
      actionLabel: 'Browse Reuse Marketplace',
      icon: Repeat
    },
    {
      id: 'recycle' as const,
      index: '03',
      label: 'Responsible Recycling',
      tagline: 'Safe dismantling and material separation for end-of-life hardware',
      summary:
        'When equipment is beyond economical repair, structured dismantling isolates hazardous batteries and separates metals, glass, and circuit boards for recovery.',
      idealFor: 'Liquid-damaged motherboards, swollen batteries, shattered displays, and obsolete equipment.',
      actionLabel: 'Schedule E-Waste Pickup',
      icon: Recycle
    }
  ];

  const current = strategies.find(s => s.id === activeStrategy)!;
  const CurrentIcon = current.icon;

  const handleAction = () => {
    if (activeStrategy === 'repair') {
      onOpenAssistant();
    } else if (activeStrategy === 'reuse') {
      onExploreMarketplace();
    } else {
      onOpenPickupModal();
    }
  };

  return (
    <section className="py-20 sm:py-24 border-b border-[#D5E3D8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534]">
            Repair, Reuse &amp; Responsible Recycling
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#14532D] mt-2 text-balance">
            Prioritizing reuse before material recovery
          </h2>
          <p className="text-[15px] text-[#3A5A46] mt-3 leading-relaxed">
            Not every retired device belongs in a recycling shredder. Keeping functional electronics in service reduces demand for new manufacturing and minimizes unnecessary waste.
          </p>
        </Reveal>

        {/* Segmented Liquid Glass Switcher */}
        <Reveal delayMs={60} className="mt-10 glass-panel overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D5E3D8]/60 border-b border-[#D5E3D8]/60">
            {strategies.map((strat) => {
              const Icon = strat.icon;
              const isSelected = activeStrategy === strat.id;
              return (
                <button
                  key={strat.id}
                  onClick={() => setActiveStrategy(strat.id)}
                  className={`p-5 sm:p-6 text-left transition-all cursor-pointer flex items-start justify-between gap-4 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#166534] to-[#10B981] text-white'
                      : 'bg-white/50 hover:bg-white/85 text-[#14532D]'
                  }`}
                >
                  <div>
                    <div className={`text-xs font-mono uppercase tracking-wider ${isSelected ? 'text-white/85' : 'text-[#5E7A68]'}`}>
                      Step {strat.index}
                    </div>
                    <div className="text-base font-semibold mt-1">{strat.label}</div>
                  </div>
                  <Icon className={`w-5 h-5 shrink-0 mt-1 ${isSelected ? 'text-white' : 'text-[#166534]'}`} />
                </button>
              );
            })}
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#166534]">
                <CurrentIcon className="w-4 h-4 text-[#10B981]" />
                <span>{current.label}</span>
              </div>
              <h3 className="text-2xl font-semibold text-[#14532D] tracking-tight">
                {current.tagline}
              </h3>
              <p className="text-sm text-[#3A5A46] leading-relaxed">
                {current.summary}
              </p>
              <div className="pt-2">
                <button
                  onClick={handleAction}
                  className="px-5 py-2.5 glass-btn-primary text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>{current.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 bg-white/70 border border-[#D5E3D8] rounded-2xl space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#166534]">
                Best Suited For
              </div>
              <p className="text-sm text-[#14532D] leading-relaxed">
                {current.idealFor}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
