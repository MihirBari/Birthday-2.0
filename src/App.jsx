import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Flame, Gift, LockKeyhole, Sparkles, X } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config/birthdayData';
import { getCountdownState } from './utils/countdown';
import { getTogetherDuration } from './utils/togetherTimer';
import { useHashRoute } from './utils/useHashRoute';
import { useMicBlow } from './utils/useMicBlow';
import { useBirthdayAudio } from './utils/useBirthdayAudio';
import { downloadKeepsakeCard } from './utils/createKeepsakeCard';
import { downloadSkySnapshot } from './utils/snapSkyPhoto';
import { notifySender } from './utils/notifySender';
import { CountdownBar } from './components/CountdownBar';
import { WelcomeCurtain } from './components/WelcomeCurtain';
import { WishOverlay } from './components/WishOverlay';
import { StoryTourBar } from './components/StoryTourBar';
import { MemoriesPage } from './components/MemoriesPage';
import { VaultPage } from './components/VaultPage';
import { DetailDialog } from './components/DetailDialog';
import { VoiceNotePlayer } from './components/VoiceNotePlayer';
import './App.css';

const UniverseCanvas = lazy(() => import('./components/UniverseCanvas'));
const MEMORIES = BIRTHDAY_CONFIG.memories || [];
const TRACKS = BIRTHDAY_CONFIG.jukeboxTracks || [];
const DATE_IDEAS = BIRTHDAY_CONFIG.dateIdeas || [];

