import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Meh, Smile, Award } from 'lucide-react';
import { UserInfo } from '../types';

interface Props {
  onContinue: (info: UserInfo) => void;
}

export default function OnboardingScreen({ onContinue }: Props) {
  const [info, setInfo] = useState<UserInfo>({
    background: 'Student',
    interest: '',
    experience: 'A little'
  });

  return (
    <div className="max-w-xl mx-auto px-6 py-12 space-y-12 pb-32">
      <section className="text-center md:text-left space-y-4">
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">Let's get to know you.</h2>
        <p className="text-lg text-on-surface-variant font-medium leading-relaxed">
          We'll use this to find the right connections for your journey.
        </p>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-primary font-bold text-sm">1</span>
          <label className="text-xl font-bold tracking-tight">What’s your background?</label>
        </div>
        <div className="flex flex-wrap gap-3">
          {['Student', 'Professional', 'Career Changer'].map((val) => (
            <button
              key={val}
              onClick={() => setInfo({ ...info, background: val })}
              className={`px-8 py-4 rounded-full font-semibold transition-all ${
                info.background === val 
                  ? 'bg-tertiary-container text-on-tertiary-container shadow-md scale-105' 
                  : 'bg-surface-container-high text-on-surface-variant hover:scale-105'
              }`}
            >
              {val}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-primary font-bold text-sm">2</span>
          <label className="text-xl font-bold tracking-tight">What’s your field of interest?</label>
        </div>
        <div className="relative">
          <input 
            type="text"
            value={info.interest}
            onChange={(e) => setInfo({ ...info, interest: e.target.value })}
            placeholder="e.g. Software Engineering, Digital Marketing, Physics..."
            className="w-full bg-surface-container-lowest border-none ring-0 focus:ring-4 focus:ring-primary/10 rounded-2xl px-8 py-5 text-lg font-medium text-on-surface shadow-sm placeholder:text-on-surface-variant/30 transition-all font-sans"
          />
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-container text-primary font-bold text-sm">3</span>
          <label className="text-xl font-bold tracking-tight">Any previous networking experience?</label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'None', icon: Meh },
            { label: 'A little', icon: Smile },
            { label: 'Pro', icon: Award },
          ].map((item) => (
            <button
              key={item.label}
              onClick={() => setInfo({ ...info, experience: item.label })}
              className={`flex flex-col items-center gap-2 p-6 rounded-xl transition-all ${
                info.experience === item.label
                  ? 'bg-tertiary-container text-on-tertiary-container ring-2 ring-tertiary/20 scale-105 shadow-md'
                  : 'bg-surface-container-high text-on-surface-variant hover:scale-105'
              }`}
            >
              <item.icon size={32} />
              <span className="font-bold">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="fixed bottom-0 left-0 w-full p-6 bg-surface/80 backdrop-blur-xl z-50">
        <div className="max-w-xl mx-auto">
          <button 
            onClick={() => onContinue(info)}
            disabled={!info.interest}
            className="w-full py-5 rounded-full bg-primary text-surface text-lg font-bold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            Continue
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
