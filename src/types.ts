export interface SimulationConfig {
  jobTitle: string;
  company: string;
  interviewerPersona: string;
  jobDescription?: string;
  industry: string;
}

export type Screen = 'landing' | 'onboarding' | 'gallery' | 'worries' | 'setup' | 'simulation' | 'report';

export interface UserInfo {
  background: string;
  interest: string;
  experience: string;
}

export interface Scenario {
  id: string;
  title: string;
  icon: string;
  description: string;
  color: string;
  companionType: string;
  image: string;
  interviewType: 'behavioral' | 'technical' | 'screening' | 'casual';
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  feedback?: {
    strength: string;
    suggestion: string;
  };
}

export interface SimulationState {
  scenario: Scenario | null;
  companionName: string;
  industry: string;
  companionRole: string;
  messages: Message[];
  isThinking: boolean;
  isListening: boolean;
}
