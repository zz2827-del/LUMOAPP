import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Layout, ShieldCheck, Zap, MessageSquare, ArrowRight, Home } from 'lucide-react';
import { Message } from '../types';

interface Props {
  messages: Message[];
  onRestart: () => void;
  onHome: () => void;
}

export default function ReportScreen({ messages, onRestart, onHome }: Props) {
  // Mock aggregation or just show the highlights if available
  const insights = [
    { 
      title: 'Clarity & Structure', 
      icon: Layout, 
      color: 'bg-primary-container/30', 
      iconColor: 'text-primary',
      focus: 'Are ideas easy to follow and stay on topic?',
      feedbacks: messages.filter(m => m.role === 'user' && m.feedback).map(m => m.feedback?.suggestion).slice(0, 2)
    },
    { 
      title: 'Professional Language', 
      icon: messageSquareToLucide(MessageSquare), 
      color: 'bg-secondary-container/30', 
      iconColor: 'text-secondary',
      focus: 'Tone and vocabulary choice for networking.',
      feedbacks: ["Great job avoiding slang!", "Consider replacing 'kinda' with 'somewhat'."]
    },
    { 
      title: 'Confidence & Assertiveness', 
      icon: ShieldCheck, 
      color: 'bg-tertiary-container/30', 
      iconColor: 'text-tertiary',
      focus: 'Using clear, confident phrasing.',
      feedbacks: ["You handled the introduction very well.", "Try to pause instead of using fillers."]
    }
  ];

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 pb-32 space-y-12">
      <header className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-tertiary-container mb-2 text-4xl">
          📊
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-on-surface">Your Practice Insights</h2>
        <p className="text-on-surface-variant text-lg leading-relaxed max-w-md mx-auto">
          Review your detailed feedback from today's session to sharpen your networking skills.
        </p>
      </header>

      <div className="space-y-6">
        {insights.map((sec, i) => (
          <motion.section 
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`${sec.color} p-8 rounded-3xl border border-black/5 space-y-6`}
          >
            <div className="flex items-center gap-3 border-b border-black/5 pb-4">
              <div className={`${sec.iconColor} p-2 rounded-xl bg-white/50 backdrop-blur-sm`}>
                <sec.icon size={24} />
              </div>
              <h3 className="font-bold text-on-surface text-xl">{sec.title}</h3>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Focus</p>
                <p className="text-on-surface font-medium">{sec.focus}</p>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Feedback</p>
                <div className="space-y-3">
                  {sec.feedbacks.length > 0 ? sec.feedbacks.map((f, fi) => (
                    <div key={fi} className="flex items-start gap-3 bg-white/60 p-4 rounded-2xl shadow-sm italic text-on-surface-variant">
                      <Zap size={16} className="text-primary shrink-0 mt-1" />
                      <span>{f}</span>
                    </div>
                  )) : (
                    <div className="flex items-start gap-3 bg-white/60 p-4 rounded-2xl shadow-sm italic text-on-surface-variant">
                      <Zap size={16} className="text-primary shrink-0 mt-1" />
                      <span>Continue practicing to see specific feedback here!</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.section>
        ))}
      </div>

      <section className="text-center p-8 rounded-full bg-white/50 border border-primary/10 shadow-sm animate-pulse">
        <p className="italic text-primary text-xl font-bold">
          "Small steps today lead to effortless conversations tomorrow. You've got this!"
        </p>
      </section>

      <div className="flex flex-col gap-4">
        <button 
          onClick={onRestart}
          className="w-full organic-gradient text-surface py-5 rounded-full font-bold text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all active:scale-95"
        >
          Next Practice
        </button>
        <button 
          onClick={onHome}
          className="w-full bg-surface-container-highest text-on-surface py-5 rounded-full font-bold text-lg hover:scale-[1.02] transition-all active:scale-95"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

// Utility to handle icon types safely
function messageSquareToLucide(C: any) {
  return C;
}
