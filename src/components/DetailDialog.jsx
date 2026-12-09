import { useEffect, useRef } from 'react';
import { Check, Gift, Sparkles, Ticket, X } from 'lucide-react';

export function DetailDialog({
  selection,
  onClose,
  redeemedCoupons,
  onRedeemCoupon,
}) {
  const dialogRef = useRef(null);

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
  const item = selection?.item;
  const isCoupon = !isMemory && item?.kind === 'coupon';
  const isRedeemed = item && redeemedCoupons.includes(item.id);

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
              ) : isCoupon ? (
                <Ticket size={18} className="dialog-accent-icon" aria-hidden="true" />
              ) : (
                <Gift size={18} className="dialog-accent-icon" aria-hidden="true" />
              )}
              <span className="detail-tag">
                {isMemory ? item.date : item.label}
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
                aria-hidden="true"
              >
                <span>{item.emoji}</span>
              </div>
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-copy">{item.caption}</p>
            </div>
          ) : (
            <div className="capsule-card-view">
              <h1 id="detail-dialog-heading" className="dialog-title">
                {item.title}
              </h1>
              <p className="detail-copy">{item.message}</p>

              {isCoupon && (
                <div className="coupon-footer">
                  <button
                    type="button"
                    className={`glass-btn ${isRedeemed ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
                    onClick={() => onRedeemCoupon(item.id)}
                    aria-pressed={isRedeemed}
                  >
                    <Check size={16} aria-hidden="true" />
                    <span>{isRedeemed ? 'Coupon Claimed ♥' : 'Claim Birthday Coupon'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
