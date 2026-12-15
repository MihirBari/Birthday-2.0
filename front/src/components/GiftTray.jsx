import { Check, Gift, Sparkles, Ticket, X } from 'lucide-react';

/**
 * Frosted glass tray above the home dock showing Reasons and Coupons in a thumb-friendly grid.
 */
export function GiftTray({
  capsules = [],
  isOpen = false,
  redeemedCoupons = [],
  onSelectCapsule,
  onClose,
}) {
  if (!isOpen || capsules.length === 0) return null;

  return (
    <section
      id="universe-gift-tray"
      className="gift-tray"
      aria-label="Birthday gifts and coupons"
    >
      <div className="gift-tray__header">
        <div className="gift-tray__title">
          <Sparkles size={15} className="gift-tray__sparkle" aria-hidden="true" />
          <span>Your Birthday Box ({capsules.length})</span>
        </div>
        <button
          type="button"
          className="icon-close-btn gift-tray__close"
          onClick={onClose}
          aria-label="Close gift tray"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <div className="gift-tray__grid">
        {capsules.map((cap) => {
          const isCoupon = cap.kind === 'coupon';
          const isRedeemed = isCoupon && redeemedCoupons.includes(cap.id);

          return (
            <button
              key={cap.id}
              type="button"
              className={`gift-tray__card ${isRedeemed ? 'is-redeemed' : ''}`}
              style={{ '--gift-accent': cap.color || '#f472b6' }}
              onClick={() => onSelectCapsule?.(cap)}
            >
              <span className="gift-tray__meta">
                {isCoupon ? (
                  <Ticket size={13} aria-hidden="true" />
                ) : (
                  <Gift size={13} aria-hidden="true" />
                )}
                <span className="gift-tray__label">{cap.label}</span>
                {isRedeemed && (
                  <span className="gift-tray__claimed">
                    <Check size={11} aria-hidden="true" />
                    Claimed
                  </span>
                )}
              </span>
              <strong className="gift-tray__name">{cap.title}</strong>
            </button>
          );
        })}
      </div>
    </section>
  );
}
