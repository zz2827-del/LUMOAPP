import React from 'react';
import { motion } from 'motion/react';
import { SCENARIOS } from '../constants';
import { Scenario } from '../types';
import * as Icons from 'lucide-react';

interface Props {
  onSelect: (scenario: Scenario) => void;
}

export default function GalleryScreen({ onSelect }: Props) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 pb-32 space-y-12">
      <header className="text-center space-y-4">
        <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface">
          What kind of scenario do you want?
        </h2>
        <p className="text-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed italic">
          Choose a setting to begin your low-pressure social simulation. Each path helps you build confidence in different environments.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        {SCENARIOS.map((s, idx) => {
          const Icon = (Icons as any)[s.icon];
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(s)}
              className={`${s.color} rounded-3xl flex flex-col md:flex-row group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden border border-black/5 min-h-[220px]`}
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
              
              <div 
                className="flex-grow flex flex-col md:flex-row gap-8 items-center md:items-stretch text-center md:text-left p-8"
                style={idx === 1 ? { height: '266.5px', width: '847px' } : undefined}
              >
                <div className="w-full md:w-64 h-48 md:h-auto shrink-0 rounded-2xl overflow-hidden shadow-inner bg-surface-container relative">
                  <img 
                    src={s.image} 
                    alt={s.title} 
                    className="w-full h-full object-cover group-hover:scale-110 group-hover:contrast-[1.1] group-hover:brightness-[1.1] transition-all duration-700 brightness-95 saturate-[0.8] group-hover:saturate-100"
                    style={idx === 1 ? { height: '202.5px', width: '256px' } : undefined}
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-primary/5 group-hover:bg-transparent transition-colors duration-500"></div>
                  <div className="absolute top-3 left-3 w-10 h-10 bg-white/40 backdrop-blur-md rounded-full flex items-center justify-center">
                    {Icon && <Icon size={24} />}
                  </div>
                </div>
                
                <div className="flex-grow space-y-3 py-2">
                  <h3 className="text-3xl font-extrabold tracking-tight">{s.title}</h3>
                  <p className="text-on-surface-variant leading-relaxed max-w-xl text-lg opacity-90">
                    {s.description}
                  </p>
                  
                  <div className="pt-4">
                    <span className="bg-primary text-surface px-8 py-3.5 rounded-full font-bold shadow-lg transition-all group-hover:px-12 active:scale-95 flex items-center gap-2 w-fit">
                      Select Scenario
                      <Icons.ArrowRight size={18} />
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <section className="bg-surface-container rounded-3xl p-10 flex flex-col md:flex-row items-center gap-10">
        <div className="w-48 h-48 rounded-full overflow-hidden flex-shrink-0 border-8 border-white shadow-lg">
          <img 
            alt="Group" 
            className="w-full h-full object-cover" 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <p className="text-2xl font-bold italic text-secondary leading-snug mb-4">
            "Every master was once a beginner. Take this step at your own pace."
          </p>
          <p className="uppercase tracking-widest text-xs font-bold text-on-surface-variant/60">
            The Lumo Mantra
          </p>
        </div>
      </section>
    </div>
  );
}
