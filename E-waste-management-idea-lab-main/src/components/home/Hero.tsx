import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Recycle, Wrench, ShieldCheck } from 'lucide-react';

interface Props {
  onOpenPickupModal: () => void;
  onExploreRepair: () => void;
}

export const Hero: React.FC<Props> = ({
  onOpenPickupModal,
  onExploreRepair
}) => {
  return (
    <section className="relative w-full border-b border-[#D5E3D8]/70 overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] text-[#14532D] leading-[1.08] text-balance max-w-3xl mx-auto">
            Recycle Smarter.{' '}
            <span className="font-editorial italic font-normal bg-gradient-to-r from-[#166534] to-[#10B981] bg-clip-text text-transparent">
              Build a Greener Future.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-[#3A5A46] max-w-2xl mx-auto leading-relaxed">
            Schedule electronic waste pickups, route repairable devices to local technicians, and track every request from your account.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={onOpenPickupModal}
              className="px-6 py-3.5 glass-btn-primary font-medium text-sm flex items-center gap-2 cursor-pointer"
            >
              <span>Start Recycling</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onExploreRepair}
              className="px-6 py-3.5 glass-btn-secondary font-medium text-sm cursor-pointer"
            >
              Explore Repair
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left"
        >
          <div className="apple-glass-card p-5 space-y-2">
            <Recycle className="w-5 h-5 text-[#166534]" />
            <h2 className="text-sm font-semibold text-[#14532D]">Responsible Recycling</h2>
            <p className="text-xs text-[#3A5A46] leading-relaxed">
              Doorstep pickup or drop-off routed directly to verified recycling partners.
            </p>
          </div>

          <div className="apple-glass-card p-5 space-y-2">
            <Wrench className="w-5 h-5 text-[#166534]" />
            <h2 className="text-sm font-semibold text-[#14532D]">Repair First</h2>
            <p className="text-xs text-[#3A5A46] leading-relaxed">
              Extend device lifespan by routing repairable electronics to approved repair shops.
            </p>
          </div>

          <div className="apple-glass-card p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#166534]" />
            <h2 className="text-sm font-semibold text-[#14532D]">Private Tracking</h2>
            <p className="text-xs text-[#3A5A46] leading-relaxed">
              Follow pickup, inspection, and completion updates securely from your dashboard.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
