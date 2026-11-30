'use client';
// src/components/voice/useVoice.ts
// Core voice hook: STT (Sarvam + browser fallback) + TTS (Sarvam + browser fallback)
// Bug fixes:
//   (a) Mic stop: stopAll() terminates everything regardless of state
//   (b) Tab-switch audio: visibilitychange listener pauses active audio

import { useState, useRef, useCallback, useEffect } from 'react';
import { getLanguageMeta } from '@/lib/i18n/languages';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

interface UseVoiceOptions {
  language?: string;
  onTranscript?: (text: string) => void;
}

export function useVoice({ language = 'hi-IN', onTranscript }: UseVoiceOptions = {}) {
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hasSarvamSTT, setHasSarvamSTT] = useState<boolean | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const browserSTTRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Keep a stable ref for onTranscript callback to prevent stale closures
  const onTranscriptRef = useRef(onTranscript);
  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  // Check STT configuration on mount
  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then(res => res.json())
      .then(cfg => {
        if (active) setHasSarvamSTT(Boolean(cfg.sarvamConfigured));
      })
      .catch(() => {
        if (active) setHasSarvamSTT(false);
      });
    return () => { active = false; };
  }, []);

  // ── Bug (b): Stop audio when tab becomes hidden ──────────────────
  useEffect(() => {
    function handleVisibility() {
      if (document.hidden) {
        // Stop HTML Audio
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
        // Stop Speech Synthesis
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
        setState(prev => (prev === 'speaking' ? 'idle' : prev));
      }
    }
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // ── Stop everything immediately ───────────────────────────────────
  const stopAll = useCallback(() => {
    // Stop media recorder
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {}
    mediaRecorderRef.current = null;

    // Stop mic stream
    try {
      streamRef.current?.getTracks().forEach(t => t.stop());
    } catch {}
    streamRef.current = null;

    // Stop browser STT
    try {
      if (browserSTTRef.current) {
        browserSTTRef.current.abort();
        browserSTTRef.current = null;
      }
    } catch {}

    // Stop audio playback
    try {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    } catch {}

    // Stop speech synthesis
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}

    setState('idle');
    chunksRef.current = [];
  }, []);

  // ── SPEAK (TTS) ───────────────────────────────────────────────────
  const speak = useCallback(async (text: string): Promise<void> => {
    if (!text) return;
    // Stop any current audio before speaking
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setState('speaking');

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
          console.info('[Saathi Voice] Using browser SpeechSynthesis fallback (keyless/Sarvam unavailable).');
          await browserSpeak(text, language);
          return;
        }
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;

      await new Promise<void>((resolve) => {
        audio.onended = () => { URL.revokeObjectURL(url); resolve(); };
        audio.onerror = () => { URL.revokeObjectURL(url); resolve(); };
        audio.play().catch(() => resolve());
      });
    } catch (err: any) {
      console.warn('[Saathi Voice] Falling back to browser SpeechSynthesis. Error:', err?.message);
      await browserSpeak(text, language);
    } finally {
      setState('idle');
      audioRef.current = null;
    }
  }, [language]);

  // Browser speech synthesis fallback
  async function browserSpeak(text: string, lang: string): Promise<void> {
    if (!('speechSynthesis' in window)) {
      console.warn('[Saathi Voice] Browser SpeechSynthesis not supported.');
      return;
    }
    console.info('[Saathi Voice] Playing via browser SpeechSynthesis (fallback):', text.slice(0, 60));
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(text);
      synthRef.current = utter;
      utter.lang = getLanguageMeta(lang).speechLang || lang || 'hi-IN';
      utter.rate = 0.85;
      utter.pitch = 1.0;
      utter.volume = 1.0;
      utter.onend = () => resolve();
      utter.onerror = (e) => { console.warn('[Saathi Voice] SpeechSynthesis error:', e); resolve(); };
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    });
  }

  // ── Browser SpeechRecognition Fallback (Direct in Keyless Mode) ──
  const startBrowserSTT = useCallback(() => {
    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      console.warn('[Saathi Voice] SpeechRecognition not supported on this browser.');
      setError('Voice not supported in this browser. Please use Chrome.');
      setState('idle');
      return;
    }

    if (browserSTTRef.current) {
      try { browserSTTRef.current.abort(); } catch {}
      browserSTTRef.current = null;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = getLanguageMeta(language).speechLang || language || 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      browserSTTRef.current = recognition;

      let recognizedText = '';
      let delivered = false;

      recognition.onstart = () => {
        setState('listening');
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const current = (final || interim).trim();
        if (current) {
          recognizedText = current;
          setTranscript(current);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('[Saathi Voice] Browser SpeechRecognition error:', e?.error || e);
        const errType = e?.error;
        if (errType === 'no-speech' || errType === 'aborted') {
          // Graceful handling for silence or manual stop
          setState('idle');
          return;
        }
        if (errType === 'not-allowed') {
          setError(
            language?.startsWith('en')
              ? 'Microphone access denied. Please allow microphone permissions.'
              : 'माइक की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में अनुमति दें।'
          );
          setState('idle');
          return;
        }
        const msg = language?.startsWith('en')
          ? 'Sorry, could you say that again?'
          : language === 'hi-Latn'
          ? 'Maaf kijiye, main samajh nahi paya. Kripya fir se boliye ji.'
          : 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।';
        setError(msg);
        setState('idle');
      };

      recognition.onend = () => {
        if (browserSTTRef.current === recognition) {
          browserSTTRef.current = null;
        }
        setState('idle');
        const finalText = recognizedText.trim();
        if (finalText && !delivered) {
          delivered = true;
          console.info('[Saathi Voice] SpeechRecognition captured:', finalText);
          onTranscriptRef.current?.(finalText);
        }
      };

      recognition.start();
      setState('listening');
    } catch (err: any) {
      console.warn('[Saathi Voice] Error starting SpeechRecognition:', err);
      setState('idle');
    }
  }, [language]);

  // ── LISTEN (STT) ──────────────────────────────────────────────────
  const startListening = useCallback(async () => {
    if (state !== 'idle') return;
    setError(null);
    setTranscript('');

    // In keyless mode (Sarvam STT key not configured), use browser SpeechRecognition directly!
    if (hasSarvamSTT === false) {
      startBrowserSTT();
      return;
    }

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
        stream.getTracks().forEach(t => t.stop());
        setState('processing');
        const blob = new Blob(chunksRef.current, { type: mimeType });
        await processAudio(blob);
      };

      recorder.start(100);
      setState('listening');
    } catch (err) {
      // Microphone unavailable or getUserMedia failed → try browser STT
      console.warn('[Saathi Voice] getUserMedia error, falling back to browser STT:', err);
      startBrowserSTT();
    }
  }, [state, hasSarvamSTT, startBrowserSTT, language]);

  const stopListening = useCallback(() => {
    if (browserSTTRef.current) {
      try {
        browserSTTRef.current.stop();
      } catch {}
      return;
    }
    if (mediaRecorderRef.current && state === 'listening') {
      try { mediaRecorderRef.current.stop(); } catch {}
    }
  }, [state]);

  async function processAudio(blob: Blob) {
    try {
      const formData = new FormData();
      formData.append('audio', blob, 'audio.webm');
      formData.append('language', language);

      const res = await fetch('/api/stt', { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({ fallback: true }));

      if (data.fallback || data.noKey) {
        console.info('[Saathi Voice] Sarvam STT key not configured; switching to browser SpeechRecognition for next time.');
        setHasSarvamSTT(false);
        setState('idle');
        return;
      }

      if (!data.transcript) {
        const msg = language?.startsWith('en')
          ? 'Sorry, could you say that again?'
          : language === 'hi-Latn'
          ? 'Maaf kijiye, main samajh nahi paya. Kripya fir se boliye ji.'
          : 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।';
        setTranscript('');
        setError(msg);
        setState('idle');
        return;
      }

      setTranscript(data.transcript);
      setState('idle');
      onTranscriptRef.current?.(data.transcript);
    } catch {
      const msg = language?.startsWith('en')
        ? 'Sorry, could you say that again?'
        : language === 'hi-Latn'
        ? 'Maaf kijiye, main samajh nahi paya. Kripya fir se boliye ji.'
        : 'माफ़ कीजिए, मैं समझ नहीं पाया। कृपया फिर से बोलिए जी।';
      setError(msg);
      setState('idle');
    }
  }

  // ── Bug (a): toggleListening handles ALL states ───────────────────
  // If user taps mic while listening/processing/speaking → stopAll
  const toggleListening = useCallback(() => {
    if (state === 'idle') {
      startListening();
    } else {
      // Stop everything regardless of current state (listening, processing, speaking)
      stopAll();
    }
  }, [state, startListening, stopAll]);

  return {
    state,
    transcript,
    error,
    speak,
    startListening,
    stopListening,
    stopAll,
    toggleListening,
    isListening:   state === 'listening',
    isProcessing:  state === 'processing',
    isSpeaking:    state === 'speaking',
  };
}
