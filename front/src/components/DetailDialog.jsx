import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Dices, Gift, Sparkles, Stars, Ticket, X } from 'lucide-react';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { ClaimStatusBox } from './ClaimStatusBox';
import { ScrapbookSaveButton } from './Scrapbook';

export function DetailDialog({
  selection,
  onClose,
  redeemedCoupons,
  claimedDates = [],
  claims = [],
  senderShortName = 'Papad',
  onRedeemCoupon,
  onClaimDateIdea,
  onDrawAnotherDate,
  onVoiceNotePlay,
  memoryIndex = -1,
  memoryCount = 0,
  onPrevMemory,
  onNextMemory,
  scrapbookMemoryIds,
  onToggleScrapbookMemory,
}) {
  const dialogRef = useRef(null);
  const selectionKey = selection ? `${selection.type}:${selection.item?.id || ''}` : '';
  const [noteDraft, setNoteDraft] = useState({ key: '', value: '' });
  const claimNote = noteDraft.key === selectionKey ? noteDraft.value : '';
  const setClaimNote = (value) => setNoteDraft({ key: selectionKey, value });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selection && !dialog.open) {
      dialog.showModal();
    } else if (!selection && dialog.open) {
      dialog.close();
    }
  }, [selection]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const isMemory = selection?.type === 'memory';
  const isZodiac = selection?.type === 'zodiac';
  const isDateJar = selection?.type === 'datejar';
  const item = selection?.item;
  const isCoupon = !isMemory && !isZodiac && !isDateJar && item?.kind === 'coupon';
  const isRedeemed = Boolean(item && redeemedCoupons.includes(item.id));
  const isDateClaimed = Boolean(item && isDateJar && claimedDates.includes(item.id));
  const activeClaim = item
    ? claims.find(
        (c) => c.itemId === item.id && c.type === (isDateJar ? 'date' : isCoupon ? 'coupon' : '')
      )
    : null;

  // Keyboard arrow navigation between memory Polaroids
  useEffect(() => {
    if (!isMemory || memoryCount <= 1) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') onPrevMemory?.();
      else if (e.key === 'ArrowRight') onNextMemory?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMemory, memoryCount, onPrevMemory, onNextMemory]);

  return (
    <dialog
      ref={dialogRef}
      className="romantic-dialog"
      closedby="any"
      aria-labelledby="detail-dialog-heading"
      onClose={onClose}
    >
      {item && (
        <div className="dialog-shell">
          <div className="dialog-header">
            <div className="dialog-title-row">
              {isMemory ? (
                <Sparkles size={18} className="dialog-accent-icon" aria-hidden="true" />
              ) : isZodiac ? (
                <Stars size={18} className="dialog-accent-icon" aria-hidden="true" />
              ) : isDateJar ? (
                <Dices size={18} className="dialog-accent-icon" aria-hidden="true" />
              ) : isCoupon ? (
                <Ticket size={18} className="dialog-accent-icon" aria-hidden="true" />
              ) : (
                <Gift size={18} className="dialog-accent-icon" aria-hidden="true" />
              )}
              <span className="detail-tag">
                {isMemory
                  ? item.date
                  : isZodiac
                    ? `${item.symbol} ${item.sign} · ${item.dates}`
                    : isDateJar
                      ? `Date Night Jar · ${item.vibe}`
                      : item.label}
              </span>
            </div>

            <button
              type="button"
              className="icon-close-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close card"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {isMemory ? (
            <div className="memory-card-view">
              <div
                className="memory-polaroid-art"
                style={{ '--card-accent': item.accent || '#f472b6' }}
                aria-hidden={!item.imageUrl}
              >
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} className="memory-polaroid-img" />
                ) : (
                  <span>{item.emoji}</span>
                )}
              </div>
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-copy">{item.caption}</p>
              <ScrapbookSaveButton memory={item} saved={scrapbookMemoryIds.includes(item.id)} onToggle={onToggleScrapbookMemory} />
              {item.voiceNoteUrl && (
                <VoiceNotePlayer
                  src={item.voiceNoteUrl}
                  label={item.voiceNoteLabel || 'Memory Voice Note'}
                  onPlayStart={onVoiceNotePlay}
                />
              )}

              {memoryCount > 1 && (
                <div className="memory-nav-row">
                  <button
                    type="button"
                    className="glass-btn glass-btn--subtle memory-nav-btn"
                    onClick={onPrevMemory}
                    aria-label="Previous memory"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <span className="memory-nav-counter">
                    {memoryIndex + 1} / {memoryCount}
                  </span>
                  <button
                    type="button"
                    className="glass-btn glass-btn--subtle memory-nav-btn"
                    onClick={onNextMemory}
                    aria-label="Next memory"
                  >
                    <span>Next</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          ) : isZodiac ? (
            <div className="capsule-card-view">
              <div className="zodiac-crest" aria-hidden="true">
                {item.symbol}
              </div>
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-tag zodiac-element-line">{item.element}</p>
              <p className="detail-copy">{item.message}</p>
            </div>
          ) : isDateJar ? (
            <div className="capsule-card-view">
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-copy">{item.note}</p>
              {!isDateClaimed && (
                <input
                  type="text"
                  className="wish-input claim-note-input"
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  placeholder="Preferred day or note for me (optional)..."
                  maxLength={140}
                />
              )}
              <div className="coupon-footer date-jar-actions">
                <button
                  type="button"
                  className={`glass-btn ${isDateClaimed ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
                  onClick={() => {
                    onClaimDateIdea?.(item, claimNote);
                    setClaimNote('');
                  }}
                  aria-pressed={isDateClaimed}
                >
                  <Check size={16} aria-hidden="true" />
                  <span>{isDateClaimed ? 'Date Claimed ♥' : 'Claim This Date'}</span>
                </button>
                <button
                  type="button"
                  className="glass-btn glass-btn--primary"
                  onClick={onDrawAnotherDate}
                >
                  <Dices size={16} aria-hidden="true" />
                  <span>Draw Another Star Note</span>
                </button>
              </div>
              <ClaimStatusBox
                claim={activeClaim}
                isClaimed={isDateClaimed}
                senderName={senderShortName}
              />
            </div>
          ) : (
            <div className="capsule-card-view">
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-copy">{item.message}</p>

              {isCoupon && (
                <div className="coupon-footer">
                  {!isRedeemed && (
                    <input
                      type="text"
                      className="wish-input claim-note-input"
                      value={claimNote}
                      onChange={(e) => setClaimNote(e.target.value)}
                      placeholder="Add a preferred day or note (optional)..."
                      maxLength={140}
                    />
                  )}
                  <button
                    type="button"
                    className={`glass-btn ${isRedeemed ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
                    onClick={() => {
                      onRedeemCoupon(item.id, claimNote);
                      setClaimNote('');
                    }}
                    aria-pressed={isRedeemed}
                  >
                    <Check size={16} aria-hidden="true" />
                    <span>{isRedeemed ? 'Coupon Claimed ♥' : 'Claim Birthday Coupon'}</span>
                  </button>
                  <ClaimStatusBox
                    claim={activeClaim}
                    isClaimed={isRedeemed}
                    senderName={senderShortName}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
