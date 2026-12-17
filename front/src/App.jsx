import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Flame, Gift, Home, LockKeyhole, Sparkles, X } from 'lucide-react';
import { BIRTHDAY_CONFIG } from './config/birthdayData';
import { getCountdownState } from './utils/countdown';
import { getTogetherDuration } from './utils/togetherTimer';
import { useHashRoute } from './utils/useHashRoute';
import { useMicBlow } from './utils/useMicBlow';
import { useBirthdayAudio } from './utils/useBirthdayAudio';
import { useKeepsakeDraft } from './utils/useKeepsakeDraft';
import { downloadKeepsakeCard } from './utils/createKeepsakeCard';
import { downloadSkySnapshot } from './utils/snapSkyPhoto';
import { AudioMutedContext } from './utils/audioMutedContext';
import { useMobileViewport } from './utils/useMobileViewport';
import { notifySender } from './utils/notifySender';
import {
  addClaimComment,
  fetchClaims,
  resolveApiBaseUrl,
  submitClaim,
  subscribeClaimsStream,
} from './utils/claimsApi';
import { CountdownBar } from './components/CountdownBar';
import { WelcomeCurtain } from './components/WelcomeCurtain';
import { WishOverlay } from './components/WishOverlay';
import { StoryTourBar } from './components/StoryTourBar';
import { MemoriesPage } from './components/MemoriesPage';
import { VaultPage } from './components/VaultPage';
import { DetailDialog } from './components/DetailDialog';
import { GiftTray } from './components/GiftTray';
import { VoiceNotePlayer } from './components/VoiceNotePlayer';
import './App.css';

const UniverseCanvas = lazy(() => import('./components/UniverseCanvas'));
const MEMORIES = BIRTHDAY_CONFIG.memories || [];
const TRACKS = BIRTHDAY_CONFIG.jukeboxTracks || [];
const DATE_IDEAS = BIRTHDAY_CONFIG.dateIdeas || [];
const API_BASE_URL = resolveApiBaseUrl(BIRTHDAY_CONFIG.apiBaseUrl);
const SENDER_SHORT_NAME = BIRTHDAY_CONFIG.senderShortName || 'Papad';
const EMPTY_SCRAPBOOK = { memoryIds: [], sky: '', note: '' };

