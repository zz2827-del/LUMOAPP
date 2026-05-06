import React from 'react';
import { motion } from 'motion/react';
import { MessageSquare, ArrowRight, Star, Users, Briefcase } from 'lucide-react';

interface Props {
  onStart: () => void;
}

export default function LandingScreen({ onStart }: Props) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] text-center px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8 max-w-2xl"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-surface shadow-lg">
            <MessageSquare size={32} />
          </div>
          <span className="px-4 py-1.5 rounded-full bg-tertiary-container text-on-tertiary-container text-xs font-bold tracking-wider uppercase">
            Welcome to your oasis
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-on-surface leading-tight">
          Let’s practice <span className="text-primary italic">networking</span> 💬
        </h1>

        <p className="text-lg md:text-xl text-on-surface-variant leading-relaxed px-4">
          Your low-pressure space to grow your social confidence through AI-powered conversations.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
          <button 
            onClick={onStart}
            className="organic-gradient text-surface px-10 py-5 rounded-full font-bold text-lg hover:opacity-90 active:scale-95 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
          >
            Get Started
            <ArrowRight size={20} />
          </button>
          <button className="bg-secondary-container text-on-secondary-container px-10 py-5 rounded-full font-bold text-lg hover:bg-secondary-container/80 active:scale-95 transition-all">
            Log In
          </button>
        </div>

        <div className="flex items-center justify-center gap-4 pt-12">
          <div className="flex -space-x-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-12 h-12 rounded-full border-4 border-surface overflow-hidden bg-surface-container-high">
                <img 
                  src={`https://picsum.photos/seed/user${i}/100/100`} 
                  alt="user" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
          <p className="text-sm font-bold text-secondary tracking-tight">
            Joined by 2,000+ social learners
          </p>
        </div>
      </motion.div>

      {/* Background blobs */}
      <div className="fixed top-[-10%] left-[-5%] w-[400px] h-[400px] bg-secondary-container/30 rounded-full blur-[100px] -z-10"></div>
      <div className="fixed bottom-[-10%] right-[-5%] w-[350px] h-[350px] bg-primary-container/30 rounded-full blur-[90px] -z-10"></div>
    </div>
  );
}
