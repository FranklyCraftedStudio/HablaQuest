import { DIALECT_OPTIONS } from '../constants';
import type { Dialect, PlaybackSpeed } from '../types';

// Local Web Speech API TypeScript definitions for strict tsc compatibility
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionConstructor = new () => ISpeechRecognition;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export interface VoiceListenCallbacks {
  onInterimTranscript?: (text: string) => void;
  onFinalTranscript: (text: string) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

export interface VoiceTransportAdapter {
  isRecognitionSupported(): boolean;
  isSynthesisSupported(): boolean;
  startListening(dialect: Dialect, callbacks: VoiceListenCallbacks): void;
  stopListening(): void;
  speak(
    text: string,
    dialect: Dialect,
    speed: PlaybackSpeed,
    onEnd?: () => void
  ): void;
  stopSpeaking(): void;
}

// How long to wait in silence after you stop speaking before ending capture (in ms)
const SILENCE_TIMEOUT_MS = 2800;

function getBcp47ForDialect(dialect: Dialect): string {
  const found = DIALECT_OPTIONS.find((d) => d.value === dialect);
  return found ? found.bcp47 : 'es-MX';
}

class BrowserWebSpeechAdapter implements VoiceTransportAdapter {
  private recognition: ISpeechRecognition | null = null;
  private silenceTimer: ReturnType<typeof setTimeout> | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices();
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  private clearSilenceTimer(): void {
    if (this.silenceTimer !== null) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  isRecognitionSupported(): boolean {
    if (typeof window === 'undefined') return false;
    const win = window as unknown as WindowWithSpeech;
    return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
  }

  isSynthesisSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  private pickBestSpanishVoice(bcp47: string): SpeechSynthesisVoice | null {
    if (!this.isSynthesisSupported()) return null;
    if (this.voices.length === 0) {
      this.voices = window.speechSynthesis.getVoices();
    }

    const normalizedTarget = bcp47.toLowerCase();
    const exactLocaleVoices = this.voices.filter((v) =>
      v.lang.toLowerCase().startsWith(normalizedTarget)
    );

    const preferHighQuality = (list: SpeechSynthesisVoice[]) =>
      list.find((v) => /natural|neural|google|paulina|monica|jorge|elena/i.test(v.name)) ||
      list[0] ||
      null;

    if (exactLocaleVoices.length > 0) {
      return preferHighQuality(exactLocaleVoices);
    }

    const anySpanishVoices = this.voices.filter((v) =>
      v.lang.toLowerCase().startsWith('es')
    );
    return preferHighQuality(anySpanishVoices);
  }

  startListening(dialect: Dialect, callbacks: VoiceListenCallbacks): void {
    if (!this.isRecognitionSupported()) {
      callbacks.onError?.('Speech recognition is not supported in this browser.');
      return;
    }

    this.stopSpeaking();
    this.stopListening();

    const win = window as unknown as WindowWithSpeech;
    const RecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionClass) return;

    const recognition = new RecognitionClass();
    recognition.lang = getBcp47ForDialect(dialect);
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalCollected = '';
    let latestInterim = '';
    let hasEnded = false;

    const resetSilenceTimer = () => {
      this.clearSilenceTimer();
      this.silenceTimer = setTimeout(() => {
        if (this.recognition === recognition) {
          try {
            recognition.stop();
          } catch {
            // Ignore already-stopped state
          }
        }
      }, SILENCE_TIMEOUT_MS);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalCollected += res[0].transcript + ' ';
        } else {
          interim += res[0].transcript;
        }
      }

      latestInterim = interim;
      const combined = `${finalCollected}${interim}`.trim();
      if (combined) {
        callbacks.onInterimTranscript?.(combined);
        resetSilenceTimer();
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error !== 'aborted' && event.error !== 'no-speech') {
        callbacks.onError?.(`Microphone error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      if (hasEnded) return;
      hasEnded = true;
      this.clearSilenceTimer();

      if (this.recognition === recognition) {
        this.recognition = null;
      }

      const cleaned = `${finalCollected}${latestInterim}`.trim();
      if (cleaned) {
        callbacks.onFinalTranscript(cleaned);
      }
      callbacks.onEnd?.();
    };

    this.recognition = recognition;
    try {
      recognition.start();
    } catch {
      callbacks.onError?.('Could not start microphone capture.');
    }
  }

  stopListening(): void {
    this.clearSilenceTimer();
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore already-stopped state
      }
      this.recognition = null;
    }
  }

  speak(
    text: string,
    dialect: Dialect,
    speed: PlaybackSpeed,
    onEnd?: () => void
  ): void {
    if (!this.isSynthesisSupported() || !text.trim()) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();

    const bcp47 = getBcp47ForDialect(dialect);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = speed;
    utterance.pitch = 1.0;

    const chosenVoice = this.pickBestSpanishVoice(bcp47);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onend = () => {
      onEnd?.();
    };
    utterance.onerror = () => {
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }

  stopSpeaking(): void {
    if (this.isSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}

export const voiceService: VoiceTransportAdapter = new BrowserWebSpeechAdapter();