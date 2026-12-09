import { CakeSlice, Check, Download, Flame, Mic, MicOff, RotateCcw, Sparkles, Wind, X } from 'lucide-react';

export function WishOverlay({
  wishText,
  onWishTextChange,
  candlesLit,
  isCakeSliced,
  isListening,
  blowLevel,
  blowProgress,
  micError,
  onStartMic,
  onStopMic,
  onManualHoldStart,
  onManualHoldEnd,
  onSliceCake,
  onSaveKeepsake,
  onRelight,
  onClose,
}) {
  return (
    <section className="wish-hud" aria-label="Make a birthday wish">
      <div className="wish-hud__header">
        <div className="wish-hud__title-wrap">
          <span className="wish-badge-icon" aria-hidden="true">
            <Flame size={15} />
          </span>
          <div>
            <h2>{candlesLit ? 'Make a Birthday Wish' : 'Your Wish Is Among the Stars'}</h2>
          </div>
        </div>
        <button
          type="button"
          className="icon-close-btn"
          onClick={onClose}
          aria-label="Return to universe view"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {candlesLit ? (
        <div className="wish-hud__body">
          <div className="wish-input-wrap">
            <Sparkles size={15} className="wish-input-icon" aria-hidden="true" />
            <label htmlFor="birthday-wish-input" className="visually-hidden">
              Type your birthday wish
            </label>
            <input
              id="birthday-wish-input"
              type="text"
              className="wish-input"
              value={wishText}
              onChange={(e) => onWishTextChange(e.target.value)}
              placeholder="Type your secret wish for this year..."
              maxLength={120}
            />
          </div>

          <div className="blow-meter-block">
            <div className="blow-meter-labels">
              <span className={isListening ? 'is-listening-text' : ''}>
                {isListening
                  ? 'Listening — blow gently toward your mic...'
                  : 'Blow into your mic or hold the button to blow candles'}
              </span>
              <strong className="blow-meter-pct">{blowProgress}%</strong>
            </div>

            <div
              className={`blow-progress-track ${blowLevel > 15 ? 'is-active' : ''}`}
              role="progressbar"
              aria-valuenow={blowProgress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="blow-progress-fill"
                style={{ width: `${blowProgress}%` }}
              />
            </div>

            {isListening && (
              <div className="mic-wave-row" aria-hidden="true">
                <Wind size={13} />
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
              className={`glass-btn ${isListening ? 'glass-btn--subtle' : 'glass-btn--primary'}`}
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
          <div className="wish-celebrate-actions">
            <button
              type="button"
              className={`glass-btn ${isCakeSliced ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
              onClick={onSliceCake}
              aria-pressed={isCakeSliced}
            >
              {isCakeSliced ? <Check size={15} aria-hidden="true" /> : <CakeSlice size={15} aria-hidden="true" />}
              <span>{isCakeSliced ? 'Slice Served ♥' : 'Cut a Slice'}</span>
            </button>
            <button type="button" className="glass-btn glass-btn--subtle" onClick={onSaveKeepsake}>
              <Download size={15} aria-hidden="true" />
              <span>Save Keepsake</span>
            </button>
            <button type="button" className="glass-btn glass-btn--subtle" onClick={onRelight}>
              <RotateCcw size={15} aria-hidden="true" />
              <span>Relight</span>
            </button>
            <button type="button" className="glass-btn glass-btn--primary" onClick={onClose}>
              <span>Universe</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
