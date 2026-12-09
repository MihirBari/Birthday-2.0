import { useCallback, useEffect, useState } from 'react';
import { Flame, Gift, Heart, MailOpen, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config/birthdayData';
import { getCountdownState } from './utils/countdown';
import { useMicBlow } from './utils/useMicBlow';
import { UniverseCanvas } from './components/UniverseCanvas';
import { CountdownBar } from './components/CountdownBar';
import { WishOverlay } from './components/WishOverlay';
import { OpenWhenDialog } from './components/OpenWhenDialog';
import { DetailDialog } from './components/DetailDialog';
import './App.css';

export function App() {
  const [countdown, setCountdown] = useState(() =>
    getCountdownState(BIRTHDAY_CONFIG.birthdayDate, BIRTHDAY_CONFIG.birthdayTime)
  );
  // Start with preview unlocked so you can immediately explore the full interactive prototype
  const [previewUnlocked, setPreviewUnlocked] = useState(true);
  const [isGiftOpen, setIsGiftOpen] = useState(false);
  const [isWishMode, setIsWishMode] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [wishText, setWishText] = useState('');
  const [fireworksNonce, setFireworksNonce] = useState(0);
  const [isOpenWhenOpen, setIsOpenWhenOpen] = useState(false);
  const [detailSelection, setDetailSelection] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const [openedLetters, setOpenedLetters] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bu_opened_letters') || '[]');
    } catch {
      return [];
    }
  });
  const [redeemedCoupons, setRedeemedCoupons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bu_redeemed_coupons') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(
        getCountdownState(BIRTHDAY_CONFIG.birthdayDate, BIRTHDAY_CONFIG.birthdayTime)
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const id = setTimeout(() => setToastMessage(''), 3200);
    return () => clearTimeout(id);
  }, [toastMessage]);

  const handleBlowComplete = useCallback(() => {
    setCandlesLit(false);
    setFireworksNonce((n) => n + 1);
  }, []);

  const {
    isListening,
    blowLevel,
    blowProgress,
    micError,
    startMic,
    stopMic,
    resetBlow,
    setManualHolding,
  } = useMicBlow({
    active: isWishMode && candlesLit,
    onBlowComplete: handleBlowComplete,
  });

  const isUniverseUnlocked = countdown.isBirthdayReached || previewUnlocked;

  const handleOpenWishMode = () => {
    setIsWishMode(true);
    setCandlesLit(true);
    resetBlow();
  };

  const handleCloseWishMode = () => {
    stopMic();
    setIsWishMode(false);
  };

  const handleRelightCandles = () => {
    setCandlesLit(true);
    resetBlow();
  };

  const handleMarkLetterOpened = (id) => {
    setOpenedLetters((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem('bu_opened_letters', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const handleRedeemCoupon = (id) => {
    setRedeemedCoupons((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem('bu_redeemed_coupons', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  return (
    <div className="app-shell">
      <UniverseCanvas
        config={BIRTHDAY_CONFIG}
        isGiftOpen={isUniverseUnlocked && isGiftOpen}
        isWishMode={isUniverseUnlocked && isWishMode}
        candlesLit={candlesLit}
        blowLevel={blowLevel}
        fireworksNonce={fireworksNonce}
        onSelectMemory={(item) => setDetailSelection({ type: 'memory', item })}
        onSelectCapsule={(item) => setDetailSelection({ type: 'capsule', item })}
        onToggleGift={() => {
          setIsGiftOpen((open) => {
            const next = !open;
            showToast(
              next
                ? 'Gift unboxed! Tap the floating orbs around her to read your surprises.'
                : 'Gift box closed gently.'
            );
            return next;
          });
        }}
        onAvatarTap={() =>
          showToast(`Happy Birthday, ${BIRTHDAY_CONFIG.herName}! Drag to orbit or tap any star.`)
        }
      />

      <CountdownBar
        herName={BIRTHDAY_CONFIG.herName}
        countdown={countdown}
        previewUnlocked={previewUnlocked}
        onTogglePreview={() => setPreviewUnlocked((v) => !v)}
      />

      <main className="hud-layer">
        {!isUniverseUnlocked ? (
          <section className="teaser-card" aria-label="Birthday countdown teaser">
            <Sparkles size={22} className="teaser-icon" aria-hidden="true" />
            <h2>Something Made Just For You</h2>
            <p>
              This universe unlocks at midnight on your birthday. Until then, watch the stars count down every second.
            </p>
            <div className="teaser-timer-grid">
              <div>
                <strong>{String(countdown.days).padStart(2, '0')}</strong>
                <span>Days</span>
              </div>
              <div>
                <strong>{String(countdown.hours).padStart(2, '0')}</strong>
                <span>Hours</span>
              </div>
              <div>
                <strong>{String(countdown.minutes).padStart(2, '0')}</strong>
                <span>Minutes</span>
              </div>
              <div>
                <strong>{String(countdown.seconds).padStart(2, '0')}</strong>
                <span>Seconds</span>
              </div>
            </div>
            <button
              type="button"
              className="glass-btn glass-btn--primary"
              onClick={() => setPreviewUnlocked(true)}
            >
              <span>Unlock Preview Now</span>
            </button>
          </section>
        ) : isWishMode ? (
          <WishOverlay
            wishText={wishText}
            onWishTextChange={setWishText}
            candlesLit={candlesLit}
            isListening={isListening}
            blowLevel={blowLevel}
            blowProgress={blowProgress}
            micError={micError}
            onStartMic={startMic}
            onStopMic={stopMic}
            onManualHoldStart={() => setManualHolding(true)}
            onManualHoldEnd={() => setManualHolding(false)}
            onRelight={handleRelightCandles}
            onClose={handleCloseWishMode}
          />
        ) : (
          <div className="bottom-hud">
            <p className="hint-strip">
              <Heart size={13} aria-hidden="true" />
              <span>
                Drag to orbit · Tap her to wave · Tap floating Polaroids, Gift Box, or Orbs
              </span>
            </p>

            <nav className="action-dock" aria-label="Birthday experiences">
              <button
                type="button"
                className={`glass-btn ${isGiftOpen ? 'glass-btn--gold' : 'glass-btn--subtle'}`}
                onClick={() => {
                  setIsGiftOpen((open) => {
                    const next = !open;
                    showToast(
                      next
                        ? 'Gift unboxed! Tap the glowing orbs orbiting the sky.'
                        : 'Gift box tucked away.'
                    );
                    return next;
                  });
                }}
                aria-pressed={isGiftOpen}
              >
                <Gift size={17} aria-hidden="true" />
                <span>{isGiftOpen ? 'Orbs Released' : 'Unbox Gift'}</span>
              </button>

              <button
                type="button"
                className="glass-btn glass-btn--primary"
                onClick={handleOpenWishMode}
              >
                <Flame size={17} aria-hidden="true" />
                <span>Make a Wish</span>
              </button>

              <button
                type="button"
                className="glass-btn glass-btn--subtle"
                onClick={() => setIsOpenWhenOpen(true)}
              >
                <MailOpen size={17} aria-hidden="true" />
                <span>
                  Open When... ({openedLetters.length}/{BIRTHDAY_CONFIG.openWhenLetters.length})
                </span>
              </button>
            </nav>
          </div>
        )}
      </main>

      {toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      <OpenWhenDialog
        isOpen={isOpenWhenOpen}
        onClose={() => setIsOpenWhenOpen(false)}
        letters={BIRTHDAY_CONFIG.openWhenLetters}
        openedIds={openedLetters}
        onMarkOpened={handleMarkLetterOpened}
        senderName={BIRTHDAY_CONFIG.senderName}
      />

      <DetailDialog
        selection={detailSelection}
        onClose={() => setDetailSelection(null)}
        redeemedCoupons={redeemedCoupons}
        onRedeemCoupon={handleRedeemCoupon}
      />
    </div>
  );
}

export default App;
