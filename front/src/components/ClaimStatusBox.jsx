import { CheckCircle2, Clock, MessageCircleHeart } from 'lucide-react';

export function ClaimStatusBox({ claim, isClaimed, senderName = 'Papad' }) {
  if (!claim && !isClaimed) return null;

  const isConfirmed = claim?.status === 'confirmed' && claim?.confirmation;

  if (isConfirmed) {
    const when = claim.confirmation.confirmedAt
      ? new Date(claim.confirmation.confirmedAt).toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })
      : '';

    return (
      <div className="claim-status-box is-confirmed" role="status" aria-live="polite">
        <div className="claim-status-head">
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>Confirmed by {claim.confirmation.senderName || senderName} ♥</span>
          {when && <small className="claim-status-time">{when}</small>}
        </div>
        <p className="claim-status-reply">
          <MessageCircleHeart size={14} aria-hidden="true" />
          <span>&ldquo;{claim.confirmation.message}&rdquo;</span>
        </p>
      </div>
    );
  }

  return (
    <div className="claim-status-box is-pending" role="status" aria-live="polite">
      <div className="claim-status-head">
        <Clock size={14} aria-hidden="true" />
        <span>
          Sent to {senderName} · Waiting for WhatsApp confirmation
          {claim?.shortCode ? ` (#${claim.shortCode})` : ''}
        </span>
      </div>
      {claim?.herNote && (
        <p className="claim-status-note">Your note: &ldquo;{claim.herNote}&rdquo;</p>
      )}
    </div>
  );
}
