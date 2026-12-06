import React, { useState } from 'react';
import { CATEGORY_DETAILS } from '../../data/mockData';
import {
  Laptop,
  Smartphone,
  HardDrive,
  Tv,
  AlertTriangle,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Reveal } from '../common/Reveal';

interface Props {
  onSelectCategoryForPickup: (category: string) => void;
  onOpenAssistantWithCategory: (category: string) => void;
  onOpenPrivacy: () => void;
}

const CORE_CATEGORIES = [
  'Laptops',
  'Smartphones & Tablets',
  'Desktops & Servers',
  'Large Electronics'
] as const;

export const AcceptedCategories: React.FC<Props> = ({
  onSelectCategoryForPickup,
  onOpenAssistantWithCategory,
  onOpenPrivacy
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Laptops');

  const categoryIcons: Record<string, React.ElementType> = {
    'Laptops': Laptop,
    'Smartphones & Tablets': Smartphone,
    'Desktops & Servers': HardDrive,
    'Large Electronics': Tv
  };

  const details = CATEGORY_DETAILS[selectedCategory] || CATEGORY_DETAILS['Laptops'];
  const CurrentIcon = categoryIcons[selectedCategory] || Laptop;

  return (
    <section className="py-20 sm:py-24 border-b border-[#D5E3D8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#D5E3D8]/70">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[#166534]">
              Accepted Electronic Devices
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#14532D] mt-2">
              Handling guidelines by device category
            </h2>
          </div>

          <p className="text-sm text-[#3A5A46] max-w-md leading-relaxed">
            Select a device category to review accepted hardware types, repair possibilities, dismantling steps, and safety precautions.
          </p>
        </Reveal>

        {/* Responsive Split-Pane Category Explorer */}
        <Reveal delayMs={60} className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Category Navigation */}
          <div className="lg:col-span-4 flex lg:flex-col gap-2.5 overflow-x-auto pb-2 lg:pb-0" role="tablist" aria-label="Device categories">
            {CORE_CATEGORIES.map((cat) => {
              const Icon = categoryIcons[cat] || Laptop;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl text-[13px] font-medium transition-all cursor-pointer shrink-0 lg:w-full text-left ${
                    isSelected
                      ? 'glass-btn-primary'
                      : 'glass-btn-secondary'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#166534]'}`} />
                    <span className="whitespace-nowrap">{cat}</span>
                  </span>
                  <ArrowRight
                    className={`hidden lg:block w-3.5 h-3.5 transition-opacity ${
                      isSelected ? 'opacity-100 text-white' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Glass Specification Panel */}
          <div className="lg:col-span-8 glass-panel overflow-hidden">
            <div className="p-6 sm:p-8 border-b border-[#D5E3D8]/60">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#D1FAE5] to-[#DCFCE7] border border-[#D5E3D8] flex items-center justify-center shrink-0 shadow-xs">
                    <CurrentIcon className="w-5 h-5 text-[#166534]" />
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-[#5E7A68]">
                      Category Guide
                    </div>
                    <h3 className="text-2xl font-semibold text-[#14532D] tracking-tight mt-0.5">
                      {selectedCategory}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => onSelectCategoryForPickup(selectedCategory)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 glass-btn-primary text-xs font-semibold cursor-pointer"
                  >
                    <span>Schedule {selectedCategory} Pickup</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => onOpenAssistantWithCategory(selectedCategory)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 glass-btn-secondary text-xs font-medium cursor-pointer"
                  >
                    <span>Check Repairability</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Structured Specification Rows */}
            <div className="divide-y divide-[#D5E3D8]/60">
              <div className="p-6 sm:px-8 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                <div className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#166534]">
                  Accepted Device Types
                </div>
                <div className="sm:col-span-8 text-sm text-[#14532D] leading-relaxed">
                  {details.acceptedTypes}
                </div>
              </div>

              <div className="p-6 sm:px-8 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                <div className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#166534]">
                  Responsible Collection
                </div>
                <div className="sm:col-span-8 text-sm text-[#3A5A46] leading-relaxed">
                  {details.collectionInfo}
                </div>
              </div>

              <div className="p-6 sm:px-8 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                <div className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#166534]">
                  Repair &amp; Refurbishment
                </div>
                <div className="sm:col-span-8 text-sm text-[#3A5A46] leading-relaxed">
                  {details.repairPossibilities}
                </div>
              </div>

              <div className="p-6 sm:px-8 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6">
                <div className="sm:col-span-4 text-xs font-semibold uppercase tracking-wider text-[#166534]">
                  Recycling Process
                </div>
                <div className="sm:col-span-8 text-sm text-[#3A5A46] leading-relaxed">
                  {details.recyclingProcess}
                </div>
              </div>
            </div>

            {/* Safety Precautions Callout */}
            <div className="p-5 sm:px-8 bg-gradient-to-r from-[#F0FDF4]/80 to-[#F5F3FF]/80 border-t border-[#D5E3D8]/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-[#3A5A46]">
                  <span className="font-semibold text-[#14532D]">Safety Precautions: </span>
                  {details.safetyPrecautions}
                </div>
              </div>
              <button
                onClick={onOpenPrivacy}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] hover:text-[#10B981] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Data Preparation Guide →</span>
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
