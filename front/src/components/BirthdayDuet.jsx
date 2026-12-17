import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AudioLines, Pause, Play } from 'lucide-react';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { AudioMutedContext } from '../utils/audioMutedContext';

const PLAY_DELAY = 550;

function SpokenMessage({ message, lang }) {
  const utteranceRef = useRef(null);
  const timerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);
  const speech = window.speechSynthesis;

  const stop = useCallback(() => {
    window.clearTimeout(timerRef.current);
    const utterance = utteranceRef.current;
    if (!utterance) return;
    utteranceRef.current = null;
    utterance.onend = null;
    utterance.onerror = null;
    speech.cancel();
  }, [speech]);

  const play = useCallback((manual = false) => {
    if (!speech) return;
    stop();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = lang;
    utterance.rate = 0.9;
    utteranceRef.current = utterance;
    setHasError(false);
    const finish = () => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setIsPlaying(false);
    };
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = finish;
    utterance.onerror = () => {
      finish();
      if (manual) setHasError(true);
    };
    speech.speak(utterance);
  }, [lang, message, speech, stop]);

  useEffect(() => {
    timerRef.current = window.setTimeout(() => play(), PLAY_DELAY);
    return stop;
  }, [play, stop]);

  if (!speech) return null;
  return (
    <div>
      <button
        type="button"
        className="glass-btn glass-btn--subtle"
        onClick={() => {
          if (isPlaying) {
            stop();
            setIsPlaying(false);
          } else {
            play(true);
          }
        }}
      >
        {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
        <span>{isPlaying ? 'Stop reading' : 'Play birthday message'}</span>
      </button>
      {hasError && <p className="wish-note" role="status">This browser couldn’t read the note aloud.</p>}
    </div>
  );
}

export function BirthdayDuet({ duet, senderName }) {
  const isMuted = useContext(AudioMutedContext);
  return (
    <section className="birthday-duet" aria-label="Birthday duet">
      <h3><AudioLines size={17} aria-hidden="true" /> A birthday duet</h3>
      {isMuted ? (
        <p>Sound is muted. Use the sound button to listen.</p>
      ) : duet.voiceNoteUrl ? (
        <VoiceNotePlayer
          src={duet.voiceNoteUrl}
          label={`A voice note from ${senderName}`}
          autoPlayDelay={PLAY_DELAY}
        />
      ) : (
        <SpokenMessage message={duet.message} lang={duet.language || 'en-IN'} />
      )}
      <details className="birthday-duet__transcript">
        <summary>Read birthday message</summary>
        <p>{duet.message}</p>
      </details>
    </section>
  );
}
