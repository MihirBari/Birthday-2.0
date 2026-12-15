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
  const onCompleteRef = useRef(onBlowComplete);

  useEffect(() => {
    onCompleteRef.current = onBlowComplete;
  }, [onBlowComplete]);

  const stopAudioTracks = useCallback(() => {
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
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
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

  const advanceProgress = useCallback((energy) => {
    if (completedRef.current) return;
    if (energy > 38) {
      progressRef.current = Math.min(100, progressRef.current + (energy / 100) * 3.4);
    } else {
      progressRef.current = Math.max(0, progressRef.current - 0.8);
    }
    setBlowProgress(Math.round(progressRef.current));
    if (progressRef.current >= 100 && !completedRef.current) {
      completedRef.current = true;
      stopMic();
      onCompleteRef.current?.();
    }
  }, [stopMic]);

  const startMic = useCallback(async () => {
    setMicError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone is not supported in this browser. Use "Hold to Blow" below!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setIsListening(true);

      const sample = () => {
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
        advanceProgress(normalized);

        rafRef.current = requestAnimationFrame(sample);
      };

      rafRef.current = requestAnimationFrame(sample);
    } catch {
      setMicError('Mic permission declined — no problem! Press and hold "Hold to Blow" below.');
      setIsListening(false);
    }
  }, [advanceProgress]);

  // Manual hold-to-blow animation loop
  useEffect(() => {
    if (!active) {
      stopAudioTracks();
      return undefined;
    }
    let id = null;
    const tick = () => {
      if (holdingRef.current && !completedRef.current) {
        setBlowLevel(88);
        advanceProgress(88);
      }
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
