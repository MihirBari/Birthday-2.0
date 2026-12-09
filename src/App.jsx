import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Flame, Gift, MailOpen, Sparkles, X } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config/birthdayData';
import { getCountdownState } from './utils/countdown';
import { useMicBlow } from './utils/useMicBlow';
import { useBirthdayAudio } from './utils/useBirthdayAudio';
import { downloadKeepsakeCard } from './utils/createKeepsakeCard';
import { notifySender } from './utils/notifySender';
import { CountdownBar } from './components/CountdownBar';
import { WelcomeCurtain } from './components/WelcomeCurtain';
import { WishOverlay } from './components/WishOverlay';
import { StoryTourBar } from './components/StoryTourBar';
import { OpenWhenDialog } from './components/OpenWhenDialog';
import { DetailDialog } from './components/DetailDialog';
import { VoiceNotePlayer } from './components/VoiceNotePlayer';
import './App.css';

const UniverseCanvas = lazy(() => import('./components/UniverseCanvas'));
const MEMORIES = BIRTHDAY_CONFIG.memories || [];

export function App() {
  const [countdown, setCountdown] = useState(() =>
    getCountdownState(BIRTHDAY_CONFIG.birthdayDate, BIRTHDAY_CONFIG.birthdayTime)
  );
  const [hasEntered, setHasEntered] = useState(false);
  const [modelProgress, setModelProgress] = useState(BIRTHDAY_CONFIG.avatarGlbUrl ? 0 : 100);
  const [previewUnlocked, setPreviewUnlocked] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') return true;
    return !BIRTHDAY_CONFIG.requireBirthdayUnlock;
  });
  const [isGiftOpen, setIsGiftOpen] = useState(false);
  const [isWishMode, setIsWishMode] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [isCakeSliced, setIsCakeSliced] = useState(false);
  const [storyIndex, setStoryIndex] = useState(-1);
  const [isStoryAutoPlaying, setIsStoryAutoPlaying] = useState(false);
  const [wishText, setWishText] = useState('');
  const [fireworksNonce, setFireworksNonce] = useState(0);
  const [isOpenWhenOpen, setIsOpenWhenOpen] = useState(false);
  const [detailSelection, setDetailSelection] = useState(null);
  const [showAvatarVoiceNote, setShowAvatarVoiceNote] = useState(false);
  const [avatarSpeech, setAvatarSpeech] = useState('');
  const [avatarTapIndex, setAvatarTapIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState('');

  const wishTextRef = useRef(wishText);
  useEffect(() => {
    wishTextRef.current = wishText;
  }, [wishText]);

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

  useEffect(() => {
    if (!avatarSpeech) return undefined;
    const id = setTimeout(() => setAvatarSpeech(''), 4200);
    return () => clearTimeout(id);
  }, [avatarSpeech]);

  // Auto-advance Guided Story Tour every 6 seconds when Auto-Play is active
  useEffect(() => {
    if (storyIndex < 0 || !isStoryAutoPlaying || MEMORIES.length <= 1) return undefined;
    const id = setInterval(() => {
      setStoryIndex((idx) => (idx < 0 ? -1 : (idx + 1) % MEMORIES.length));
    }, 6000);
    return () => clearInterval(id);
  }, [storyIndex, isStoryAutoPlaying]);

  const handleBlowComplete = useCallback(() => {
    setCandlesLit(false);
    setFireworksNonce((n) => n + 1);
    notifySender({
      webhookUrl: BIRTHDAY_CONFIG.notificationWebhookUrl,
      event: 'birthday_wish_made',
      payload: {
        herName: BIRTHDAY_CONFIG.herName,
        wish: wishTextRef.current.trim() || '(Silent wish)',
      },
    });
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

  const {
    pauseSong,
    playSparkleChime,
    playUnboxChime,
    playCelebrationFanfare,
  } = useBirthdayAudio({
    songUrl: BIRTHDAY_CONFIG.birthdaySongUrl,
    ambientUrl: BIRTHDAY_CONFIG.ambientMusicUrl,
    hasEntered: hasEntered && isUniverseUnlocked,
    isWishMode: hasEntered && isUniverseUnlocked && isWishMode,
    isMicListening: isListening,
  });

  useEffect(() => {
    if (fireworksNonce > 0) {
      playCelebrationFanfare();
    }
  }, [fireworksNonce, playCelebrationFanfare]);

  const handleEnterUniverse = () => {
    setHasEntered(true);
    playSparkleChime();
  };

  const handleOpenWishMode = () => {
    setShowAvatarVoiceNote(false);
    setAvatarSpeech('');
    setStoryIndex(-1);
    setIsStoryAutoPlaying(false);
    setIsWishMode(true);
    setCandlesLit(true);
    setIsCakeSliced(false);
    resetBlow();
  };

  const handleCloseWishMode = () => {
    stopMic();
    setIsWishMode(false);
    setIsCakeSliced(false);
  };

  const handleRelightCandles = () => {
    setCandlesLit(true);
    setIsCakeSliced(false);
    resetBlow();
  };

  const handleSliceCake = () => {
    if (!isCakeSliced) {
      playSparkleChime();
      setIsCakeSliced(true);
      showToast('A sweet slice saved just for you!');
    }
  };

  const handleSaveKeepsake = () => {
    const claimedCoupons = BIRTHDAY_CONFIG.giftCapsules.filter(
      (c) => c.kind === 'coupon' && redeemedCoupons.includes(c.id)
    );
    downloadKeepsakeCard({
      herName: BIRTHDAY_CONFIG.herName,
      senderName: BIRTHDAY_CONFIG.senderName,
      wishText,
      claimedCoupons,
    });
    showToast('Saved your birthday keepsake card!');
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
    const isNew = !redeemedCoupons.includes(id);
    setRedeemedCoupons((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem('bu_redeemed_coupons', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    if (isNew) {
      const coupon = BIRTHDAY_CONFIG.giftCapsules.find((c) => c.id === id);
      notifySender({
        webhookUrl: BIRTHDAY_CONFIG.notificationWebhookUrl,
        event: 'coupon_claimed',
        payload: {
          herName: BIRTHDAY_CONFIG.herName,
          couponId: id,
          couponTitle: coupon?.title || id,
        },
      });
    }
  };

  const activeMemoryIndex =
    detailSelection?.type === 'memory'
      ? MEMORIES.findIndex((m) => m.id === detailSelection.item?.id)
      : -1;

  const handleStepMemory = useCallback(
    (delta) => {
      if (activeMemoryIndex < 0 || MEMORIES.length <= 1) return;
      const nextIdx = (activeMemoryIndex + delta + MEMORIES.length) % MEMORIES.length;
      setDetailSelection({ type: 'memory', item: MEMORIES[nextIdx] });
    },
    [activeMemoryIndex]
  );

  const handleStartStoryTour = () => {
    if (MEMORIES.length === 0) return;
    setShowAvatarVoiceNote(false);
    setAvatarSpeech('');
    setStoryIndex(0);
    setIsStoryAutoPlaying(true);
    playSparkleChime();
  };

  const handleStepStoryTour = (delta) => {
    if (MEMORIES.length === 0) return;
    setStoryIndex((idx) => (idx < 0 ? 0 : (idx + delta + MEMORIES.length) % MEMORIES.length));
  };

  return (
    <div className="app-shell">
      <Suspense fallback={null}>
        <UniverseCanvas
          config={BIRTHDAY_CONFIG}
          isGiftOpen={hasEntered && isUniverseUnlocked && isGiftOpen}
          isWishMode={hasEntered && isUniverseUnlocked && isWishMode}
          candlesLit={candlesLit}
          isCakeSliced={isCakeSliced}
          storyIndex={hasEntered && isUniverseUnlocked && !isWishMode ? storyIndex : -1}
          blowLevel={blowLevel}
          fireworksNonce={fireworksNonce}
          wishText={wishText}
          onSelectMemory={(item) => setDetailSelection({ type: 'memory', item })}
          onSelectCapsule={(item) => setDetailSelection({ type: 'capsule', item })}
          onModelProgress={setModelProgress}
          onToggleGift={() => {
            setIsGiftOpen((open) => {
              const next = !open;
              if (next) playUnboxChime();
              showToast(
                next
                  ? 'Gift unboxed! Tap the floating orbs around her to read your surprises.'
                  : 'Gift box closed gently.'
              );
              return next;
            });
          }}
          onAvatarTap={() => {
            playSparkleChime();
            const compliments = BIRTHDAY_CONFIG.avatarCompliments || [
              `Happy Birthday, ${BIRTHDAY_CONFIG.herName}!`,
            ];
            setAvatarSpeech(compliments[avatarTapIndex % compliments.length]);
            setAvatarTapIndex((i) => i + 1);
            if (BIRTHDAY_CONFIG.avatarVoiceNoteUrl) {
              setShowAvatarVoiceNote(true);
            }
          }}
        />
      </Suspense>

      {hasEntered && <CountdownBar herName={BIRTHDAY_CONFIG.herName} />}

      {!hasEntered ? (
        <WelcomeCurtain
          herName={BIRTHDAY_CONFIG.herName}
          subtitle={BIRTHDAY_CONFIG.subtitle}
          modelProgress={modelProgress}
          onEnter={handleEnterUniverse}
        />
      ) : (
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
              isCakeSliced={isCakeSliced}
              isListening={isListening}
              blowLevel={blowLevel}
              blowProgress={blowProgress}
              micError={micError}
              onStartMic={startMic}
              onStopMic={stopMic}
              onManualHoldStart={() => setManualHolding(true)}
              onManualHoldEnd={() => setManualHolding(false)}
              onSliceCake={handleSliceCake}
              onSaveKeepsake={handleSaveKeepsake}
              onRelight={handleRelightCandles}
              onClose={handleCloseWishMode}
            />
          ) : storyIndex >= 0 ? (
            <StoryTourBar
              memory={MEMORIES[storyIndex]}
              index={storyIndex}
              total={MEMORIES.length}
              isAutoPlaying={isStoryAutoPlaying}
              onToggleAutoPlay={() => setIsStoryAutoPlaying((v) => !v)}
              onPrev={() => {
                setIsStoryAutoPlaying(false);
                handleStepStoryTour(-1);
              }}
              onNext={() => {
                setIsStoryAutoPlaying(false);
                handleStepStoryTour(1);
              }}
              onClose={() => {
                setIsStoryAutoPlaying(false);
                setStoryIndex(-1);
              }}
              onVoiceNotePlay={pauseSong}
            />
          ) : (
            <div className="bottom-hud">
              {avatarSpeech && (
                <div className="avatar-speech-bubble" role="status" aria-live="polite">
                  <Sparkles size={14} className="avatar-speech-icon" aria-hidden="true" />
                  <span>{avatarSpeech}</span>
                </div>
              )}

              {showAvatarVoiceNote && BIRTHDAY_CONFIG.avatarVoiceNoteUrl && (
                <div className="avatar-voice-popover">
                  <VoiceNotePlayer
                    src={BIRTHDAY_CONFIG.avatarVoiceNoteUrl}
                    label={BIRTHDAY_CONFIG.avatarVoiceNoteLabel || 'Birthday Greeting'}
                    onPlayStart={pauseSong}
                  />
                  <button
                    type="button"
                    className="icon-close-btn avatar-voice-close"
                    onClick={() => setShowAvatarVoiceNote(false)}
                    aria-label="Close voice greeting"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>
              )}

              <nav className="action-dock" aria-label="Birthday experiences">
                <button
                  type="button"
                  className={`glass-btn ${isGiftOpen ? 'glass-btn--gold' : 'glass-btn--subtle'}`}
                  onClick={() => {
                    setIsGiftOpen((open) => {
                      const next = !open;
                      if (next) playUnboxChime();
                      showToast(
                        next
                          ? 'Gift unboxed! Tap the glowing orbs orbiting the sky.'
                          : 'Gift box closed gently.'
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
                  onClick={handleStartStoryTour}
                >
                  <BookOpen size={17} aria-hidden="true" />
                  <span>Story Tour</span>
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
      )}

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
        onVoiceNotePlay={pauseSong}
      />

      <DetailDialog
        selection={detailSelection}
        onClose={() => setDetailSelection(null)}
        redeemedCoupons={redeemedCoupons}
        onRedeemCoupon={handleRedeemCoupon}
        onVoiceNotePlay={pauseSong}
        memoryIndex={activeMemoryIndex}
        memoryCount={MEMORIES.length}
        onPrevMemory={() => handleStepMemory(-1)}
        onNextMemory={() => handleStepMemory(1)}
      />
    </div>
  );
}

export default App;
