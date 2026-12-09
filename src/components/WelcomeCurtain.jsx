import { Sparkles } from 'lucide-react';

/**
 * One-tap starry welcome curtain that preloads the 3D scene/avatar behind it
 * and unlocks Web Audio cleanly on first tap.
 */
export function WelcomeCurtain({ herName, subtitle, modelProgress = 100, onEnter }) {
  const isReady = modelProgress >= 100;

  return (
    <div className="welcome-curtain" role="dialog" aria-modal="true" aria-labelledby="welcome-heading">
      <div className="welcome-card">
        <span className="welcome-crest" aria-hidden="true">
          <Sparkles size={22} />
        </span>
        <p className="welcome-eyebrow">Our Universe</p>
        <h1 id="welcome-heading" className="welcome-title">
          Happy Birthday, {herName}
        </h1>
        <p className="welcome-subtitle">
          {subtitle || 'A tiny cosmos built just for your birthday'}
        </p>

        {!isReady && (
          <div className="welcome-progress-wrap" aria-live="polite">
            <div className="welcome-progress-track">
              <div className="welcome-progress-fill" style={{ width: `${modelProgress}%` }} />
            </div>
            <span className="welcome-progress-label">Preparing your 3D world… {modelProgress}%</span>
          </div>
        )}

        <button type="button" className="glass-btn glass-btn--primary welcome-enter-btn" onClick={onEnter}>
          <Sparkles size={17} aria-hidden="true" />
          <span>Enter Our Universe</span>
        </button>
      </div>
    </div>
  );
}
