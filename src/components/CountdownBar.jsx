import { Eye, Lock, Sparkles } from 'lucide-react';

export function CountdownBar({
  herName,
  countdown,
  previewUnlocked,
  onTogglePreview,
}) {
  return (
    <header className="top-bar">
      <div className="brand-pill">
        <Sparkles size={16} aria-hidden="true" />
        <div>
          <span className="brand-eyebrow">Our Universe</span>
          <h1 className="brand-title">For {herName}</h1>
        </div>
      </div>

      <div className="countdown-cluster">
        {!countdown.isBirthdayReached ? (
          <div className="countdown-pill" aria-live="off" aria-label="Birthday countdown">
            <span className="countdown-label">Until Midnight</span>
            <div className="countdown-digits">
              <span><strong>{String(countdown.days).padStart(2, '0')}</strong>d</span>
              <span><strong>{String(countdown.hours).padStart(2, '0')}</strong>h</span>
              <span><strong>{String(countdown.minutes).padStart(2, '0')}</strong>m</span>
              <span><strong>{String(countdown.seconds).padStart(2, '0')}</strong>s</span>
            </div>
          </div>
        ) : (
          <div className="countdown-pill is-birthday">
            <span className="countdown-label">Happy Birthday, {herName}!</span>
          </div>
        )}

        {!countdown.isBirthdayReached && (
          <button
            type="button"
            className="glass-btn glass-btn--subtle"
            onClick={onTogglePreview}
            aria-pressed={previewUnlocked}
          >
            {previewUnlocked ? (
              <>
                <Lock size={15} aria-hidden="true" />
                <span>Lock Teaser</span>
              </>
            ) : (
              <>
                <Eye size={15} aria-hidden="true" />
                <span>Preview Full Site</span>
              </>
            )}
          </button>
        )}
      </div>
    </header>
  );
}
