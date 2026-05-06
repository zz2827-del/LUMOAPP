import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, X, Loader2, ArrowRight, PhoneOff, Volume2 } from 'lucide-react';
import { Message, Scenario } from '../types';
import { LiveInterviewSession, buildSystemPrompt, generateFeedback } from '../lib/gemini';
import { enqueueAudioChunk, stopPlayback, MicrophoneStreamer } from '../lib/audio';

interface Props {
  scenario: Scenario;
  companionName: string;
  industry: string;
  companionRole: string;
  jobTitle?: string;
  company?: string;
  jobDescription?: string;
  onEnd: (messages: Message[]) => void;
}

type SessionStatus = 'idle' | 'connecting' | 'live' | 'ai_talking' | 'error';

export default function SimulationScreen({
  scenario,
  companionName,
  companionRole,
  industry,
  jobTitle,
  company,
  jobDescription,
  onEnd,
}: Props) {
  const [status, setStatus] = useState<SessionStatus>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [aiCaption, setAiCaption] = useState('');
  const [userCaption, setUserCaption] = useState('');
  const [error, setError] = useState<string | null>(null);

  const sessionRef = useRef<LiveInterviewSession | null>(null);
  const micRef = useRef<MicrophoneStreamer | null>(null);
  const messagesRef = useRef<Message[]>([]);
  const aiTranscriptRef = useRef('');
  const userTranscriptRef = useRef('');

  useEffect(() => { messagesRef.current = messages; }, [messages]);

  const recruiterImage =
    companionRole === 'Peer'
      ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
      : companionRole === 'Manager'
      ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400'
      : 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400';

  const teardown = useCallback(() => {
    micRef.current?.stop();
    micRef.current = null;
    sessionRef.current?.disconnect();
    sessionRef.current = null;
    stopPlayback();
  }, []);

  useEffect(() => () => teardown(), [teardown]);

  const commitAiTurn = useCallback(() => {
    const text = aiTranscriptRef.current.trim();
    aiTranscriptRef.current = '';
    setAiCaption('');
    if (!text) return;
    setMessages(prev => [...prev, { role: 'assistant', content: text }]);
  }, []);

  const commitUserTurn = useCallback(async (text: string) => {
    if (!text.trim()) return;
    const feedback = await generateFeedback(text, messagesRef.current).catch(() => undefined);
    setMessages(prev => [...prev, { role: 'user', content: text.trim(), feedback }]);
    setUserCaption('');
    userTranscriptRef.current = '';
  }, []);

  const handleStart = async () => {
    setStatus('connecting');
    setError(null);

    const systemPrompt = buildSystemPrompt(
      scenario.title,
      scenario.interviewType,
      companionRole,
      companionName,
      industry,
      jobTitle,
      company,
      jobDescription
    );

    const liveSession = new LiveInterviewSession(systemPrompt, {
      onAudioChunk: (base64PCM) => {
        enqueueAudioChunk(base64PCM);
        setStatus('ai_talking');
      },
      onTranscript: (text, role) => {
        if (role === 'model') {
          aiTranscriptRef.current += text;
          setAiCaption(aiTranscriptRef.current);
        } else {
          // Accumulate user transcript while they speak
          userTranscriptRef.current = text;
          setUserCaption(text);
        }
      },
      onTurnComplete: () => {
        commitAiTurn();
        setStatus('live');
        // Commit any pending user turn when AI responds
        const pending = userTranscriptRef.current.trim();
        if (pending) commitUserTurn(pending);
      },
      onError: (err) => {
        setError(err.message);
        setStatus('error');
      },
      onClose: () => {
        if (status !== 'idle') setStatus('error');
      },
    });

    sessionRef.current = liveSession;

    try {
      await liveSession.connect();

      // Start mic: stream Float32 frames straight to the session
      const mic = new MicrophoneStreamer((float32) => {
        liveSession.sendAudioChunk(float32);
      });
      micRef.current = mic;
      await mic.start();

      setStatus('live');
    } catch (err: any) {
      setError(err.message || 'Failed to connect. Check your API key.');
      setStatus('error');
      teardown();
    }
  };

  const handleEnd = () => {
    teardown();
    onEnd(messagesRef.current);
  };

  const statusLabel: Record<SessionStatus, string> = {
    idle: '',
    connecting: 'Connecting...',
    live: 'Listening',
    ai_talking: `${companionName} is speaking`,
    error: 'Connection error',
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-black overflow-hidden select-none">
      {/* Scene */}
      <div className="relative h-[65%] w-full overflow-hidden">
        <motion.div
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={scenario.image}
            alt={scenario.title}
            className="w-full h-full object-cover brightness-[0.7] contrast-[1.1]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
        </motion.div>

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20">
          <button
            onClick={handleEnd}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/20 transition-all"
          >
            <X size={20} />
          </button>

          <div className="flex flex-col items-end">
            {status !== 'idle' && (
              <div className="flex items-center gap-2 bg-red-500/90 backdrop-blur-md px-3 py-1 rounded-full border border-red-400/50 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white">Live Call</span>
              </div>
            )}
            <span className="text-[10px] font-bold text-white/50 mt-2 uppercase tracking-tighter">
              {companionName} • {companionRole}
            </span>
          </div>
        </div>

        {/* Live captions */}
        <div className="absolute bottom-12 left-0 right-0 px-10 z-30 pointer-events-none">
          <AnimatePresence mode="wait">
            {(aiCaption || userCaption) && (
              <motion.div
                key={aiCaption ? 'ai' : 'user'}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="max-w-4xl space-y-2"
              >
                {aiCaption && (
                  <p className="text-xl md:text-2xl font-black text-white leading-tight tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    <span className="text-white/60 mr-3 uppercase text-[10px] tracking-[0.3em] font-black">
                      {companionName}:
                    </span>
                    {aiCaption}
                  </p>
                )}
                {userCaption && status === 'live' && (
                  <p className="text-xl md:text-2xl font-bold text-white/80 leading-tight italic drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                    <span className="text-white/40 mr-3 uppercase text-[10px] tracking-[0.3em] font-black not-italic">
                      You:
                    </span>
                    {userCaption}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="flex-grow bg-black flex flex-col items-center justify-center relative px-6">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent pointer-events-none" />

        {/* Error */}
        {error && (
          <div className="absolute top-4 left-6 right-6 z-50">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-900/50 backdrop-blur-xl border border-red-500/50 p-4 rounded-2xl flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-red-400">
                  Connection Failed
                </span>
                <p className="text-xs text-red-200 font-medium mt-0.5">{error}</p>
              </div>
              <button onClick={() => setError(null)} className="text-red-400 ml-4">
                <X size={16} />
              </button>
            </motion.div>
          </div>
        )}

        {status === 'idle' ? (
          <div className="flex flex-col items-center gap-10 z-10">
            <div className="text-center space-y-3">
              <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic">
                Call with {companionName}
              </h2>
              <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-[10px]">
                Live voice · {industry} · {scenario.interviewType}
              </p>
            </div>
            <button
              onClick={handleStart}
              className="bg-white text-black px-16 py-6 rounded-full font-black text-2xl shadow-[0_0_50px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4"
            >
              Enter Session
              <ArrowRight size={32} />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-10 z-10 w-full max-w-md">
            {/* Pulse orb */}
            <div className="relative">
              <AnimatePresence>
                {status === 'live' && (
                  <motion.div
                    key="listening-pulse"
                    initial={{ scale: 1, opacity: 0.4 }}
                    animate={{ scale: [1, 2.5, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-green-400/30 rounded-full -z-10 blur-xl"
                  />
                )}
                {status === 'ai_talking' && (
                  <motion.div
                    key="speaking-pulse"
                    initial={{ scale: 1, opacity: 0.4 }}
                    animate={{ scale: [1, 2.2, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-blue-400/30 rounded-full -z-10 blur-xl"
                  />
                )}
              </AnimatePresence>

              <div
                className={`w-32 h-32 flex flex-col items-center justify-center rounded-full border-4 transition-all relative z-10 ${
                  status === 'live'
                    ? 'bg-white border-white/20 text-black'
                    : status === 'ai_talking'
                    ? 'bg-blue-950 border-blue-400/60 text-blue-300'
                    : status === 'connecting'
                    ? 'bg-black border-white/20 text-white'
                    : 'bg-red-950 border-red-500/60 text-red-300'
                }`}
              >
                {status === 'connecting' && <Loader2 size={44} className="animate-spin" />}
                {status === 'live' && <Mic size={44} className="animate-pulse" />}
                {status === 'ai_talking' && <Volume2 size={44} className="animate-pulse" />}
                {status === 'error' && <MicOff size={44} />}
              </div>

              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30">
                  {statusLabel[status]}
                </span>
              </div>
            </div>

            {/* Last message preview */}
            {messages.length > 0 && !aiCaption && !userCaption && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 w-full bg-white/5 border border-white/10 rounded-2xl p-4"
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-1">
                  Last message
                </p>
                <p className="text-sm text-white/60 line-clamp-3">
                  {messages[messages.length - 1].content}
                </p>
              </motion.div>
            )}

            {/* End call */}
            <button
              onClick={handleEnd}
              className="mt-2 flex items-center gap-3 px-8 py-3 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/40 transition-all font-black text-sm uppercase tracking-widest"
            >
              <PhoneOff size={16} />
              End Call
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
