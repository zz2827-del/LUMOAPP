// ─────────────────────────────────────────────────────────────────────────────
// Playback — receives base64 PCM from Gemini Live (16-bit signed, 24kHz mono)
//
// Uses a scheduled continuous stream instead of chained BufferSources.
// This eliminates the click/pop at every chunk boundary.
// ─────────────────────────────────────────────────────────────────────────────

let audioCtx: AudioContext | null = null;
// nextStartTime tracks where the next chunk should be scheduled in the timeline
let nextStartTime = 0;

export function getAudioContext(): AudioContext {
  if (!audioCtx || audioCtx.state === 'closed') {
    // Let the browser pick its native sample rate — we resample in software below.
    // Forcing 24000 can cause the OS to do a low-quality resample on some devices.
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    nextStartTime = 0;
  }
  return audioCtx;
}

export async function enqueueAudioChunk(base64Data: string): Promise<void> {
  const ctx = getAudioContext();

  if (ctx.state === 'suspended') await ctx.resume();

  // Decode base64 → bytes
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  // Interpret as signed 16-bit little-endian PCM @ 24kHz
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768.0;

  // Create buffer at the source rate (24kHz); the AudioContext will
  // resample to its own sample rate automatically — no quality loss.
  const buffer = ctx.createBuffer(1, float32.length, 24000);
  buffer.getChannelData(0).set(float32);

  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(ctx.destination);

  // Schedule chunk to start exactly when the previous one ends.
  // If we've fallen behind real time (first chunk or after a gap), snap to now.
  const startAt = Math.max(nextStartTime, ctx.currentTime);
  src.start(startAt);
  nextStartTime = startAt + buffer.duration;
}

// Legacy alias
export const playTtsChunk = enqueueAudioChunk;

export function stopPlayback() {
  if (audioCtx) {
    audioCtx.close().catch(() => {});
    audioCtx = null;
  }
  nextStartTime = 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// Microphone — captures mic audio and delivers Float32Array frames at 16kHz
// The LiveInterviewSession handles encoding to PCM/base64 itself.
// ─────────────────────────────────────────────────────────────────────────────

export class MicrophoneStreamer {
  private stream: MediaStream | null = null;
  private micCtx: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private active = false;
  private onFrame: (float32: Float32Array) => void;

  constructor(onFrame: (float32: Float32Array) => void) {
    this.onFrame = onFrame;
  }

  async start(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: 16000,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    this.micCtx = new AudioContext({ sampleRate: 16000 });
    this.sourceNode = this.micCtx.createMediaStreamSource(this.stream);
    this.processorNode = this.micCtx.createScriptProcessor(4096, 1, 1);
    this.active = true;

    this.processorNode.onaudioprocess = (e) => {
      if (!this.active) return;
      // Pass a copy so the buffer doesn't get reused
      const frame = e.inputBuffer.getChannelData(0);
      this.onFrame(new Float32Array(frame));
    };

    // Route: source → processor → silent gain (not destination!)
    // Connecting to destination would send mic audio to the speaker = feedback noise.
    const silentGain = this.micCtx.createGain();
    silentGain.gain.value = 0;
    this.sourceNode.connect(this.processorNode);
    this.processorNode.connect(silentGain);
    silentGain.connect(this.micCtx.destination);
  }

  stop() {
    this.active = false;
    try { this.processorNode?.disconnect(); } catch (_) {}
    try { this.sourceNode?.disconnect(); } catch (_) {}
    this.stream?.getTracks().forEach(t => t.stop());
    this.micCtx?.close().catch(() => {});
    this.processorNode = null;
    this.sourceNode = null;
    this.stream = null;
    this.micCtx = null;
  }
}
