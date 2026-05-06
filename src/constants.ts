import { Scenario } from './types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'coffee-chat',
    title: 'Coffee Chat',
    icon: 'Coffee',
    description: 'Practice casual peer networking and building organic connections in a relaxed cafe atmosphere.',
    color: 'bg-primary-container',
    companionType: 'Peer',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200',
    interviewType: 'casual'
  },
  {
    id: 'interview',
    title: 'Interview',
    icon: 'Briefcase',
    description: 'Professional prep for career milestones. Practice handling tough questions with confidence.',
    color: 'bg-secondary-container',
    companionType: 'Recruiter',
    image: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&q=80&w=1200',
    interviewType: 'behavioral'
  },
  {
    id: 'in-person',
    title: 'In-person Networking',
    icon: 'Users',
    description: 'Master the art of event networking and group conversations in a professional setting.',
    color: 'bg-tertiary-container',
    companionType: 'Industry Expert',
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&q=80&w=1200',
    interviewType: 'screening'
  },
  {
    id: 'zoom-call',
    title: 'Zoom Call',
    icon: 'Video',
    description: 'Virtual practice for remote work and digital meetings. Perfect your screen presence.',
    color: 'bg-surface-container-highest',
    companionType: 'Manager',
    image: 'https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?auto=format&fit=crop&q=80&w=1200',
    interviewType: 'screening'
  }
];

export const INDUSTRIES = [
  'Tech', 'Healthcare', 'Finance', 'Education', 'Entertainment', 'Sustainability', 'Other'
];

export const WORRIES = [
  { label: 'Nervous', emoji: '😅' },
  { label: 'Unsure', emoji: '🤔' },
  { label: 'Excited', emoji: '✨' }
];
