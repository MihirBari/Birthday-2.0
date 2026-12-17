import { useCallback, useEffect, useRef, useState } from 'react';

const MUSIC_BOX_NOTES = [
  523.25, 659.25, 783.99, 987.77, // Cmaj7
  587.33, 698.46, 880.0, 1046.5, // Dm7
  493.88, 659.25, 783.99, 987.77, // Em7
  440.0, 523.25, 659.25, 783.99, // Am7
];

/**
 * Coordinates the Birthday Song playback (with smooth ducking while the mic
 * listens for candle-blowing), a gentle ambient music-box loop while exploring
 * the cosmos, and Web Audio API celebration chimes.
 */
export function useBirthdayAudio({
  songUrl,
  ambientUrl = null,
  jukeboxMode = 'musicbox',
  hasEntered = false,
  isWishMode,
  isMicListening,
  isDuetActive = false,
}) {
  const audioRef = useRef(null);
  const ambientAudioRef = useRef(null);
  const sfxCtxRef = useRef(null);
  const sfxOutputRef = useRef(null);
  const fadeRafRef = useRef(null);
  const userPausedRef = useRef(false);

  const [isSongPlaying, setIsSongPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [songVolume, setSongVolume] = useState(0.85);
  const [songError, setSongError] = useState('');
  const [songCurrentTime, setSongCurrentTime] = useState(0);
  const [songDuration, setSongDuration] = useState(0);
  const [activeVoiceId, setActiveVoiceId] = useState(null);
  const isVoicePlaying = activeVoiceId !== null;

  const isMutedRef = useRef(isMuted);
  const volumeRef = useRef(songVolume);
  const micListeningRef = useRef(isMicListening);

  useEffect(() => {
    isMutedRef.current = isMuted;
    if (audioRef.current) audioRef.current.muted = isMuted;
    if (ambientAudioRef.current) ambientAudioRef.current.muted = isMuted;
    if (sfxOutputRef.current) sfxOutputRef.current.gain.value = isMuted ? 0 : 1;
  }, [isMuted]);

  useEffect(() => {
    volumeRef.current = songVolume;
  }, [songVolume]);

  useEffect(() => {
    micListeningRef.current = isMicListening;
  }, [isMicListening]);

  // Pause ambient loop whenever a VoiceNotePlayer is playing
  useEffect(() => {
    const onVoicePlay = (event) => setActiveVoiceId(event.detail);
    const onVoiceStop = (event) => {
      setActiveVoiceId((id) => (id === event.detail ? null : id));
    };
    window.addEventListener('bu:voice-play', onVoicePlay);
    window.addEventListener('bu:voice-stop', onVoiceStop);
    return () => {
      window.removeEventListener('bu:voice-play', onVoicePlay);
      window.removeEventListener('bu:voice-stop', onVoiceStop);
    };
  }, []);

  // Initialize single audio element for the birthday song
  useEffect(() => {
    if (!songUrl) return undefined;
    const audio = new Audio(songUrl);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = songVolume;
    audioRef.current = audio;

    const onPlay = () => {
      setSongError('');
      setIsSongPlaying(true);
    };
    const onPause = () => setIsSongPlaying(false);
    const onTimeUpdate = () => setSongCurrentTime(audio.currentTime || 0);
    const onLoadedMeta = () => setSongDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onError = () => {
      setSongError('Could not load birthday song audio.');
      setIsSongPlaying(false);
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMeta);
    audio.addEventListener('error', onError);

    return () => {
      if (fadeRafRef.current) cancelAnimationFrame(fadeRafRef.current);
      audio.pause();
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMeta);
      audio.removeEventListener('error', onError);
      audio.src = '';
      audioRef.current = null;
    };
    // Only recreate when songUrl changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [songUrl]);

  // Optional custom ambient audio file
  useEffect(() => {
    if (!ambientUrl) return undefined;
    const amb = new Audio(ambientUrl);
    amb.loop = true;
    amb.preload = 'metadata';
    amb.volume = 0.26;
    ambientAudioRef.current = amb;
    return () => {
      amb.pause();
      amb.src = '';
      ambientAudioRef.current = null;
    };
  }, [ambientUrl]);

  const rampVolume = useCallback((targetVol, durationMs = 280, pauseAtEnd = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }

    const startVol = audio.volume;
    const startTime = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
      audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * t));
      if (t < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        if (pauseAtEnd) audio.pause();
      }
    };
    fadeRafRef.current = requestAnimationFrame(step);
  }, []);

  // Gentle synthesized ambient music-box loop while exploring (crossfades out during Wish Mode or Voice Notes)
  const getSfxContext = useCallback(() => {
    if (isMutedRef.current) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sfxCtxRef.current || sfxCtxRef.current.state === 'closed') {
      sfxCtxRef.current = new AudioCtx();
      sfxOutputRef.current = sfxCtxRef.current.createGain();
      sfxOutputRef.current.connect(sfxCtxRef.current.destination);
    }
    if (sfxCtxRef.current.state === 'suspended') {
      sfxCtxRef.current.resume().catch(() => {});
    }
    return sfxCtxRef.current;
  }, []);

  useEffect(() => {
    const shouldPlayAmbient = hasEntered && !isWishMode && !isMuted && !isVoicePlaying;
    const customAmb = ambientAudioRef.current;
    const mainAudio = audioRef.current;

    // If jukebox is set to 'audio', play the main birthday song gently in the cosmos too
    if (jukeboxMode === 'audio' && mainAudio && !isWishMode) {
      if (shouldPlayAmbient) {
        if (customAmb) customAmb.pause();
        mainAudio.volume = 0.55;
        mainAudio.play().catch(() => {});
      } else {
        mainAudio.pause();
      }
      return undefined;
    }

    if (mainAudio && !isWishMode && !mainAudio.paused) {
      mainAudio.pause();
    }

    if (customAmb) {
      if (shouldPlayAmbient) {
        customAmb.play().catch(() => {});
      } else {
        customAmb.pause();
      }
      return undefined;
    }

    if (!shouldPlayAmbient) return undefined;

    let stepIdx = 0;
    const playSoftNote = () => {
      const ctx = getSfxContext();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      if (jukeboxMode === 'serenade') {
        // Warm dreamy synth pad chord progression
        const chordStart = (Math.floor(stepIdx / 2) * 4) % MUSIC_BOX_NOTES.length;
        const chord = [
          MUSIC_BOX_NOTES[chordStart] * 0.5,
          MUSIC_BOX_NOTES[chordStart + 1] * 0.5,
          MUSIC_BOX_NOTES[chordStart + 2] * 0.5,
        ];
        stepIdx += 1;
        chord.forEach((f) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.014, now + 0.35);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
          osc.connect(gain);
          gain.connect(sfxOutputRef.current);
          osc.start(now);
          osc.stop(now + 2.15);
        });
        return;
      }

      const freq = MUSIC_BOX_NOTES[stepIdx % MUSIC_BOX_NOTES.length];
      stepIdx += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.022, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
      osc.connect(gain);
      gain.connect(sfxOutputRef.current);
      osc.start(now);
      osc.stop(now + 1.45);
    };

    const initialTimer = setTimeout(playSoftNote, 360);
    const intervalId = setInterval(playSoftNote, jukeboxMode === 'serenade' ? 1600 : 920);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [hasEntered, isWishMode, isMuted, isVoicePlaying, jukeboxMode, getSfxContext]);

  // Start song when entering Wish Mode; stop & reset when leaving Wish Mode
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isWishMode) {
      userPausedRef.current = false;
      audio.currentTime = 0;
      const target = isMutedRef.current || micListeningRef.current ? 0 : volumeRef.current;
      audio.volume = target;
      if (!isMutedRef.current && !micListeningRef.current) {
        audio.play().catch(() => {
          // Browser blocked autoplay if somehow triggered without gesture
        });
      }
    } else {
      rampVolume(0, 260, true);
    }
  }, [isWishMode, rampVolume]);

  // Mic-ducking: pause/fade song to 0 while microphone is actively listening
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !isWishMode || isDuetActive) return;

    if (isMicListening) {
      rampVolume(0, 200, true);
    } else if (!isMuted && !userPausedRef.current) {
      audio.volume = 0;
      audio.play().catch(() => {});
      rampVolume(songVolume, 450);
    }
  }, [isMicListening, isWishMode, isDuetActive, isMuted, songVolume, rampVolume]);

  // Sync mute & manual volume updates
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || isDuetActive) return;
    if (isMuted) {
      rampVolume(0, 140, false);
    } else if (isWishMode && !isMicListening && !userPausedRef.current) {
      if (audio.paused) {
        audio.volume = 0;
        audio.play().catch(() => {});
        rampVolume(songVolume, 220);
      } else {
        rampVolume(songVolume, 140, false);
      }
    }
  }, [isMuted, songVolume, isWishMode, isDuetActive, isMicListening, rampVolume]);

  useEffect(() => {
    if (isDuetActive) rampVolume(0, 450, true);
  }, [isDuetActive, rampVolume]);

  const togglePlaySong = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      setIsMuted(false);
      audio.volume = volumeRef.current;
      audio.play().catch(() => {
        setSongError('Tap again to allow audio playback.');
      });
    } else {
      userPausedRef.current = true;
      audio.pause();
    }
  }, []);

  const pauseSong = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    userPausedRef.current = true;
    audio.pause();
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const playNotes = useCallback(
    (freqs, stepSec = 0.08, durationSec = 0.45, peakGain = 0.07) => {
      const ctx = getSfxContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * stepSec);
        gain.gain.setValueAtTime(0.0001, now + idx * stepSec);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + idx * stepSec + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * stepSec + durationSec);
        osc.connect(gain);
        gain.connect(sfxOutputRef.current);
        osc.start(now + idx * stepSec);
        osc.stop(now + idx * stepSec + durationSec + 0.02);
      });
    },
    [getSfxContext]
  );

  const playSparkleChime = useCallback(() => {
    playNotes([523.25, 659.25, 783.99, 1046.5], 0.055, 0.36, 0.05);
  }, [playNotes]);

  const playUnboxChime = useCallback(() => {
    playNotes([440, 554.37, 659.25, 880], 0.065, 0.42, 0.055);
  }, [playNotes]);

  const playCelebrationFanfare = useCallback(() => {
    playNotes([523.25, 659.25, 783.99, 1046.5, 1318.51], 0.075, 0.6, 0.065);
  }, [playNotes]);

  useEffect(() => {
    return () => {
      if (sfxCtxRef.current && sfxCtxRef.current.state !== 'closed') {
        sfxCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return {
    hasSong: Boolean(songUrl),
    isSongPlaying,
    isMuted,
    songVolume,
    songCurrentTime,
    songDuration,
    songError,
    isDuckedForMic: isWishMode && isMicListening,
    setSongVolume,
    togglePlaySong,
    pauseSong,
    toggleMute,
    playSparkleChime,
    playUnboxChime,
    playCelebrationFanfare,
  };
}
