import { useContext, useEffect, useId, useRef, useState } from 'react';
import { Mic, Pause, Play, Volume2 } from 'lucide-react';
import { AudioMutedContext } from '../utils/audioMutedContext';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function VoiceNotePlayerInner({ src, label = 'Voice Note', onPlayStart, variant = 'dark', autoPlayDelay }) {
  const playerId = useId();
  const sliderId = useId();
  const audioRef = useRef(null);
  const sliderRef = useRef(null);
  const autoPlayTimerRef = useRef(null);
  const isMuted = useContext(AudioMutedContext);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  // Sync slider CSS custom properties for cross-browser filled track styling
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;
    el.style.setProperty('--attr-min', '0');
    el.style.setProperty('--attr-max', String(duration > 0 ? duration : 100));
    el.style.setProperty('--control-value', String(duration > 0 ? currentTime : 0));
  }, [currentTime, duration]);

  // Pause this player if another voice note starts playing
  useEffect(() => {
    const handleOtherPlay = (e) => {
      if (e.detail !== playerId && audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    };
    window.addEventListener('bu:voice-play', handleOtherPlay);
    return () => window.removeEventListener('bu:voice-play', handleOtherPlay);
  }, [playerId]);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
      window.dispatchEvent(new CustomEvent('bu:voice-stop', { detail: playerId }));
    };
  }, [playerId]);

  useEffect(() => {
    if (autoPlayDelay == null) return undefined;
    autoPlayTimerRef.current = window.setTimeout(() => {
      const audio = audioRef.current;
      if (audio && !audio.muted) audio.play().catch(() => {});
    }, autoPlayDelay);
    return () => window.clearTimeout(autoPlayTimerRef.current);
  }, [autoPlayDelay]);

  const togglePlayback = () => {
    window.clearTimeout(autoPlayTimerRef.current);
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setErrorMsg('');
      audio.play().catch(() => {
        setErrorMsg('Unable to play this voice note.');
      });
    } else {
      audio.pause();
    }
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current && Number.isFinite(nextTime)) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const maxVal = duration > 0 ? duration : 100;
  const sliderVal = duration > 0 ? currentTime : 0;

  return (
    <div
      className={`voice-note-card ${variant === 'paper' ? 'voice-note-card--paper' : ''}`}
      role="region"
      aria-label={label}
    >
      <audio
        ref={audioRef}
        src={src}
        muted={isMuted}
        preload="metadata"
        onPlay={() => {
          setErrorMsg('');
          setIsPlaying(true);
          window.dispatchEvent(new CustomEvent('bu:voice-play', { detail: playerId }));
          onPlayStart?.();
        }}
        onPause={() => {
          setIsPlaying(false);
          window.dispatchEvent(new CustomEvent('bu:voice-stop', { detail: playerId }));
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
          window.dispatchEvent(new CustomEvent('bu:voice-stop', { detail: playerId }));
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onError={() => {
          setIsPlaying(false);
          setErrorMsg('Voice note audio file could not be loaded.');
          window.dispatchEvent(new CustomEvent('bu:voice-stop', { detail: playerId }));
        }}
      />

      <div className="voice-note-top">
        <span className="voice-note-badge">
          <Mic size={13} aria-hidden="true" />
          <span>{label}</span>
        </span>
        <span className="voice-note-time" aria-live="off">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>

      <div className="voice-note-controls">
        <button
          type="button"
          className={`voice-play-btn ${isPlaying ? 'is-playing' : ''}`}
          onClick={togglePlayback}
          disabled={isMuted && !isPlaying}
          aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
        >
          {isPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>

        <div className="voice-scrubber-wrap">
          <label htmlFor={sliderId} className="visually-hidden">
            Seek {label}
          </label>
          <input
            ref={sliderRef}
            id={sliderId}
            type="range"
            className="romantic-range"
            min={0}
            max={maxVal}
            step={0.1}
            value={sliderVal}
            disabled={duration <= 0}
            onChange={handleSeek}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          />
        </div>

        <div className={`voice-bars ${isPlaying ? 'is-active' : ''}`} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>

      {errorMsg && (
        <p className="voice-note-error">
          <Volume2 size={13} aria-hidden="true" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Accessible voice-note player with native range scrubber, live time readout,
 * and automatic coordination so only one voice note / song plays at a time.
 */
export function VoiceNotePlayer({ src, label = 'Voice Note', onPlayStart, variant = 'dark', autoPlayDelay }) {
  if (!src) return null;
  return (
    <VoiceNotePlayerInner
      key={src}
      src={src}
      label={label}
      onPlayStart={onPlayStart}
      variant={variant}
      autoPlayDelay={autoPlayDelay}
    />
  );
}
