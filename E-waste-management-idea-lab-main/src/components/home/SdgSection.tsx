import React from 'react';
import { Globe, CheckCircle2 } from 'lucide-react';
import { calculatePlatformMetrics } from '../../services/storage';
import { Reveal } from '../common/Reveal';

export const SdgSection: React.FC = () => {
  const metrics = calculatePlatformMetrics();

  const sdgGoals = [
    {
      num: '12',
      target: 'Target 12.4 & 12.5',
      title: 'Responsible Consumption & Production',
      metricVal: `${metrics.totalKg.toLocaleString()} kg`,
      metricLabel: 'Hazardous E-Waste Diverted',
      description:
        'Enforces life-cycle extension, component harvesting, and non-toxic hydrometallurgical extraction to keep flame retardants, cadmium, and lead out of municipal dumps.'
    },
    {
      num: '13',
      target: 'Target 13.3',
      title: 'Climate Action',
      metricVal: `${metrics.totalCo2Kg.toLocaleString()} kg CO₂e`,
      metricLabel: 'Emissions Avoided vs Virgin Mining',
      description:
        'Smelting 1 gram of gold from recycled laptop motherboards consumes 80% less fossil fuel than extracting virgin gold ore. Every pickup computes avoided Scope 3 carbon.'
    },
    {
      num: '11',
      target: 'Target 11.6',
      title: 'Sustainable Cities & Communities',
      metricVal: '28 Nodes',
      metricLabel: 'Campus & Urban Collection Kiosks',
      description:
        'Decentralized smart kiosks reduce municipal per-capita environmental impact while grouped neighborhood pickups optimize logistics routing and cut vehicle idle times.'
    },
    {
      num: '09',
      target: 'Target 9.4',
      title: 'Industry, Innovation & Infrastructure',
      metricVal: '98.1%',
      metricLabel: 'Certified Material Smelting Yield',
      description:
        'Upgrades recycling infrastructure with AI-driven visual serial triage, verifiable chain of custody, and open telemetry APIs for institutional ESG auditing.'
    }
  ];

  return (
    <section className="py-20 sm:py-24 bg-[#0F2E24] text-white border-b border-[#1A4335]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-white/15">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#9FD3B8] font-medium flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              <span>United Nations 2030 Agenda Alignment</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-white mt-2">
              Measurable SDG Impact Indicators
            </h2>
            <p className="text-[15px] text-[#B3C7BD] mt-3 max-w-2xl leading-relaxed">
              Designed from first principles to advance four UN Sustainable Development Goals with verifiable campus telemetry rather than unverified claims.
            </p>
          </div>

          <div className="px-3.5 py-2 bg-white/8 border border-white/15 rounded-lg text-xs font-mono text-[#D8EDE2] shrink-0">
            EPA WARM v15 · Basel Convention
          </div>
        </Reveal>

        {/* 2x2 Architectural Grid */}
        <Reveal delayMs={60} className="mt-10 grid grid-cols-1 md:grid-cols-2 border border-white/15 rounded-[10px] overflow-hidden divide-y md:divide-y-0 md:grid-rows-2">
          {sdgGoals.map((g, idx) => (
            <div
              key={g.num}
              className={`p-6 sm:p-8 flex flex-col justify-between bg-[#0F2E24] hover:bg-[#13382C] transition-colors ${
                idx % 2 === 0 ? 'md:border-r md:border-white/15' : ''
              } ${idx < 2 ? 'md:border-b md:border-white/15' : ''}`}
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/12">
                  <div>
                    <div className="text-[11px] font-mono text-[#9FD3B8] uppercase tracking-wider">
                      SDG {g.num} · {g.target}
                    </div>
                    <h3 className="text-lg font-semibold text-white mt-1 tracking-tight">
                      {g.title}
                    </h3>
                  </div>
                  <span className="font-editorial text-4xl text-[#9FD3B8] leading-none tabular-nums">
                    {g.num}
                  </span>
                </div>

                <p className="text-sm text-[#B3C7BD] mt-4 leading-relaxed">
                  {g.description}
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-white/12 flex items-end justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono text-[#91ACA0]">{g.metricLabel}</div>
                  <div className="text-2xl font-semibold text-white font-mono tabular-nums mt-1">
                    {g.metricVal}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#9FD3B8] font-mono">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Active Telemetry</span>
                </div>
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
};
