import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Reveal } from '../common/Reveal';

export const TestimonialsFaq: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const testimonials = [
    {
      quote:
        'Our campus robotics club had over 40 outdated LiPo batteries and obsolete control boards taking up locker space. E-Cycle AI provided hazardous vermiculite containers and credited our club with 940 Eco-Points.',
      name: 'Marcus Vance',
      role: 'Vice President, IEEE Student Chapter',
      org: 'Apex Engineering College'
    },
    {
      quote:
        'The repair-first triage is transformative. Instead of dumping 15 university lab ThinkPads that were sluggish, the MicroFix lab replaced mechanical drives with NVMe SSDs for first-year scholarship students.',
      name: 'Dr. Ananya Roy',
      role: 'Director of Digital Infrastructure',
      org: 'North Campus Innovation Center'
    },
    {
      quote:
        'As an R2v3-certified processor, our biggest challenge is unorganized hazardous batteries mixed into shred piles. Pre-triage and serial tracking give us pre-sorted batches ready for hydrometallurgical smelting.',
      name: 'Rajiv Malhotra',
      role: 'Operations Lead',
      org: 'GreenTech Certified Recyclers'
    }
  ];

  const faqs = [
    {
      q: 'How does E-Cycle AI protect my personal data before recycling?',
      a: 'Our platform provides manufacturer-approved cryptographic wiping checklists for iOS, Android, macOS, and Windows. When drop-offs arrive at verified centers, technician protocols perform DoD 5220.22-M 3-pass overwrites or physical disk degaussing with verifiable audit certificates.'
    },
    {
      q: 'What should I do if my smartphone or laptop battery is visibly swollen?',
      a: 'Never puncture, compress, or place swollen lithium batteries into ordinary trash. Swelling indicates internal gas generation from electrolyte decomposition. Apply non-conductive tape over metal contacts, place the battery in a non-flammable container, and select Hazardous Condition on our pickup form.'
    },
    {
      q: 'Are pickup requests free for students and local residents?',
      a: 'Yes. Doorstep collections within university zones and partnered municipal neighborhoods are 100% free, subsidized by our certified R2v3 material recovery partners through circular metal smelting yields.'
    },
    {
      q: 'How are Eco-Points converted into real rewards?',
      a: 'Once our partner scans custody of your device and completes diagnostic or shred certification, points are credited to your wallet. Redeem them for campus bookstore discounts, zero-waste cafe vouchers, or geotagged tree plantings.'
    },
    {
      q: 'What is the difference between R2v3 certification and standard junk disposal?',
      a: 'R2v3 (Responsible Recycling) is the global standard for electronics recyclers. It mandates strict environmental controls, prohibits toxic export to developing nations, verifies worker safety, and requires documented data destruction.'
    }
  ];

  return (
    <section className="py-20 sm:py-24 bg-[#FAF9F6] border-b border-[#E2E0D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-20">
        {/* Testimonials Editorial Strip */}
        <div>
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E2E0D8]">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#1A6B4A] font-medium">
                Community Proof
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#0F2E24] mt-1.5">
                Trusted across campus &amp; industry
              </h2>
            </div>
            <div className="text-xs font-mono text-[#6E7A73]">
              Pilot feedback · Campus &amp; R2v3 partners
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <Reveal key={i} delayMs={i * 60}>
                <blockquote className="h-full border-t-2 border-[#0F2E24] pt-5 flex flex-col justify-between">
                  <p className="text-sm text-[#17211C] leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-6 pt-4 border-t border-[#E2E0D8]">
                    <div className="text-sm font-semibold text-[#0F2E24]">{t.name}</div>
                    <div className="text-xs text-[#1A6B4A] font-medium mt-0.5">{t.role}</div>
                    <div className="text-xs text-[#6E7A73] font-mono mt-0.5">{t.org}</div>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </div>

        {/* FAQ 2-Column Editorial Split */}
        <div className="pt-4 border-t border-[#E2E0D8]">
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-4 space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#1A6B4A] font-medium">
                Knowledge Base
              </div>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[#0F2E24]">
                Frequently asked questions
              </h2>
              <p className="text-sm text-[#4B5751] leading-relaxed">
                Essential guidance on cryptographic data sanitization, battery safety, and certified circular recovery.
              </p>
            </Reveal>

            <Reveal delayMs={60} className="lg:col-span-8 divide-y divide-[#E2E0D8] border-t border-b border-[#E2E0D8]">
              {faqs.map((f, i) => {
                const isOpen = openFaqIndex === i;
                return (
                  <div key={i} className="py-1">
                    <button
                      onClick={() => setOpenFaqIndex(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="w-full py-4 sm:py-5 text-left flex items-center justify-between gap-4 text-[15px] font-medium text-[#0F2E24] hover:text-[#1A6B4A] transition-colors cursor-pointer"
                    >
                      <span>{f.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#1A6B4A] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#6E7A73] shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="pb-5 pr-8 text-sm text-[#4B5751] leading-relaxed">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
