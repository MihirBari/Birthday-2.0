import { useEffect, useRef, useState } from 'react';
import { CakeSlice, Check, Download, Flame, Mic, MicOff, RotateCcw, Sparkles, Wind, X } from 'lucide-react';
import { BirthdayDuet } from './BirthdayDuet';

function WishReveal({ duet, senderName, isCakeSliced, onSliceCake, onSaveKeepsake, onRelight }) {
  const [stage, setStage] = useState('sky');

  useEffect(() => {
    const noteTimer = window.setTimeout(() => setStage('note'), 1150);
    const cakeTimer = window.setTimeout(() => setStage('cake'), duet ? 5300 : 1400);
    return () => {
      window.clearTimeout(noteTimer);
      window.clearTimeout(cakeTimer);
    };
  }, [duet]);

  if (stage === 'sky') {
    return <p className="wish-reveal-message" role="status"><Sparkles size={17} aria-hidden="true" /> The candles are out. Happy birthday!</p>;
  }

  return (
    <div className="wish-hud__celebrate">
      {duet && <BirthdayDuet duet={duet} senderName={senderName} />}
      {stage === 'cake' && (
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
        </div>
      )}
    </div>
  );
}

export function WishOverlay({
  wishText,
  onWishTextChange,
  shareWish,
  onShareWishChange,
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
  duet,
  senderName,
}) {
  const panelRef = useRef(null);
  useEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [candlesLit]);

  return (
    <section className="wish-hud" aria-label="Make a birthday wish" ref={panelRef}>
      <div className="wish-hud__header">
        <div className="wish-hud__title-wrap">
          <span className="wish-badge-icon" aria-hidden="true">
            <Flame size={15} />
          </span>
          <div>
            <h2>{candlesLit ? 'Make a Birthday Wish' : 'Happy Birthday!'}</h2>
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
              placeholder="Write a wish (optional)…"
              maxLength={120}
            />
          </div>

          <fieldset className="wish-privacy">
            <legend className="visually-hidden">Who can see your wish?</legend>
            <label>
              <input type="radio" name="wish-privacy" checked={!shareWish} onChange={() => onShareWishChange(false)} />
              <span>Keep it to myself</span>
            </label>
            <label>
              <input type="radio" name="wish-privacy" checked={shareWish} onChange={() => onShareWishChange(true)} />
              <span>Share with {senderName}</span>
            </label>
          </fieldset>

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
              aria-label="Candle blowing progress"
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
              <span>{isListening ? 'Stop Mic' : 'Use Mic'}</span>
            </button>

            <button
              type="button"
              className="glass-btn glass-btn--gold hold-to-blow"
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                onManualHoldStart();
              }}
              onPointerUp={onManualHoldEnd}
              onPointerCancel={onManualHoldEnd}
              onLostPointerCapture={onManualHoldEnd}
              onBlur={onManualHoldEnd}
              onContextMenu={(event) => event.preventDefault()}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  onManualHoldStart();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') onManualHoldEnd();
              }}
            >
              <Wind size={16} aria-hidden="true" />
              <span>Hold to Blow</span>
            </button>
          </div>
        </div>
      ) : (
        <WishReveal
          duet={duet}
          senderName={senderName}
          isCakeSliced={isCakeSliced}
          onSliceCake={onSliceCake}
          onSaveKeepsake={onSaveKeepsake}
          onRelight={onRelight}
        />
      )}
    </section>
  );
}
