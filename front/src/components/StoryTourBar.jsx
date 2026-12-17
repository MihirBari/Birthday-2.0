import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, X } from 'lucide-react';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { ScrapbookSaveButton } from './Scrapbook';

/**
 * Floating glass card shown during Guided Story Tour mode as the 3D camera
 * glides from one orbiting Polaroid memory to the next.
 */
export function StoryTourBar({
  memory,
  index,
  total,
  isAutoPlaying,
  onToggleAutoPlay,
  onPrev,
  onNext,
  onClose,
  onVoiceNotePlay,
  isSavedToScrapbook,
  onToggleScrapbookMemory,
}) {
  if (!memory) return null;

  return (
    <section className="story-tour-card" aria-label="Memory story tour">
      <div className="story-tour-header">
        <span className="story-tour-badge">
          <Sparkles size={13} aria-hidden="true" />
          <span>
            {memory.date} · {index + 1} / {total}
          </span>
        </span>
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="Exit story tour"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="story-tour-body">
        <div
          className="story-tour-thumb"
          style={{ '--card-accent': memory.accent || '#f472b6' }}
          aria-hidden={!memory.imageUrl}
        >
          {memory.imageUrl ? (
            <img src={memory.imageUrl} alt={memory.title} />
          ) : (
            <span>{memory.emoji}</span>
          )}
        </div>

        <div className="story-tour-copy">
          <h2>{memory.title}</h2>
          <p>{memory.caption}</p>
        </div>
      </div>

      <ScrapbookSaveButton memory={memory} saved={isSavedToScrapbook} onToggle={onToggleScrapbookMemory} />

      {memory.voiceNoteUrl && (
        <VoiceNotePlayer
          src={memory.voiceNoteUrl}
          label={memory.voiceNoteLabel || 'Memory Voice Note'}
          onPlayStart={onVoiceNotePlay}
        />
      )}

      <div className="story-tour-controls">
        <button type="button" className="glass-btn glass-btn--subtle" onClick={onPrev} aria-label="Previous memory">
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          className={`glass-btn ${isAutoPlaying ? 'glass-btn--gold' : 'glass-btn--primary'}`}
          onClick={onToggleAutoPlay}
        >
          {isAutoPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{isAutoPlaying ? 'Pause Tour' : 'Auto-Play'}</span>
        </button>

        <button type="button" className="glass-btn glass-btn--subtle" onClick={onNext} aria-label="Next memory">
          <span>Next</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
