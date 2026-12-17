import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Detects sustained blowing into the microphone using Web Audio API.
 * Also supports a manual hold-to-blow progress fallback for quiet rooms or denied mic access.
 */
export function useMicBlow({ onBlowComplete, active }) {
  const [isListening, setIsListening] = useState(false);
  const [blowLevel, setBlowLevel] = useState(0); // 0..100
  const [blowProgress, setBlowProgress] = useState(0); // 0..100
  const [micError, setMicError] = useState('');

  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const progressRef = useRef(0);
  const completedRef = useRef(false);
  const holdingRef = useRef(false);
  const micRequestRef = useRef(0);
  const micPendingRef = useRef(false);
  const onCompleteRef = useRef(onBlowComplete);

  useEffect(() => {
    onCompleteRef.current = onBlowComplete;
  }, [onBlowComplete]);

  const stopAudioTracks = useCallback(() => {
    micRequestRef.current += 1;
    micPendingRef.current = false;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    const context = audioCtxRef.current;
    audioCtxRef.current = null;
    if (context && context.state !== 'closed') context.close().catch(() => {});
  }, []);

  const stopMic = useCallback(() => {
    stopAudioTracks();
    setIsListening(false);
    setBlowLevel(0);
  }, [stopAudioTracks]);

  const resetBlow = useCallback(() => {
    progressRef.current = 0;
    completedRef.current = false;
    holdingRef.current = false;
    setBlowProgress(0);
    setBlowLevel(0);
    setMicError('');
  }, []);

  const advanceProgress = useCallback((energy, frameScale) => {
    if (completedRef.current) return;
    if (energy > 38) {
      progressRef.current = Math.min(100, progressRef.current + (energy / 100) * 3.4 * frameScale);
    } else {
      progressRef.current = Math.max(0, progressRef.current - 0.8 * frameScale);
    }
    setBlowProgress(Math.round(progressRef.current));
    if (progressRef.current >= 100 && !completedRef.current) {
      completedRef.current = true;
      stopMic();
      onCompleteRef.current?.();
    }
  }, [stopMic]);

  const startMic = useCallback(async () => {
    if (micPendingRef.current || streamRef.current) return;
    setMicError('');
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices?.getUserMedia || !AudioContext) {
      setMicError('Microphone is not supported in this browser. Use "Hold to Blow" below!');
      return;
    }
    const request = ++micRequestRef.current;
    micPendingRef.current = true;
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const resumed = ctx.resume().then(() => true, () => false);
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (request !== micRequestRef.current || completedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      const canListen = await resumed;
      if (request !== micRequestRef.current) return;
      if (!canListen) throw new Error('Audio context could not start.');

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setIsListening(true);

      let previousSample = performance.now();
      const sample = (now) => {
        if (!audioCtxRef.current || completedRef.current) return;
        analyser.getByteFrequencyData(data);

        // Blowing air creates broad low-mid frequency energy
        let sum = 0;
        const bins = Math.min(48, data.length);
        for (let i = 1; i < bins; i++) {
          sum += data[i];
        }
        const avg = sum / (bins - 1);
        const normalized = Math.min(100, Math.max(0, Math.round((avg - 14) * 1.65)));
        setBlowLevel(normalized);
        if (!holdingRef.current) advanceProgress(normalized, Math.min(3, (now - previousSample) * 0.06));
        previousSample = now;

        if (!completedRef.current) rafRef.current = requestAnimationFrame(sample);
      };

      rafRef.current = requestAnimationFrame(sample);
    } catch {
      if (request !== micRequestRef.current) return;
      stopAudioTracks();
      setMicError('Mic permission declined — no problem! Press and hold "Hold to Blow" below.');
      setIsListening(false);
    } finally {
      if (request === micRequestRef.current) micPendingRef.current = false;
    }
  }, [advanceProgress, stopAudioTracks]);

  // Manual hold-to-blow animation loop
  useEffect(() => {
    if (!active) {
      stopAudioTracks();
      const reset = requestAnimationFrame(() => {
        setIsListening(false);
        setBlowLevel(0);
      });
      return () => cancelAnimationFrame(reset);
    }
    let id = null;
    let previousFrame = performance.now();
    const tick = (now) => {
      if (holdingRef.current && !completedRef.current) {
        setBlowLevel(88);
        advanceProgress(88, Math.min(3, (now - previousFrame) * 0.06));
      }
      previousFrame = now;
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      if (id) cancelAnimationFrame(id);
    };
  }, [active, advanceProgress, stopAudioTracks]);

  useEffect(() => () => stopAudioTracks(), [stopAudioTracks]);

  const setManualHolding = useCallback((isHolding) => {
    holdingRef.current = isHolding;
    if (!isHolding && !isListening) {
      setBlowLevel(0);
    }
  }, [isListening]);

  return {
    isListening,
    blowLevel,
    blowProgress,
    micError,
    startMic,
    stopMic,
    resetBlow,
    setManualHolding,
  };
}
