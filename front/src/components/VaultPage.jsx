import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Dices,
  Heart,
  HelpCircle,
  KeyRound,
  LockOpen,
  MailOpen,
  MessageSquarePlus,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { VoiceNotePlayer } from './VoiceNotePlayer';
import { ClaimStatusBox } from './ClaimStatusBox';
import { FutureLetter } from './FutureLetter';

/**
 * Dedicated `/vault` route hosting:
 * 1) "Open When..." wax-sealed envelopes & letters
 * 2) 3-Question "Only You Know" Secret Vault
 * 3) Date Night Jar & Claimed Coupons shelf
 */
export function VaultPage({
  letters,
  openedIds,
  onMarkOpened,
  senderName,
  senderShortName = 'Papad',
  secretVault,
  isVaultUnlocked,
  onUnlockVault,
  dateIdeas,
  drawnDateIdea,
  claimedDates = [],
  onDrawDateIdea,
  onClaimDateIdea,
  onAddClaimComment,
  capsules,
  redeemedCoupons,
  onRedeemCoupon,
  claims = [],
  onVoiceNotePlay,
  futureLetter,
  herName,
}) {
  const [tab, setTab] = useState('letters'); // 'letters' | 'quiz' | 'jar'
  const [activeLetter, setActiveLetter] = useState(null);
  const [dateNote, setDateNote] = useState('');
  const [commentDrafts, setCommentDrafts] = useState({});
  const [submittingCommentId, setSubmittingCommentId] = useState(null);
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries((secretVault?.questions || []).map((q) => [q.id, '']))
  );
  const [quizError, setQuizError] = useState('');
  const [showHints, setShowHints] = useState(false);

  const handleOpenLetter = (letter) => {
    setActiveLetter(letter);
    onMarkOpened(letter.id);
  };

  const handleUnlockSubmit = (e) => {
    e.preventDefault();
    const qs = secretVault?.questions || [];
    const allMatch = qs.every((q) => {
      const val = (answers[q.id] || '').trim().toLowerCase();
      return val.length > 0 && q.accepted.some((acc) => val.includes(acc.toLowerCase()));
    });

    if (allMatch) {
      setQuizError('');
      onUnlockVault();
    } else {
      setQuizError('Not quite! Check a hint if you need a tiny nudge.');
    }
  };

  const coupons = capsules.filter((c) => c.kind === 'coupon');
  const claimedDateClaims = claims.filter((c) => c.type === 'date');
  const findClaim = (type, itemId) =>
    claims.find((c) => c.type === type && c.itemId === itemId);

  const handleCommentSubmit = async (e, claimId) => {
    e.preventDefault();
    const draft = (commentDrafts[claimId] || '').trim();
    if (!draft || submittingCommentId === claimId) return;
    setSubmittingCommentId(claimId);
    const saved = await onAddClaimComment?.(claimId, draft);
    setSubmittingCommentId(null);
    if (saved) {
      setCommentDrafts((prev) => ({ ...prev, [claimId]: '' }));
    }
  };
  const vaultClaim = findClaim('vault', secretVault?.unlockedCouponCode);
  const drawnDateClaim = drawnDateIdea ? findClaim('date', drawnDateIdea.id) : null;
  const isDrawnDateClaimed = Boolean(drawnDateIdea && claimedDates.includes(drawnDateIdea.id));

  return (
    <section className="route-panel route-panel--wide" aria-label="Secret Vault and Letters">
      <div className="route-panel__header">
        <div>
          <span className="route-eyebrow">Private Keepsakes</span>
          <h2 className="route-title">Secret Vault &amp; Letters</h2>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Vault sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'letters'}
            className={`segmented-tab ${tab === 'letters' ? 'is-active' : ''}`}
            onClick={() => setTab('letters')}
          >
            <MailOpen size={15} aria-hidden="true" />
            <span>Open When ({openedIds.length}/{letters.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quiz'}
            className={`segmented-tab ${tab === 'quiz' ? 'is-active' : ''}`}
            onClick={() => setTab('quiz')}
          >
            <KeyRound size={15} aria-hidden="true" />
            <span>{isVaultUnlocked ? 'VIP Unlocked' : 'Secret Quiz'}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'jar'}
            className={`segmented-tab ${tab === 'jar' ? 'is-active' : ''}`}
            onClick={() => setTab('jar')}
          >
            <Ticket size={15} aria-hidden="true" />
            <span>Date Jar &amp; Passes</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'future-letter'}
            className={`segmented-tab ${tab === 'future-letter' ? 'is-active' : ''}`}
            onClick={() => setTab('future-letter')}
          >
            <Heart size={15} aria-hidden="true" />
            <span>Our Letter</span>
          </button>
        </div>
      </div>

      {tab === 'future-letter' && <FutureLetter {...futureLetter} senderName={senderShortName} herName={herName} />}

      {tab === 'letters' && (
        activeLetter ? (
          <div className="vault-letter-wrap">
            <button
              type="button"
              className="glass-btn glass-btn--subtle vault-back-btn"
              onClick={() => setActiveLetter(null)}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>All Envelopes</span>
            </button>
            <article className="letter-sheet">
              <p className="letter-eyebrow">{activeLetter.prompt}</p>
              <h3 className="letter-heading">{activeLetter.title}</h3>
              <p className="letter-body">{activeLetter.body}</p>
              {activeLetter.voiceNoteUrl && (
                <VoiceNotePlayer
                  src={activeLetter.voiceNoteUrl}
                  label={activeLetter.voiceNoteLabel || 'Personal Voice Note'}
                  variant="paper"
                  onPlayStart={onVoiceNotePlay}
                />
              )}
              <footer className="letter-footer">
                <Heart size={15} aria-hidden="true" />
                <span>
                  {activeLetter.signOff}, {senderName}
                </span>
              </footer>
            </article>
          </div>
        ) : (
          <ul className="envelope-grid">
            {letters.map((letter) => {
              const isOpened = openedIds.includes(letter.id);
              return (
                <li key={letter.id}>
                  <button
                    type="button"
                    className={`envelope-card ${isOpened ? 'is-opened' : ''}`}
                    onClick={() => handleOpenLetter(letter)}
                  >
                    <span
                      className="wax-seal"
                      style={{ '--wax-color': letter.waxColor }}
                      aria-hidden="true"
                    >
                      {letter.sealText}
                    </span>
                    <span className="envelope-prompt">{letter.prompt}</span>
                    <span className="envelope-status">
                      {isOpened ? 'Seal broken · Read again' : 'Tap to unseal'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )
      )}

      {tab === 'quiz' && (
        isVaultUnlocked ? (
          <article className="vip-unlocked-card">
            <div className="vip-badge">
              <LockOpen size={20} aria-hidden="true" />
              <span>Vault Pass · {secretVault.unlockedCouponCode}</span>
            </div>
            <h3>{secretVault.unlockedTitle}</h3>
            <p>{secretVault.unlockedMessage}</p>
            <ClaimStatusBox
              claim={vaultClaim}
              isClaimed={isVaultUnlocked}
              senderName={senderShortName}
            />
          </article>
        ) : (
          <form className="vault-quiz-form" onSubmit={handleUnlockSubmit}>
            <p className="dialog-intro">{secretVault.subtitle}</p>
            <div className="vault-questions-grid">
              {secretVault.questions.map((q, idx) => (
                <div key={q.id} className="vault-q-item">
                  <label htmlFor={`vault-${q.id}`}>
                    <span className="detail-tag">Question {idx + 1}</span>
                    <strong>{q.prompt}</strong>
                  </label>
                  <input
                    id={`vault-${q.id}`}
                    type="text"
                    className="wish-input"
                    value={answers[q.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Type your answer..."
                  />
                  {showHints && <p className="vault-hint">Hint: {q.hint}</p>}
                </div>
              ))}
            </div>

            {quizError && <p className="wish-note">{quizError}</p>}

            <div className="vault-quiz-actions">
              <button
                type="button"
                className="glass-btn glass-btn--subtle"
                onClick={() => setShowHints((v) => !v)}
              >
                <HelpCircle size={15} aria-hidden="true" />
                <span>{showHints ? 'Hide Hints' : 'Need a Hint?'}</span>
              </button>
              <button type="submit" className="glass-btn glass-btn--gold">
                <Sparkles size={15} aria-hidden="true" />
                <span>Unlock Secret Surprise</span>
              </button>
            </div>
          </form>
        )
      )}

      {tab === 'jar' && (
        <div className="jar-coupons-layout">
          <div className="date-jar-panel">
            <div className="date-jar-header">
              <div>
                <span className="detail-tag">Date Night Jar</span>
                <h3>Pull a Star Note</h3>
              </div>
              <button
                type="button"
                className="glass-btn glass-btn--primary"
                onClick={() => {
                  setDateNote('');
                  onDrawDateIdea();
                }}
              >
                <Dices size={16} aria-hidden="true" />
                <span>Draw Idea</span>
              </button>
            </div>

            {drawnDateIdea ? (
              <div className="drawn-date-card">
                <span className="detail-tag">{drawnDateIdea.vibe}</span>
                <h4>{drawnDateIdea.title}</h4>
                <p>{drawnDateIdea.note}</p>
                {!isDrawnDateClaimed && (
                  <input
                    type="text"
                    className="wish-input claim-note-input"
                    value={dateNote}
                    onChange={(e) => setDateNote(e.target.value)}
                    placeholder="Preferred day or note (optional)..."
                    maxLength={140}
                  />
                )}
                <div className="date-jar-actions">
                  <button
                    type="button"
                    className={`glass-btn ${isDrawnDateClaimed ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
                    onClick={() => {
                      onClaimDateIdea?.(drawnDateIdea, dateNote);
                      setDateNote('');
                    }}
                    aria-pressed={isDrawnDateClaimed}
                  >
                    <Check size={14} aria-hidden="true" />
                    <span>{isDrawnDateClaimed ? 'Date Claimed ♥' : 'Claim This Date'}</span>
                  </button>
                </div>
                <ClaimStatusBox
                  claim={drawnDateClaim}
                  isClaimed={isDrawnDateClaimed}
                  senderName={senderShortName}
                />
              </div>
            ) : (
              <p className="dialog-intro">
                {dateIdeas.length} cosmic date ideas waiting inside the jar—tap Draw Idea!
              </p>
            )}

            <div className="claimed-dates-section">
              <div className="claimed-dates-header">
                <span className="detail-tag">Claimed Dates ({claimedDateClaims.length})</span>
              </div>

              {claimedDateClaims.length === 0 ? (
                <p className="claimed-dates-empty">
                  Claim any date idea above and it will stay saved here so you can leave notes on it anytime.
                </p>
              ) : (
                <ul className="claimed-dates-list">
                  {claimedDateClaims.map((claim) => {
                    const ideaMeta = dateIdeas.find((d) => d.id === claim.itemId);
                    const comments = Array.isArray(claim.comments) ? claim.comments : [];
                    const inputId = `date-comment-${claim.id}`;
                    const isSaving = submittingCommentId === claim.id;

                    return (
                      <li key={claim.id} className="claimed-date-card">
                        <div className="claimed-date-top">
                          {ideaMeta?.vibe && <span className="detail-tag">{ideaMeta.vibe}</span>}
                          <h4>{claim.title}</h4>
                          {claim.description && <p>{claim.description}</p>}
                        </div>

                        <ClaimStatusBox
                          claim={claim}
                          isClaimed
                          senderName={senderShortName}
                        />

                        {comments.length > 0 && (
                          <ul className="date-comments-list" aria-label={`Comments for ${claim.title}`}>
                            {comments.map((cmt) => {
                              const when = cmt.createdAt
                                ? new Date(cmt.createdAt).toLocaleString([], {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })
                                : '';
                              return (
                                <li key={cmt.id} className="date-comment-item">
                                  <div className="date-comment-meta">
                                    <strong>{cmt.author}</strong>
                                    {when && <time dateTime={cmt.createdAt}>{when}</time>}
                                  </div>
                                  <p>{cmt.text}</p>
                                </li>
                              );
                            })}
                          </ul>
                        )}

                        <form
                          className="date-comment-form"
                          onSubmit={(e) => handleCommentSubmit(e, claim.id)}
                        >
                          <label htmlFor={inputId} className="date-comment-label">
                            Add a comment on this date
                          </label>
                          <div className="date-comment-row">
                            <input
                              id={inputId}
                              name="comment"
                              type="text"
                              className="wish-input date-comment-input"
                              value={commentDrafts[claim.id] || ''}
                              onChange={(e) =>
                                setCommentDrafts((prev) => ({
                                  ...prev,
                                  [claim.id]: e.target.value,
                                }))
                              }
                              placeholder="Write a note, day, or idea..."
                              maxLength={240}
                              enterKeyHint="send"
                              required
                            />
                            <button
                              type="submit"
                              className="glass-btn glass-btn--subtle date-comment-btn"
                              disabled={isSaving}
                            >
                              <MessageSquarePlus size={14} aria-hidden="true" />
                              <span>{isSaving ? 'Saving...' : 'Comment'}</span>
                            </button>
                          </div>
                        </form>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="coupons-shelf">
            <span className="detail-tag">Birthday Coupons</span>
            <ul className="coupons-list">
              {coupons.map((c) => {
                const claimed = redeemedCoupons.includes(c.id);
                const couponClaim = findClaim('coupon', c.id);
                return (
                  <li key={c.id} className="coupon-row coupon-row--stacked">
                    <div className="coupon-row-main">
                      <div>
                        <strong>{c.title}</strong>
                        <p>{c.message}</p>
                      </div>
                      <button
                        type="button"
                        className={`glass-btn ${claimed ? 'glass-btn--subtle' : 'glass-btn--gold'}`}
                        onClick={() => onRedeemCoupon(c.id)}
                        aria-pressed={claimed}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>{claimed ? 'Claimed ♥' : 'Claim'}</span>
                      </button>
                    </div>
                    <ClaimStatusBox
                      claim={couponClaim}
                      isClaimed={claimed}
                      senderName={senderShortName}
                    />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
