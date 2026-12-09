import { Flame, Mic, MicOff, RotateCcw, Sparkles, Wind, X } from 'lucide-react';

export function WishOverlay({
  wishText,
  onWishTextChange,
  candlesLit,
  isListening,
  blowLevel,
  blowProgress,
  micError,
  onStartMic,
  onStopMic,
  onManualHoldStart,
  onManualHoldEnd,
  onRelight,
  onClose,
}) {
  return (
    <section className="wish-hud" aria-label="Make a birthday wish">
      <div className="wish-hud__header">
        <div className="wish-hud__title-wrap">
          <Flame size={18} className="wish-icon" aria-hidden="true" />
          <h2>{candlesLit ? 'Make a Birthday Wish' : 'Your Wish Is Rising Into the Stars'}</h2>
        </div>
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="Return to universe view"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {candlesLit ? (
        <div className="wish-hud__body">
          <div className="wish-input-row">
            <label htmlFor="birthday-wish-input" className="visually-hidden">
              Type your birthday wish
            </label>
            <input
              id="birthday-wish-input"
              type="text"
              className="wish-input"
              value={wishText}
              onChange={(e) => onWishTextChange(e.target.value)}
              placeholder="Whisper or type your secret wish for this year..."
              maxLength={120}
            />
          </div>

          <div className="blow-meter-block">
            <div className="blow-meter-labels">
              <span>
                {isListening
                  ? 'Blow gently toward your microphone...'
                  : 'Enable mic to blow out the candles—or hold the button!'}
              </span>
              <span>{blowProgress}%</span>
            </div>
            <div className="blow-progress-track" role="progressbar" aria-valuenow={blowProgress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className="blow-progress-fill"
                style={{ width: `${blowProgress}%` }}
              />
            </div>
            {isListening && (
              <div className="mic-wave-row" aria-hidden="true">
                <Wind size={14} />
                <div className="mic-wave-bar">
                  <div className="mic-wave-fill" style={{ width: `${blowLevel}%` }} />
                </div>
              </div>
            )}
            {micError && <p className="wish-note">{micError}</p>}
          </div>

          <div className="wish-actions">
            <button
              type="button"
              className="glass-btn glass-btn--primary"
              onClick={isListening ? onStopMic : onStartMic}
            >
              {isListening ? <MicOff size={16} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
              <span>{isListening ? 'Stop Mic' : 'Enable Mic & Blow'}</span>
            </button>

            <button
              type="button"
              className="glass-btn glass-btn--gold"
              onPointerDown={onManualHoldStart}
              onPointerUp={onManualHoldEnd}
              onPointerLeave={onManualHoldEnd}
              onPointerCancel={onManualHoldEnd}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') onManualHoldStart();
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') onManualHoldEnd();
              }}
            >
              <Wind size={16} aria-hidden="true" />
              <span>Hold to Blow Candles</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="wish-hud__celebrate">
          <p className="celebrate-wish-quote">
            <Sparkles size={16} aria-hidden="true" />
            <span>
              {wishText.trim()
                ? `"${wishText.trim()}" — floating safely among the stars.`
                : 'Your silent wish is floating among the sky lanterns tonight.'}
            </span>
          </p>
          <div className="wish-actions">
            <button type="button" className="glass-btn glass-btn--subtle" onClick={onRelight}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Relight Candles</span>
            </button>
            <button type="button" className="glass-btn glass-btn--primary" onClick={onClose}>
              <span>Back to Universe</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
