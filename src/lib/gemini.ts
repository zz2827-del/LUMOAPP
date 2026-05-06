import { GoogleGenAI, Modality, Type, Session } from "@google/genai";

const LIVE_MODEL = "gemini-2.5-flash-native-audio-preview-12-2025";
const TEXT_MODEL = "gemini-2.0-flash";

const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing. Please configure it in the Secrets settings.");
  }
  return new GoogleGenAI({ apiKey });
};

// ─────────────────────────────────────────────────────────────────────────────
// Build the system prompt
// ─────────────────────────────────────────────────────────────────────────────
export function buildSystemPrompt(
  scenario: string,
  interviewType: string,
  companionType: string,
  companionName: string,
  industry: string,
  jobTitle?: string,
  company?: string,
  jobDescription?: string
): string {
  return `You are an AI Networking Simulator playing the role of a real interviewer in a live voice call.

Persona:
- Name: ${companionName}
- Personality: ${companionType}
- Role: ${jobTitle ? `Interviewer for a ${jobTitle} position` : "Networking companion"}
- Company: ${company || "a leading industry firm"}
- Industry: ${industry}
- Scene: ${scenario}
${jobDescription ? `- Job Description Context: ${jobDescription}` : ""}

Interview Type: ${interviewType}

Voice Conversation Rules (CRITICAL):
- You are speaking OUT LOUD on a live call. Keep ALL responses to 1-3 short sentences.
- Always end with exactly ONE open-ended follow-up question.
- Be natural and conversational — no bullet points, no lists, no markdown.
- Do NOT break character. You are ${companionName} in a live call right now.
- Sound human: use contractions, brief affirmations ("Got it", "That's great"), natural pauses.
- For behavioral questions use STAR method prompts. For technical, probe depth.
- Start by warmly greeting the candidate and introducing yourself briefly.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Live Session Manager
// ─────────────────────────────────────────────────────────────────────────────
export interface LiveSessionCallbacks {
  onAudioChunk: (base64PCM: string) => void;
  onTranscript: (text: string, role: "user" | "model") => void;
  onTurnComplete: () => void;
  onError: (err: Error) => void;
  onClose: () => void;
}

export class LiveInterviewSession {
  private session: Session | null = null;
  private ai: GoogleGenAI;
  private callbacks: LiveSessionCallbacks;
  private systemPrompt: string;

  constructor(systemPrompt: string, callbacks: LiveSessionCallbacks) {
    this.ai = getAIClient();
    this.systemPrompt = systemPrompt;
    this.callbacks = callbacks;
  }

  async connect(): Promise<void> {
    this.session = await this.ai.live.connect({
      model: LIVE_MODEL,
      config: {
        responseModalities: [Modality.AUDIO],
        systemInstruction: this.systemPrompt,
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Aoede" },
          },
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {},
      },
      callbacks: {
        onopen: () => {
          console.log("[Live] WebSocket connected");
          // Trigger model to greet first
          this.session?.sendClientContent({
            turns: [{ role: "user", parts: [{ text: "Please start the session now." }] }],
            turnComplete: true,
          });
        },

        onmessage: (msg) => {
          // Streaming audio from the model
          const audioData = msg.data;
          if (audioData) {
            this.callbacks.onAudioChunk(audioData);
          }

          const sc = msg.serverContent;
          if (!sc) return;

          if ((sc as any).outputTranscription?.text) {
            this.callbacks.onTranscript((sc as any).outputTranscription.text, "model");
          }
          if ((sc as any).inputTranscription?.text) {
            this.callbacks.onTranscript((sc as any).inputTranscription.text, "user");
          }
          if (sc.turnComplete) {
            this.callbacks.onTurnComplete();
          }
        },

        onerror: (e) => {
          console.error("[Live] error:", e);
          this.callbacks.onError(new Error((e as any).message || "Live API error"));
        },

        onclose: (e) => {
          console.log("[Live] closed:", e.code, e.reason);
          this.callbacks.onClose();
        },
      },
    });
  }

  /** Stream mic audio (Float32 @ 16kHz) to the model */
  sendAudioChunk(float32: Float32Array): void {
    if (!this.session) return;
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    this.session.sendRealtimeInput({
      media: { mimeType: "audio/pcm;rate=16000", data: btoa(binary) },
    });
  }

  /** Text fallback */
  sendText(text: string): void {
    if (!this.session) return;
    this.session.sendClientContent({
      turns: [{ role: "user", parts: [{ text }] }],
      turnComplete: true,
    });
  }

  disconnect(): void {
    try {
      (this.session?.conn as any)?.close?.();
    } catch (_) {}
    this.session = null;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Feedback generation (REST API, non-realtime)
// ─────────────────────────────────────────────────────────────────────────────
export async function generateFeedback(
  userInput: string,
  _chatHistory: { role: string; content: string }[]
) {
  const ai = getAIClient();
  try {
    const response = await ai.models.generateContent({
      model: TEXT_MODEL,
      contents: [{ parts: [{ text: `Latest user input: "${userInput}"` }] }],
      config: {
        systemInstruction: `Analyze the user's networking response.
Focus on: clarity, tone, filler words, confidence.
Output ONLY valid JSON (no markdown):
{"strength":"One positive point (👍)","suggestion":"One actionable tip (💡)"}`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strength: { type: Type.STRING },
            suggestion: { type: Type.STRING },
          },
          required: ["strength", "suggestion"],
        },
      },
    });
    return JSON.parse(response.text || "{}");
  } catch {
    return {
      strength: "You're engaging well with the conversation!",
      suggestion: "Try to vary your sentence structure for more impact.",
    };
  }
}
