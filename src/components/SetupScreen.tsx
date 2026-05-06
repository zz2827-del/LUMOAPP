import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Building, 
  Sparkles, 
  Briefcase, 
  User, 
  Glasses, 
  Smile, 
  Cpu, 
  Globe,
  FileText
} from 'lucide-react';
import { INDUSTRIES } from '../constants';
import { SimulationConfig } from '../types';

interface Props {
  onGenerate: (config: SimulationConfig) => void;
  onBack: () => void;
}

export default function SetupScreen({ onGenerate, onBack }: Props) {
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [interviewerPersona, setInterviewerPersona] = useState('Professional');
  const [jobDescription, setJobDescription] = useState('');
  const [industry, setIndustry] = useState('Tech');

  const personas = [
    { name: 'Professional', desc: 'Sharp & focused', icon: Glasses },
    { name: 'Friendly', desc: 'Warm & encouraging', icon: Smile },
    { name: 'Skeptical', desc: 'Challenging & direct', icon: Cpu },
    { name: 'Casual', desc: 'Chill & peer-like', icon: Globe },
  ];

  const handleStart = () => {
    onGenerate({
      jobTitle: jobTitle || 'Candidate',
      company: company || 'Industry Leader',
      interviewerPersona,
      jobDescription,
      industry
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-8 py-16 space-y-16 pb-40">
      <header className="space-y-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-primary-container/20 px-5 py-2 rounded-full border border-primary/10 shadow-sm"
        >
          <Sparkles size={14} className="text-primary" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Simulation Engine</span>
        </motion.div>
        <h2 className="text-5xl md:text-7xl font-black tracking-tight text-on-surface leading-[0.9]">
          Design your <br /><span className="text-primary italic">Perfect Interview.</span>
        </h2>
        <p className="text-xl text-on-surface-variant max-w-3xl leading-relaxed">
          Our AI uses these details to generate a unique behavioral profile, company atmosphere, and technical context for your live session.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left Column: Context Definition */}
        <div className="flex flex-col gap-8 bg-surface-container-low/30 p-10 rounded-[3rem] border border-outline-variant/10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <Building size={200} />
          </div>
          
          <div className="group space-y-4 relative z-10">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary flex items-center gap-3 group-focus-within:text-primary transition-all">
              <div className="w-6 h-6 rounded-md bg-white shadow-sm flex items-center justify-center group-focus-within:text-primary">
                <Briefcase size={12} />
              </div>
              The Role
            </label>
            <input 
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="e.g. Senior Architect"
              className="w-full bg-transparent border-b-2 border-outline-variant/20 focus:border-primary px-0 py-4 outline-none transition-all placeholder:text-on-surface-variant/20 font-black text-4xl tracking-tighter"
            />
          </div>

          <div className="group space-y-4 relative z-10">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary flex items-center gap-3 group-focus-within:text-primary transition-all">
              <div className="w-6 h-6 rounded-md bg-white shadow-sm flex items-center justify-center group-focus-within:text-primary">
                <Building size={12} />
              </div>
              The Company
            </label>
            <input 
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Meta, Stripe..."
              className="w-full bg-transparent border-b-2 border-outline-variant/20 focus:border-primary px-0 py-4 outline-none transition-all placeholder:text-on-surface-variant/20 font-black text-4xl tracking-tighter"
            />
          </div>

          <div className="space-y-6 relative z-10 mt-auto">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary flex items-center gap-3">
              <div className="w-6 h-6 rounded-md bg-white shadow-sm flex items-center justify-center">
                <Globe size={12} />
              </div>
              Market Environment
            </label>
            <div className="flex flex-wrap gap-2">
              {INDUSTRIES.map((ind) => (
                <button 
                  key={ind}
                  onClick={() => setIndustry(ind)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    industry === ind
                      ? 'bg-primary text-white shadow-lg scale-105'
                      : 'bg-white/50 text-on-surface-variant hover:bg-primary/10 border border-outline-variant/10'
                  }`}
                >
                  {ind}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Persona & Context */}
        <div className="flex flex-col gap-10 bg-surface-container-low p-10 rounded-[3rem] border border-outline-variant/10 shadow-2xl relative">
          <div className="space-y-6">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary flex items-center gap-3">
              <div className="w-6 h-6 rounded-md bg-white shadow-sm flex items-center justify-center">
                <User size={12} />
              </div>
              AI Performance Profile
            </label>
            <div className="grid grid-cols-2 gap-4">
              {personas.map((p) => (
                <button 
                  key={p.name}
                  onClick={() => setInterviewerPersona(p.name)}
                  className={`flex flex-col p-5 rounded-3xl border-2 transition-all active:scale-95 text-left group gap-3 relative overflow-hidden ${
                    interviewerPersona === p.name 
                      ? 'bg-white border-primary shadow-xl scale-[1.02] z-10 text-primary' 
                      : 'bg-surface-container-highest/30 border-transparent hover:border-primary/20 text-on-surface-variant'
                  }`}
                >
                  <div className={`p-2 rounded-xl w-fit ${interviewerPersona === p.name ? 'bg-primary/10 text-primary' : 'bg-white shadow-sm'}`}>
                    <p.icon size={18} />
                  </div>
                  <div>
                    <div className="font-black text-sm tracking-tight uppercase italic">{p.name}</div>
                    <div className="text-[9px] font-bold uppercase tracking-widest opacity-60 mt-0.5">{p.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="group space-y-6 flex-grow flex flex-col">
            <label className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary flex items-center gap-3 group-focus-within:text-primary transition-all">
              <div className="w-6 h-6 rounded-md bg-white shadow-sm flex items-center justify-center group-focus-within:text-primary">
                <FileText size={12} />
              </div>
              Injected Context
            </label>
            <div className="relative flex-grow">
              <textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste Job Description for deep analysis..."
                className="w-full h-full min-h-[200px] bg-white border-2 border-transparent focus:border-primary rounded-3xl px-8 py-8 outline-none transition-all placeholder:text-on-surface-variant/20 font-medium resize-none text-sm shadow-inner leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="pt-12 flex flex-col md:flex-row gap-8 items-center justify-center border-t border-outline-variant/10">
        <button 
          onClick={handleStart}
          className="w-full md:w-auto md:px-24 organic-gradient text-white py-8 rounded-full text-2xl font-black shadow-[0_30px_60px_rgba(91,105,71,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-6 group"
        >
          <span>Initiate Call</span>
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:translate-x-3 transition-transform">
            <ArrowRight size={24} />
          </div>
        </button>
        <button 
          onClick={onBack}
          className="text-xs font-black uppercase tracking-[0.4em] text-on-surface/30 hover:text-primary transition-all hover:tracking-[0.6em]"
        >
          Back to Gallery
        </button>
      </div>
    </div>
  );
}
