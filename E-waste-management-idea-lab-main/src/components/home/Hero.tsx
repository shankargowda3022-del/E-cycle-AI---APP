import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface Props {
  onOpenPickupModal: () => void;
  onExploreProcess: () => void;
}

export const Hero: React.FC<Props> = ({
  onOpenPickupModal,
  onExploreProcess
}) => {
  return (
    <section className="relative w-full border-b border-[#D5E3D8]/70 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Frosted Editorial Value Proposition */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white/75 backdrop-blur-md border border-[#D5E3D8] text-xs font-medium uppercase tracking-[0.12em] text-[#166534] shadow-[0_4px_14px_-4px_rgba(22,101,52,0.18)]">
              Circular Electronics Logistics
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold tracking-[-0.03em] text-[#14532D] leading-[1.08] text-balance">
              Responsible electronics recycling,{' '}
              <span className="font-editorial italic font-normal bg-gradient-to-r from-[#166534] to-[#10B981] bg-clip-text text-transparent text-[1.06em]">
                built for transparency.
              </span>
            </h1>

            <p className="text-base sm:text-[17px] text-[#3A5A46] max-w-xl leading-relaxed">
              E-Cycle AI helps individuals, students, and organizations schedule safe electronic waste collection, prioritize repair and reuse, and prepare devices responsibly before disposal.
            </p>

            {/* Primary & Secondary Liquid Glass Actions */}
            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                onClick={onOpenPickupModal}
                className="px-6 py-3.5 glass-btn-primary font-medium text-sm flex items-center gap-2 cursor-pointer"
              >
                <span>Schedule an Electronic Waste Pickup</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreProcess}
                className="px-5 py-3.5 glass-btn-secondary font-medium text-sm cursor-pointer"
              >
                Explore Recycling Process
              </button>
            </div>

            <p className="text-xs text-[#5E7A68] pt-1">
              Sign in or create an account to schedule a pickup and receive your private tracking ID.
            </p>
          </motion.div>

          {/* Right Column: Translucent Glass Framed Editorial Photography */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <figure className="glass-panel p-2.5 overflow-hidden">
              <div className="rounded-[14px] overflow-hidden">
                <img
                  src="/images/hero-workshop.jpg"
                  alt="Technician inspecting a laptop on a clean wooden repair workbench alongside precision tools and sorted electronic components"
                  className="w-full h-[290px] sm:h-[370px] lg:h-[410px] object-cover object-center"
                />
              </div>
              <figcaption className="px-3.5 pt-3 pb-1.5 flex items-center justify-between gap-4 text-xs text-[#3A5A46]">
                <span className="font-medium text-[#14532D]">Repair-first inspection &amp; component separation</span>
                <span className="text-[#166534] font-medium hidden sm:inline">E-Cycle AI Logistics</span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
