'use client';
// src/components/voice/useVoice.ts
// Core voice hook: STT (Sarvam + browser fallback) + TTS (Sarvam + browser fallback)

import { useState, useRef, useCallback } from 'react';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface UseVoiceOptions {
  language?: string;
  onTranscript?: (text: string) => void;
}

export function useVoice({ language = 'hi-IN', onTranscript }: UseVoiceOptions = {}) {
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const browserSTTRef = useRef<any>(null);

  // ---- SPEAK (TTS) ----
  const speak = useCallback(async (text: string): Promise<void> => {
    if (!text) return;
    setState('speaking');

    // Stop any current audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('application/json')) {
        const json = await res.json().catch(() => ({}));
        if (json.fallback || json.noKey || !res.ok) {
          console.info('[Saathi Voice] Using browser SpeechSynthesis fallback (Keyless/Sarvam fallback).');
          await browserSpeak(text, language);
          return;
        }
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      await new Promise<void>((resolve) => {
        audio.onended = () => {
          URL.revokeObjectURL(url);
          resolve();
        };
        audio.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(); // Don't block on audio error
        };
        audio.play().catch(() => resolve());
      });
    } catch (err: any) {
      // Fallback to browser TTS
      console.warn('[Saathi Voice] Falling back to browser SpeechSynthesis. Text:', text, 'Error:', err?.message);
      await browserSpeak(text, language);
    } finally {
      setState('idle');
    }
  }, [language]);

  // Browser speech synthesis fallback
  const browserSpeak = async (text: string, lang: string): Promise<void> => {
    if (!('speechSynthesis' in window)) {
      console.warn('[Saathi Voice] Browser SpeechSynthesis is not supported on this browser window.');
      return;
    }
    console.info('[Saathi Voice] Playing voice via browser SpeechSynthesis:', text);
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'en-IN' ? 'en-IN' : 'hi-IN';
      utter.rate = 0.85;
      utter.pitch = 1.0;
      utter.volume = 1.0;
      utter.onend = () => resolve();
      utter.onerror = (e) => {
        console.warn('[Saathi Voice] Browser SpeechSynthesis utterance error:', e);
        resolve();
      };
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    });
  };

  // ---- LISTEN (STT) ----
  const startListening = useCallback(async () => {
    if (state !== 'idle') return;
    setError(null);
    setTranscript('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/ogg';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setState('processing');
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await processAudio(blob);
      };

      recorder.start(100);
      setState('listening');
    } catch (err) {
      // Fallback to browser STT
      startBrowserSTT();
    }
  }, [state]);

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && state === 'listening') {
      mediaRecorderRef.current.stop();
    }
    if (browserSTTRef.current) {
      browserSTTRef.current.stop();
      browserSTTRef.current = null;
    }
  }, [state]);

  const processAudio = async (blob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'audio.webm');
      formData.append('language', language);

      const res = await fetch('/api/stt', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({ fallback: true }));

      if (data.fallback || data.noKey) {
        console.info('[Saathi Voice] Sarvam STT key not set or unavailable. Falling back to browser SpeechRecognition.');
        startBrowserSTT();
        return;
      }

      if (!data.transcript) {
        // Audio could not be transcribed
        const msg = language === 'hi-IN'
          ? 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।'
          : 'Sorry, could you say that again?';
        setTranscript('');
        setError(msg);
        setState('idle');
        return;
      }

      const text = data.transcript;
      setTranscript(text);
      setState('idle');
      onTranscript?.(text);
    } catch {
      const msg = language === 'hi-IN'
        ? 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।'
        : 'Sorry, could you say that again?';
      setError(msg);
      setState('idle');
    }
  };

  const startBrowserSTT = () => {
    console.warn('[Saathi Voice] Falling back to browser SpeechRecognition (webkitSpeechRecognition).');
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('[Saathi Voice] Web SpeechRecognition is not supported on this browser.');
      setError('Voice not supported in this browser. Please use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'en-IN' ? 'en-IN' : 'hi-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    browserSTTRef.current = recognition;

    setState('listening');

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      console.info('[Saathi Voice] Transcribed via browser SpeechRecognition:', text);
      setTranscript(text);
      setState('idle');
      onTranscript?.(text);
    };

    recognition.onerror = (e: any) => {
      console.warn('[Saathi Voice] Browser SpeechRecognition error:', e);
      const msg = language === 'hi-IN'
        ? 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।'
        : 'Sorry, could you say that again?';
      setError(msg);
      setState('idle');
    };

    recognition.onend = () => {
      if (state === 'listening') setState('idle');
    };

    recognition.start();
  };

  const toggleListening = useCallback(() => {
    if (state === 'idle') startListening();
    else if (state === 'listening') stopListening();
  }, [state, startListening, stopListening]);

  return {
    state,
    transcript,
    error,
    speak,
    startListening,
    stopListening,
    toggleListening,
    isListening: state === 'listening',
    isProcessing: state === 'processing',
    isSpeaking: state === 'speaking',
  };
}