export function App() {
  const { route, navigate } = useHashRoute();
  const [countdown, setCountdown] = useState(() =>
    getCountdownState(BIRTHDAY_CONFIG.birthdayDate, BIRTHDAY_CONFIG.birthdayTime)
  );
  const [togetherDuration, setTogetherDuration] = useState(() =>
    getTogetherDuration(BIRTHDAY_CONFIG.relationshipStartDate)
  );
  const [hasEntered, setHasEntered] = useState(false);
  const [modelProgress, setModelProgress] = useState(BIRTHDAY_CONFIG.avatarGlbUrl ? 0 : 100);
  const [previewUnlocked, setPreviewUnlocked] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') return true;
    return !BIRTHDAY_CONFIG.requireBirthdayUnlock;
  });

  const [isGiftOpen, setIsGiftOpen] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [isCakeSliced, setIsCakeSliced] = useState(false);
  const [storyIndex, setStoryIndex] = useState(-1);
  const [isStoryAutoPlaying, setIsStoryAutoPlaying] = useState(false);
  const [wishText, setWishText] = useState('');
  const [fireworksNonce, setFireworksNonce] = useState(0);
  const [detailSelection, setDetailSelection] = useState(null);
  const [showAvatarVoiceNote, setShowAvatarVoiceNote] = useState(false);
  const [avatarSpeech, setAvatarSpeech] = useState('');
  const [avatarTapIndex, setAvatarTapIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState('');
  const [trackIdx, setTrackIdx] = useState(1); // Default to Starlight Music Box while browsing cosmos
  const [drawnDateIdea, setDrawnDateIdea] = useState(null);

  const snapFnRef = useRef(null);
  const registerSnap = useCallback((fn) => {
    snapFnRef.current = fn;
  }, []);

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
  const [isVaultUnlocked, setIsVaultUnlocked] = useState(() => {
    try {
      return localStorage.getItem('bu_vault_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(
        getCountdownState(BIRTHDAY_CONFIG.birthdayDate, BIRTHDAY_CONFIG.birthdayTime)
      );
      setTogetherDuration(getTogetherDuration(BIRTHDAY_CONFIG.relationshipStartDate));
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

  useEffect(() => {
    if (storyIndex < 0 || !isStoryAutoPlaying || MEMORIES.length <= 1) return undefined;
    const id = setInterval(() => {
      setStoryIndex((idx) => (idx < 0 ? -1 : (idx + 1) % MEMORIES.length));
    }, 6000);
    return () => clearInterval(id);
  }, [storyIndex, isStoryAutoPlaying]);

  const isUniverseUnlocked = countdown.isBirthdayReached || previewUnlocked;
  const isWishMode = hasEntered && isUniverseUnlocked && route === '/celebrate';
  const showBouquet = !candlesLit && isCakeSliced;
  const isBackdropDimmed =
    hasEntered &&
    isUniverseUnlocked &&
    ((route === '/memories' && storyIndex < 0) || route === '/vault');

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

  const activeTrack = TRACKS[trackIdx % Math.max(1, TRACKS.length)] || null;

  const {
    isMuted,
    pauseSong,
    playSparkleChime,
    playUnboxChime,
    playCelebrationFanfare,
  } = useBirthdayAudio({
    songUrl: BIRTHDAY_CONFIG.birthdaySongUrl,
    ambientUrl: BIRTHDAY_CONFIG.ambientMusicUrl,
    jukeboxMode: activeTrack?.mode || 'musicbox',
    hasEntered: hasEntered && isUniverseUnlocked,
    isWishMode,
    isMicListening: isListening,
  });

  useEffect(() => {
    if (fireworksNonce > 0) {
      playCelebrationFanfare();
    }
  }, [fireworksNonce, playCelebrationFanfare]);

  // Reset mic/tour state cleanly when switching routes
  const handleNavigate = (targetRoute) => {
    if (route === '/celebrate' && targetRoute !== '/celebrate') {
      stopMic();
    }
    if (targetRoute === '/celebrate') {
      setShowAvatarVoiceNote(false);
      setAvatarSpeech('');
      setStoryIndex(-1);
      setIsStoryAutoPlaying(false);
      setCandlesLit(true);
      setIsCakeSliced(false);
      resetBlow();
    } else if (targetRoute !== '/memories') {
      setStoryIndex(-1);
      setIsStoryAutoPlaying(false);
    }
    navigate(targetRoute);
  };

  const handleEnterUniverse = () => {
    setHasEntered(true);
    playSparkleChime();
  };

  const handleCycleTrack = () => {
    if (TRACKS.length === 0) return;
    const nextIdx = (trackIdx + 1) % TRACKS.length;
    setTrackIdx(nextIdx);
    playSparkleChime();
    showToast(`Vinyl Jukebox: ${TRACKS[nextIdx].title}`);
  };

  const handleSnapSky = () => {
    if (!snapFnRef.current) return;
    const dataUrl = snapFnRef.current();
    downloadSkySnapshot({
      dataUrl,
      herName: BIRTHDAY_CONFIG.herName,
      zodiacSymbol: BIRTHDAY_CONFIG.zodiac?.symbol,
      zodiacSign: BIRTHDAY_CONFIG.zodiac?.sign,
    });
    playSparkleChime();
    showToast('Captured this cosmic sky photo!');
  };

  const pickRandomDateIdea = useCallback(
    (openModal = false) => {
      if (DATE_IDEAS.length === 0) return;
      const candidates = DATE_IDEAS.filter((d) => d.id !== drawnDateIdea?.id);
      const pool = candidates.length > 0 ? candidates : DATE_IDEAS;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      setDrawnDateIdea(chosen);
      playUnboxChime();
      if (openModal) {
        setDetailSelection({ type: 'datejar', item: chosen });
      }
    },
    [drawnDateIdea, playUnboxChime]
  );

  const handleSliceCake = () => {
    if (!isCakeSliced) {
      playSparkleChime();
      setIsCakeSliced(true);
      showToast('A sweet slice & rose bouquet bloomed for you!');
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

  const handleUnlockVault = () => {
    setIsVaultUnlocked(true);
    playCelebrationFanfare();
    try {
      localStorage.setItem('bu_vault_unlocked', 'true');
    } catch {
      // Ignore storage errors
    }
    showToast('Secret Star Vault unlocked!');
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

  const navTabs = useMemo(
    () => [
      { id: '/', label: 'Universe', icon: Sparkles },
      { id: '/memories', label: 'Our Story', icon: BookOpen },
      { id: '/celebrate', label: 'Make a Wish', icon: Flame },
      { id: '/vault', label: 'Vault', icon: LockKeyhole },
    ],
    []
  );

  return (
    <div className="app-shell">
      <Suspense fallback={null}>
        <UniverseCanvas
          config={BIRTHDAY_CONFIG}
          isGiftOpen={hasEntered && isUniverseUnlocked && isGiftOpen}
          isWishMode={isWishMode}
          showBouquet={hasEntered && isUniverseUnlocked && (showBouquet || (route === '/' && isCakeSliced))}
          isBackdropDimmed={isBackdropDimmed}
          candlesLit={candlesLit}
          isCakeSliced={isCakeSliced}
          storyIndex={hasEntered && isUniverseUnlocked && !isWishMode ? storyIndex : -1}
          blowLevel={blowLevel}
          fireworksNonce={fireworksNonce}
          wishText={wishText}
          onSelectMemory={(item) => setDetailSelection({ type: 'memory', item })}
          onSelectCapsule={(item) => setDetailSelection({ type: 'capsule', item })}
          onSelectZodiac={(item) => {
            playSparkleChime();
            setDetailSelection({ type: 'zodiac', item });
          }}
          onSelectDateJar={() => pickRandomDateIdea(true)}
          onModelProgress={setModelProgress}
          onRegisterSnap={registerSnap}
          onToggleGift={() => {
            setIsGiftOpen((open) => {
              const next = !open;
              if (next) playUnboxChime();
              showToast(
                next
                  ? 'Gift unboxed! Tap the glowing crystal treasures orbiting the sky.'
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

      {hasEntered && (
        <CountdownBar
          herName={BIRTHDAY_CONFIG.herName}
          togetherDuration={togetherDuration}
          activeTrack={activeTrack}
          isMuted={isMuted}
          canSnap={isUniverseUnlocked && (route === '/' || route === '/celebrate')}
          onCycleTrack={handleCycleTrack}
          onSnapSky={handleSnapSky}
        />
      )}

      {!hasEntered ? (
        <WelcomeCurtain
          herName={BIRTHDAY_CONFIG.herName}
          subtitle={BIRTHDAY_CONFIG.subtitle}
          modelProgress={modelProgress}
          onEnter={handleEnterUniverse}
        />
      ) : (
        <main className={`hud-layer ${isBackdropDimmed ? 'hud-layer--scroll' : ''}`}>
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
          ) : (
            <>
              {route === '/celebrate' && (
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
                  onRelight={() => {
                    setCandlesLit(true);
                    setIsCakeSliced(false);
                    resetBlow();
                  }}
                  onClose={() => handleNavigate('/')}
                />
              )}

              {route === '/memories' && (
                storyIndex >= 0 ? (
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
                  <MemoriesPage
                    memories={MEMORIES}
                    places={BIRTHDAY_CONFIG.ourPlaces || []}
                    onOpenMemory={(item) => setDetailSelection({ type: 'memory', item })}
                    onStartGuidedTour={handleStartStoryTour}
                  />
                )
              )}

              {route === '/vault' && (
                <VaultPage
                  letters={BIRTHDAY_CONFIG.openWhenLetters}
                  openedIds={openedLetters}
                  onMarkOpened={handleMarkLetterOpened}
                  senderName={BIRTHDAY_CONFIG.senderName}
                  secretVault={BIRTHDAY_CONFIG.secretVault}
                  isVaultUnlocked={isVaultUnlocked}
                  onUnlockVault={handleUnlockVault}
                  dateIdeas={DATE_IDEAS}
                  drawnDateIdea={drawnDateIdea}
                  onDrawDateIdea={() => pickRandomDateIdea(false)}
                  capsules={BIRTHDAY_CONFIG.giftCapsules}
                  redeemedCoupons={redeemedCoupons}
                  onRedeemCoupon={handleRedeemCoupon}
                  onVoiceNotePlay={pauseSong}
                />
              )}

              {route === '/' && (
                <div className="home-floating-stage">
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

                  <div className="home-stage-pills">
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
                      <Gift size={16} aria-hidden="true" />
                      <span>{isGiftOpen ? 'Orbs Released' : 'Unbox Gift'}</span>
                    </button>
                  </div>
                </div>
              )}

              {route !== '/celebrate' && storyIndex < 0 && (
                <nav className="route-nav-dock" aria-label="Birthday pages">
                  {navTabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = route === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        className={`route-tab ${active ? 'is-active' : ''}`}
                        onClick={() => handleNavigate(tab.id)}
                        aria-current={active ? 'page' : undefined}
                      >
                        <Icon size={16} aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>
              )}
            </>
          )}
        </main>
      )}

      {toastMessage && (
        <div className="toast-pill" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}

      <DetailDialog
        selection={detailSelection}
        onClose={() => setDetailSelection(null)}
        redeemedCoupons={redeemedCoupons}
        onRedeemCoupon={handleRedeemCoupon}
        onDrawAnotherDate={() => pickRandomDateIdea(true)}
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
