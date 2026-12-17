import { Camera, Disc3, Heart, Sparkles, Volume2, VolumeX } from 'lucide-react';

export function CountdownBar({
  herName,
  togetherDuration,
  activeTrack,
  isMuted,
  onToggleMute,
  canSnap,
  onCycleTrack,
  onSnapSky,
}) {
  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <div className="brand-pill">
          <Sparkles size={16} aria-hidden="true" />
          <div>
            <span className="brand-eyebrow">Our Universe</span>
            <h1 className="brand-title">For {herName}</h1>
          </div>
        </div>

        {togetherDuration && (
          <div
            className="together-pill"
            title="Days since our story began"
            aria-label={`Together for ${togetherDuration.days} days, ${togetherDuration.hours} hours, ${togetherDuration.minutes} minutes`}
          >
            <Heart size={13} className="together-heart" aria-hidden="true" />
            <span>
              <strong>{togetherDuration.days}</strong>d{' '}
              <strong>{String(togetherDuration.hours).padStart(2, '0')}</strong>h{' '}
              <strong>{String(togetherDuration.minutes).padStart(2, '0')}</strong>m
            </span>
          </div>
        )}
      </div>

      <div className="top-bar-right">
        {activeTrack && (
          <button
            type="button"
            className={`jukebox-pill ${!isMuted ? 'is-spinning' : ''}`}
            onClick={onCycleTrack}
            aria-label={`Jukebox track: ${activeTrack.title}. Switch track.`}
          >
            <span className="vinyl-disc" aria-hidden="true">
              <Disc3 size={16} />
            </span>
            <span className="jukebox-meta">
              <span className="jukebox-label">Vinyl Jukebox · Tap to switch</span>
              <strong>{activeTrack.title}</strong>
            </span>
          </button>
        )}

        <button
          type="button"
          className="glass-btn glass-btn--subtle sound-toggle"
          onClick={onToggleMute}
          aria-label="Mute sound"
          aria-pressed={isMuted}
        >
          {isMuted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </button>

        {canSnap && (
          <button
            type="button"
            className="glass-btn glass-btn--subtle snap-btn"
            onClick={onSnapSky}
            aria-label="Download this sky photo and add it to your scrapbook"
          >
            <Camera size={16} aria-hidden="true" />
            <span className="snap-label">Snap Sky</span>
          </button>
        )}
      </div>
    </header>
  );
}
