import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Screen, UserInfo, Scenario, Message, SimulationConfig } from './types';
import LandingScreen from './components/LandingScreen';
import OnboardingScreen from './components/OnboardingScreen';
import GalleryScreen from './components/GalleryScreen';
import WorriesScreen from './components/WorriesScreen';
import SetupScreen from './components/SetupScreen';
import SimulationScreen from './components/SimulationScreen';
import ReportScreen from './components/ReportScreen';
import { User, MessageCircle, Home } from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [worry, setWorry] = useState('');
  const [simConfig, setSimConfig] = useState<SimulationConfig | null>(null);
  const [history, setHistory] = useState<Message[]>([]);

  const handleStart = () => setScreen('onboarding');
  
  const handleOnboarding = (info: UserInfo) => {
    setUserInfo(info);
    setScreen('gallery');
  };

  const handleScenarioSelect = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setScreen('worries');
  };

  const handleWorries = (w: string) => {
    setWorry(w);
    setScreen('setup');
  };

  const handleSetup = (config: SimulationConfig) => {
    setSimConfig(config);
    setScreen('simulation');
  };

  const handleSimEnd = (msgs: Message[]) => {
    setHistory(msgs);
    setScreen('report');
  };

  const reset = () => {
    setScreen('gallery');
    setHistory([]);
  };

  const goHome = () => {
    setScreen('landing');
    setUserInfo(null);
    setSelectedScenario(null);
    setWorry('');
    setSimConfig(null);
    setHistory([]);
  };

  const renderScreen = () => {
    switch (screen) {
      case 'landing':
        return <LandingScreen onStart={handleStart} />;
      case 'onboarding':
        return <OnboardingScreen onContinue={handleOnboarding} />;
      case 'gallery':
        return <GalleryScreen onSelect={handleScenarioSelect} />;
      case 'worries':
        return <WorriesScreen onBack={() => setScreen('gallery')} onContinue={handleWorries} />;
      case 'setup':
        return <SetupScreen onBack={() => setScreen('worries')} onGenerate={handleSetup} />;
      case 'simulation':
        return selectedScenario && simConfig ? (
          <SimulationScreen 
            scenario={selectedScenario}
            companionName="Maya" // A friendly default name
            companionRole={simConfig.interviewerPersona}
            industry={simConfig.industry}
            jobTitle={simConfig.jobTitle}
            company={simConfig.company}
            jobDescription={simConfig.jobDescription}
            onEnd={handleSimEnd}
          />
        ) : null;
      case 'report':
        return <ReportScreen messages={history} onRestart={reset} onHome={goHome} />;
      default:
        return <LandingScreen onStart={handleStart} />;
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Top Nav (shown on most screens except landing and simulation) */}
      {!['landing', 'simulation'].includes(screen) && (
        <header className="w-full top-0 sticky bg-surface/80 backdrop-blur-md z-50">
          <div className="flex items-center justify-between px-6 py-6 max-w-screen-xl mx-auto">
            <button 
              onClick={() => setScreen(prev => {
                const map: Record<string, Screen> = {
                  'onboarding': 'landing',
                  'gallery': 'onboarding',
                  'worries': 'gallery',
                  'setup': 'worries',
                  'report': 'gallery'
                };
                return map[prev] || 'landing';
              })}
              className="flex items-center justify-center w-12 h-12 rounded-full bg-surface-container-low text-primary hover:opacity-80 active:scale-95 transition-all"
            >
              <ArrowLeftIcon />
            </button>
            <h1 className="text-2xl font-extrabold text-primary tracking-tight">Lumo</h1>
            <div className="w-12"></div>
          </div>
        </header>
      )}

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={screen}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
          >
            {renderScreen()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Nav (Gallery and Report) */}
      {['gallery', 'report'].includes(screen) && (
        <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-4 bg-surface/80 backdrop-blur-lg shadow-[0_-4px_32px_rgba(55,57,40,0.06)] rounded-t-[3rem]">
          <div onClick={goHome} className="flex flex-col items-center justify-center text-on-surface/40 px-6 py-2 hover:text-primary transition-colors cursor-pointer">
            <Home size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Home</span>
          </div>
          <div className="flex flex-col items-center justify-center bg-tertiary-container text-on-tertiary-container rounded-full px-6 py-2 scale-105 shadow-sm cursor-pointer">
            <MessageCircle size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Scenarios</span>
          </div>
          <div className="flex flex-col items-center justify-center text-on-surface/40 px-6 py-2 hover:text-primary transition-colors cursor-pointer">
            <User size={24} />
            <span className="text-[10px] font-bold uppercase tracking-widest mt-1">Profile</span>
          </div>
        </nav>
      )}
    </div>
  );
}

function ArrowLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
  );
}