export function App() {
  const { route, navigate } = useHashRoute();
  const shellRef = useRef(null);
  useMobileViewport(shellRef);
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
  const [hasOpenedGift, setHasOpenedGift] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [isCakeSliced, setIsCakeSliced] = useState(false);
  const [storyIndex, setStoryIndex] = useState(-1);
  const [isStoryAutoPlaying, setIsStoryAutoPlaying] = useState(false);
  const [wishText, setWishText] = useState('');
  const [shareWish, setShareWish] = useState(false);
  const [fireworksNonce, setFireworksNonce] = useState(0);
  const [detailSelection, setDetailSelection] = useState(null);
  const [showAvatarVoiceNote, setShowAvatarVoiceNote] = useState(false);
  const [avatarSpeech, setAvatarSpeech] = useState('');
  const [avatarTapIndex, setAvatarTapIndex] = useState(0);
  const [toastMessage, setToastMessage] = useState('');
  const [trackIdx, setTrackIdx] = useState(1); // Default to Starlight Music Box while browsing cosmos
  const [drawnDateIdea, setDrawnDateIdea] = useState(null);
  const scrapbook = useKeepsakeDraft('bu_birthday_scrapbook', EMPTY_SCRAPBOOK);
  const { draft: scrapbookDraft, setDraft: setScrapbookDraft } = scrapbook;

  const snapFnRef = useRef(null);
  const registerSnap = useCallback((fn) => {
    snapFnRef.current = fn;
  }, []);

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
  const [claimedDates, setClaimedDates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bu_claimed_dates') || '[]');
    } catch {
      return [];
    }
  });
  const [claims, setClaims] = useState([]);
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
  const isDuetActive = isWishMode && !candlesLit && Boolean(BIRTHDAY_CONFIG.birthdayDuet);
  const showBouquet = !candlesLit && isCakeSliced;
  const isBackdropDimmed =
    hasEntered &&
    isUniverseUnlocked &&
    ((route === '/memories' && storyIndex < 0) || route === '/vault');

  const handleBlowComplete = useCallback(() => {
    if (document.activeElement?.id === 'birthday-wish-input') document.activeElement.blur();
    setCandlesLit(false);
    setFireworksNonce((n) => n + 1);
    const cleanWish = wishText.trim();
    if (!shareWish || !cleanWish) return;
    notifySender({
      webhookUrl: BIRTHDAY_CONFIG.notificationWebhookUrl,
      event: 'birthday_wish_made',
      payload: {
        herName: BIRTHDAY_CONFIG.herName,
        wish: cleanWish,
      },
    });
    submitClaim(API_BASE_URL, {
      type: 'wish',
      itemId: 'birthday-wish',
      title: 'Birthday Wish',
      description: cleanWish,
      herName: BIRTHDAY_CONFIG.herName,
    })
      .then((res) => {
        if (res?.claim) {
          setClaims((prev) => [res.claim, ...prev.filter((c) => c.id !== res.claim.id)]);
        }
      })
      .catch(() => showToast('Your wish could not be saved for Papad.'));
  }, [shareWish, showToast, wishText]);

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
    toggleMute,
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
    isDuetActive,
  });

  useEffect(() => {
    if (fireworksNonce > 0) {
      playCelebrationFanfare();
    }
  }, [fireworksNonce, playCelebrationFanfare]);

  const syncLocalClaimsFromServer = useCallback((serverClaims) => {
    const couponIds = serverClaims.filter((c) => c.type === 'coupon').map((c) => c.itemId);
    const dateIds = serverClaims.filter((c) => c.type === 'date').map((c) => c.itemId);

    if (couponIds.length > 0) {
      setRedeemedCoupons((prev) => Array.from(new Set([...prev, ...couponIds])));
    }
    if (dateIds.length > 0) {
      setClaimedDates((prev) => Array.from(new Set([...prev, ...dateIds])));
    }
  }, []);

  const upsertClaimRecord = useCallback(
    (incoming) => {
      setClaims((prev) => {
        const exists = prev.some((c) => c.id === incoming.id);
        return exists
          ? prev.map((c) => (c.id === incoming.id ? incoming : c))
          : [incoming, ...prev];
      });
      syncLocalClaimsFromServer([incoming]);
    },
    [syncLocalClaimsFromServer]
  );

  useEffect(() => {
    let active = true;
    fetchClaims(API_BASE_URL)
      .then((data) => {
        if (!active || !Array.isArray(data?.claims)) return;
        setClaims(data.claims);
        syncLocalClaimsFromServer(data.claims);
      })
      .catch(() => {
        // Server is optional during static-only preview
      });

    const unsubscribe = subscribeClaimsStream(API_BASE_URL, {
      onSnapshot: (serverClaims) => {
        if (!active || !Array.isArray(serverClaims)) return;
        setClaims(serverClaims);
        syncLocalClaimsFromServer(serverClaims);
      },
      onUpsert: (claim) => {
        if (!active) return;
        upsertClaimRecord(claim);
      },
      onConfirmed: (claim) => {
        if (!active) return;
        upsertClaimRecord(claim);
        playSparkleChime();
        showToast(
          `${claim.confirmation?.senderName || SENDER_SHORT_NAME} confirmed "${claim.title}" ♥`
        );
      },
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [playSparkleChime, showToast, syncLocalClaimsFromServer, upsertClaimRecord]);

  // Reset mic/tour state cleanly when switching routes
  const handleNavigate = (targetRoute) => {
    if (route === targetRoute && (route !== '/memories' || storyIndex < 0)) return;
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
      setShareWish(false);
      resetBlow();
    }
    if (targetRoute !== '/memories' || route === targetRoute) {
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
    const { dataUrl, scrapbookSky } = snapFnRef.current();
    if (scrapbookSky) setScrapbookDraft((draft) => ({ ...draft, sky: scrapbookSky }));
    downloadSkySnapshot({
      dataUrl,
      herName: BIRTHDAY_CONFIG.herName,
      zodiacSymbol: BIRTHDAY_CONFIG.zodiac?.symbol,
      zodiacSign: BIRTHDAY_CONFIG.zodiac?.sign,
    });
    playSparkleChime();
    showToast(scrapbookSky ? 'Sky photo added to your scrapbook.' : 'Captured this cosmic sky photo!');
  };

  const handleToggleScrapbookMemory = (id) => {
    setScrapbookDraft((draft) => ({
      ...draft,
      memoryIds: draft.memoryIds.includes(id)
        ? draft.memoryIds.filter((memoryId) => memoryId !== id)
        : [...draft.memoryIds, id],
    }));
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

  const handleRedeemCoupon = (id, herNote = '') => {
    const isNew = !redeemedCoupons.includes(id);
    const cleanNote = String(herNote || '').trim();
    setRedeemedCoupons((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem('bu_redeemed_coupons', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });

    const coupon = BIRTHDAY_CONFIG.giftCapsules.find((c) => c.id === id);
    if (isNew) {
      notifySender({
        webhookUrl: BIRTHDAY_CONFIG.notificationWebhookUrl,
        event: 'coupon_claimed',
        payload: {
          herName: BIRTHDAY_CONFIG.herName,
          couponId: id,
          couponTitle: coupon?.title || id,
          herNote: cleanNote,
        },
      });
    }

    if (isNew || cleanNote) {
      submitClaim(API_BASE_URL, {
        type: 'coupon',
        itemId: id,
        title: coupon?.title || id,
        description: coupon?.message || '',
        herName: BIRTHDAY_CONFIG.herName,
        herNote: cleanNote,
      })
        .then((res) => {
          if (res?.claim) upsertClaimRecord(res.claim);
        })
        .catch(() => {});

      playSparkleChime();
      showToast(`Ticket claimed! Sent to ${SENDER_SHORT_NAME} on WhatsApp ♥`);
    }
  };

  const handleClaimDateIdea = (dateItem, herNote = '') => {
    if (!dateItem) return;
    const isNew = !claimedDates.includes(dateItem.id);
    const cleanNote = String(herNote || '').trim();

    setClaimedDates((prev) => {
      const next = prev.includes(dateItem.id) ? prev : [...prev, dateItem.id];
      try {
        localStorage.setItem('bu_claimed_dates', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });

    if (isNew) {
      notifySender({
        webhookUrl: BIRTHDAY_CONFIG.notificationWebhookUrl,
        event: 'date_claimed',
        payload: {
          herName: BIRTHDAY_CONFIG.herName,
          dateId: dateItem.id,
          dateTitle: dateItem.title,
          herNote: cleanNote,
        },
      });
    }

    const missingFromServer = !claims.some(
      (c) => c.type === 'date' && c.itemId === dateItem.id
    );
    if (isNew || cleanNote || missingFromServer) {
      submitClaim(API_BASE_URL, {
        type: 'date',
        itemId: dateItem.id,
        title: dateItem.title,
        description: dateItem.note || '',
        herName: BIRTHDAY_CONFIG.herName,
        herNote: cleanNote,
      })
        .then((res) => {
          if (res?.claim) upsertClaimRecord(res.claim);
        })
        .catch(() => {});

      playSparkleChime();
      showToast(`Date locked in! Sent to ${SENDER_SHORT_NAME} on WhatsApp ♥`);
    }
  };

  const handleAddClaimComment = useCallback(
    async (claimId, text) => {
      const cleanText = String(text || '').trim();
      if (!claimId || !cleanText) return false;
      try {
        const res = await addClaimComment(API_BASE_URL, claimId, {
          text: cleanText,
          author: BIRTHDAY_CONFIG.herName,
        });
        if (res?.claim) {
          upsertClaimRecord(res.claim);
          playSparkleChime();
          showToast('Comment added to your date ♥');
          return true;
        }
      } catch {
        showToast('Could not save comment right now. Please try again.');
      }
      return false;
    },
    [playSparkleChime, showToast, upsertClaimRecord]
  );

  const handleUnlockVault = () => {
    setIsVaultUnlocked(true);
    playCelebrationFanfare();
    try {
      localStorage.setItem('bu_vault_unlocked', 'true');
    } catch {
      // Ignore storage errors
    }
    submitClaim(API_BASE_URL, {
      type: 'vault',
      itemId: BIRTHDAY_CONFIG.secretVault.unlockedCouponCode,
      title: BIRTHDAY_CONFIG.secretVault.unlockedTitle,
      description: BIRTHDAY_CONFIG.secretVault.unlockedMessage,
      herName: BIRTHDAY_CONFIG.herName,
    })
      .then((res) => {
        if (res?.claim) upsertClaimRecord(res.claim);
      })
      .catch(() => {});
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
    setIsStoryAutoPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    playSparkleChime();
  };

  const handleToggleGift = useCallback(() => {
    if (!hasEntered || !isUniverseUnlocked || route !== '/') return;
    if (!isGiftOpen) {
      playUnboxChime();
      setHasOpenedGift(true);
    }
    setIsGiftOpen(!isGiftOpen);
  }, [hasEntered, isGiftOpen, isUniverseUnlocked, playUnboxChime, route]);

  const handleStepStoryTour = (delta) => {
    if (MEMORIES.length === 0) return;
    setStoryIndex((idx) => (idx < 0 ? 0 : (idx + delta + MEMORIES.length) % MEMORIES.length));
  };

  const navTabs = useMemo(
    () => [
      { id: '/', label: 'Home', icon: Home },
      { id: '/memories', label: 'Story', icon: BookOpen },
      { id: '/celebrate', label: 'Wish', icon: Flame },
      { id: '/vault', label: 'Vault', icon: LockKeyhole },
    ],
    []
  );

  const screen = (
    <div className="app-shell" ref={shellRef}>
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
          wishText={shareWish ? wishText : ''}
          onSelectMemory={(item) => setDetailSelection({ type: 'memory', item })}
          onSelectCapsule={(item) => setDetailSelection({ type: 'capsule', item })}
          onSelectZodiac={(item) => {
            playSparkleChime();
            setDetailSelection({ type: 'zodiac', item });
          }}
          onSelectDateJar={() => pickRandomDateIdea(true)}
          onModelProgress={setModelProgress}
          onRegisterSnap={registerSnap}
          onToggleGift={handleToggleGift}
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
          onToggleMute={toggleMute}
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
        <main className={`hud-layer ${isBackdropDimmed ? 'hud-layer--scroll' : ''} ${isWishMode ? 'hud-layer--wish' : ''}`}>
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
                  shareWish={shareWish}
                  onShareWishChange={setShareWish}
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
                  duet={BIRTHDAY_CONFIG.birthdayDuet}
                  senderName={SENDER_SHORT_NAME}
                  onRelight={() => {
                    setCandlesLit(true);
                    setIsCakeSliced(false);
                    setShareWish(false);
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
                    isSavedToScrapbook={scrapbookDraft.memoryIds.includes(MEMORIES[storyIndex]?.id)}
                    onToggleScrapbookMemory={handleToggleScrapbookMemory}
                  />
                ) : (
                  <MemoriesPage
                    memories={MEMORIES}
                    places={BIRTHDAY_CONFIG.ourPlaces || []}
                    onOpenMemory={(item) => setDetailSelection({ type: 'memory', item })}
                    onStartGuidedTour={handleStartStoryTour}
                    scrapbook={scrapbook}
                    onToggleScrapbookMemory={handleToggleScrapbookMemory}
                    herName={BIRTHDAY_CONFIG.herName}
                  />
                )
              )}

              {route === '/vault' && (
                <VaultPage
                  letters={BIRTHDAY_CONFIG.openWhenLetters}
                  openedIds={openedLetters}
                  onMarkOpened={handleMarkLetterOpened}
                  senderName={BIRTHDAY_CONFIG.senderName}
                  senderShortName={SENDER_SHORT_NAME}
                  secretVault={BIRTHDAY_CONFIG.secretVault}
                  isVaultUnlocked={isVaultUnlocked}
                  onUnlockVault={handleUnlockVault}
                  dateIdeas={DATE_IDEAS}
                  drawnDateIdea={drawnDateIdea}
                  claimedDates={claimedDates}
                  onDrawDateIdea={() => pickRandomDateIdea(false)}
                  onClaimDateIdea={handleClaimDateIdea}
                  onAddClaimComment={handleAddClaimComment}
                  capsules={BIRTHDAY_CONFIG.giftCapsules}
                  redeemedCoupons={redeemedCoupons}
                  onRedeemCoupon={handleRedeemCoupon}
                  claims={claims}
                  onVoiceNotePlay={pauseSong}
                  futureLetter={BIRTHDAY_CONFIG.futureLetter}
                  herName={BIRTHDAY_CONFIG.herName}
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

                  <GiftTray
                    capsules={BIRTHDAY_CONFIG.giftCapsules}
                    isOpen={isGiftOpen}
                    redeemedCoupons={redeemedCoupons}
                    onSelectCapsule={(item) => {
                      playSparkleChime();
                      setDetailSelection({ type: 'capsule', item });
                    }}
                    onClose={() => setIsGiftOpen(false)}
                  />

                  <div className="home-stage-pills">
                    {hasOpenedGift ? (
                      <>
                        {!isGiftOpen && (
                          <button type="button" className="glass-btn glass-btn--subtle" onClick={handleToggleGift}>
                            <Gift size={16} aria-hidden="true" />
                            <span>Gift</span>
                          </button>
                        )}
                        <button type="button" className="glass-btn glass-btn--gold home-primary-action" onClick={() => handleNavigate('/celebrate')}>
                          <Flame size={17} aria-hidden="true" />
                          <span>Make a Wish</span>
                        </button>
                      </>
                    ) : (
                      <button type="button" className="glass-btn glass-btn--gold home-primary-action" onClick={handleToggleGift}>
                        <Gift size={17} aria-hidden="true" />
                        <span>Open Gift</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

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
        claimedDates={claimedDates}
        claims={claims}
        senderShortName={SENDER_SHORT_NAME}
        onRedeemCoupon={handleRedeemCoupon}
        onClaimDateIdea={handleClaimDateIdea}
        onDrawAnotherDate={() => pickRandomDateIdea(true)}
        onVoiceNotePlay={pauseSong}
        memoryIndex={activeMemoryIndex}
        memoryCount={MEMORIES.length}
        onPrevMemory={() => handleStepMemory(-1)}
        onNextMemory={() => handleStepMemory(1)}
        scrapbookMemoryIds={scrapbookDraft.memoryIds}
        onToggleScrapbookMemory={handleToggleScrapbookMemory}
      />
    </div>
  );

  return <AudioMutedContext.Provider value={isMuted}>{screen}</AudioMutedContext.Provider>;
}

export default App;
