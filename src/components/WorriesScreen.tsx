import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Brain, Edit3, ArrowRight, Mic, MicOff, Sparkles } from 'lucide-react';
import { WORRIES } from '../constants';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface Props {
  onContinue: (worry: string) => void;
  onBack: () => void;
}

export default function WorriesScreen({ onContinue, onBack }: Props) {
  const [concern, setConcern] = useState('');
  const { isListening, transcript, startListening, stopListening } = useSpeechRecognition();

  // Combine typed concern with transcript if transcript active
  const displayValue = isListening ? transcript || concern : concern;

  const handleToggleMic = () => {
    if (isListening) {
      setConcern(transcript || concern);
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-12 space-y-12 pb-32">
      <section className="text-center space-y-6">
        <div className="inline-flex p-5 bg-secondary-container rounded-3xl text-on-secondary-container shadow-sm">
          <Brain size={48} />
        </div>
        <h2 className="text-display-md text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-on-surface leading-tight">
          What are you worried about?
        </h2>
        <p className="text-on-surface-variant leading-relaxed text-lg italic opacity-80">
          "It's okay to feel this way! We're here to help."
        </p>
      </section>

      <div className="relative group">
        <textarea 
          value={displayValue}
          onChange={(e) => setConcern(e.target.value)}
          placeholder="e.g., Running out of things to say, feeling awkward..."
          className="w-full h-48 p-8 text-xl bg-surface-container-lowest rounded-3xl border-none shadow-xl focus:ring-4 focus:ring-primary-container transition-all placeholder:text-on-surface-variant/30 resize-none"
        />
        
        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          {isListening && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 rounded-full text-primary text-xs font-bold animate-pulse">
              <span className="w-2 h-2 bg-primary rounded-full"></span>
              Listening...
            </div>
          )}
          <button 
            onClick={handleToggleMic}
            className={`p-4 rounded-full shadow-lg transition-all active:scale-90 ${
              isListening ? 'bg-primary text-surface scale-110' : 'bg-surface-container-high text-primary hover:bg-primary-container'
            }`}
          >
            {isListening ? <Mic size={24} /> : <Mic size={24} />}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {WORRIES.map((w) => (
          <button 
            key={w.label}
            onClick={() => setConcern(prev => prev ? `${prev}, ${w.label}` : w.label)}
            className="px-6 py-3 bg-surface-container-high hover:bg-tertiary-container hover:scale-105 transition-all rounded-full flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-on-surface-variant"
          >
            {w.label} {w.emoji}
          </button>
        ))}
      </div>

      <section className="bg-surface-container rounded-3xl p-8 relative overflow-hidden group">
        <div className="relative z-10 flex flex-col gap-3">
          <h3 className="font-bold text-secondary text-xl">Gentle Reminder</h3>
          <p className="text-on-surface-variant leading-relaxed font-medium">
            Social anxiety is a natural response to growth. By naming your concerns, you've already taken the first step toward a smoother conversation.
          </p>
        </div>
        <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:opacity-10 transition-opacity">
          <Sparkles size={160} />
        </div>
      </section>

      <div className="fixed bottom-24 left-0 w-full px-6 flex justify-center z-40">
        <button 
          onClick={() => onContinue(displayValue)}
          className="organic-gradient text-surface font-bold px-12 py-5 rounded-full shadow-2xl hover:shadow-primary/40 hover:scale-105 transition-all active:scale-95 flex items-center gap-3"
        >
          <span>Let's work through it</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
}
