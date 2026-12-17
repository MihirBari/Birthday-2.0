import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createAvatarRig } from '../three/createAvatar';
import {
  createBirthdayBouquet,
  createBirthdayCake,
  createCelebrationFX,
  createDateNightJar,
  createGiftBoxAndCapsules,
  createMemoryOrbit,
  createNebulaBackdrop,
  createRomanticAtmosphere,
  createStarfield,
} from '../three/createUniverseProps';

const WISH_CAMERA_POS = new THREE.Vector3(0, 1.68, 5.15);
const WISH_TARGET_POS = new THREE.Vector3(0, 0.28, 2.15);

/**
 * Pulls the camera back on narrow portrait viewports so Vanshika, her pedestal,
 * the Gift Box, and Capricorn stay framed without horizontal clipping.
 */
function getUniverseFraming(width, height) {
  const aspect = height > 0 ? width / height : 1;
  if (aspect >= 1) {
    return {
      cameraPos: new THREE.Vector3(0, 2.35, 6.8),
      targetPos: new THREE.Vector3(0, 1.05, 0),
    };
  }
  const t = THREE.MathUtils.clamp((1 - aspect) / 0.56, 0, 1);
  return {
    cameraPos: new THREE.Vector3(
      0,
      THREE.MathUtils.lerp(2.35, 2.65, t),
      THREE.MathUtils.lerp(6.8, 9.8, t)
    ),
    targetPos: new THREE.Vector3(0, THREE.MathUtils.lerp(1.05, 0.95, t), 0),
  };
}

export function UniverseCanvas({
  config,
  isGiftOpen,
  isWishMode,
  showBouquet = false,
  isBackdropDimmed = false,
  candlesLit,
  isCakeSliced,
  storyIndex = -1,
  blowLevel,
  fireworksNonce,
  wishText,
  onSelectMemory,
  onSelectCapsule,
  onSelectZodiac,
  onSelectDateJar,
  onToggleGift,
  onAvatarTap,
  onModelProgress,
  onRegisterSnap,
}) {
  const mountRef = useRef(null);

  // Live prop refs so the Three.js animation loop reads latest state without recreating the scene
  const stateRef = useRef({
    isGiftOpen,
    isWishMode,
    showBouquet,
    isBackdropDimmed,
    candlesLit,
    isCakeSliced,
    storyIndex,
    blowLevel,
    wishText,
    onSelectMemory,
    onSelectCapsule,
    onSelectZodiac,
    onSelectDateJar,
    onToggleGift,
    onAvatarTap,
    onModelProgress,
    onRegisterSnap,
  });
  const registerSnapRef = useRef(onRegisterSnap);
  useEffect(() => {
    registerSnapRef.current = onRegisterSnap;
  }, [onRegisterSnap]);

  useEffect(() => {
    stateRef.current = {
      isGiftOpen,
      isWishMode,
      showBouquet,
      isBackdropDimmed,
      candlesLit,
      isCakeSliced,
      storyIndex,
      blowLevel,
      wishText,
      onSelectMemory,
      onSelectCapsule,
      onSelectZodiac,
      onSelectDateJar,
      onToggleGift,
      onAvatarTap,
      onModelProgress,
    };
  }, [
    isGiftOpen,
    isWishMode,
    showBouquet,
    isBackdropDimmed,
    candlesLit,
    isCakeSliced,
    storyIndex,
    blowLevel,
    wishText,
    onSelectMemory,
    onSelectCapsule,
    onSelectZodiac,
    onSelectDateJar,
    onToggleGift,
    onAvatarTap,
    onModelProgress,
  ]);

  const sceneApiRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090717');
    scene.fog = new THREE.FogExp2('#090717', 0.024);

    const initialFraming = getUniverseFraming(width, height);
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 120);
    camera.position.copy(initialFraming.cameraPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // PMREM Environment reflections for glossy frosting, crystal orbs, and gold trim
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.28;

    // Post-processing pipeline with selective bloom for flames, stars & lanterns
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.22,
      0.35,
      0.96
    );
    const outputPass = new OutputPass();
    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.1;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.target.copy(initialFraming.targetPos);

    // Romantic multi-point lighting with soft shadows
    const ambient = new THREE.AmbientLight('#c4b5fd', 0.58);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff1e6', 1.28);
    keyLight.position.set(3.6, 6.4, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#f472b6', 2.4, 16);
    rimLight.position.set(-3.5, 3, -2.5);
    scene.add(rimLight);

    const goldLight = new THREE.PointLight('#fbbf24', 1.65, 14);
    goldLight.position.set(3, 1.8, 2.5);
    scene.add(goldLight);

    // Build 3D objects
    const nebula = createNebulaBackdrop();
    const starfield = createStarfield(config.zodiac);
    const atmosphere = createRomanticAtmosphere();
    const avatar = createAvatarRig(config, (pct) => {
      stateRef.current.onModelProgress?.(pct);
    });
    const memories = createMemoryOrbit(config.memories);
    const giftSystem = createGiftBoxAndCapsules(config.giftCapsules);
    const dateJar = createDateNightJar();
    const bouquet = createBirthdayBouquet();
    const cake = createBirthdayCake(config.herName);
    const fx = createCelebrationFX();

    scene.add(nebula.group);
    scene.add(starfield.group);
    scene.add(atmosphere.group);
    scene.add(avatar.group);
    scene.add(memories.group);
    scene.add(giftSystem.group);
    scene.add(dateJar.group);
    scene.add(bouquet.group);
    scene.add(cake.group);
    scene.add(fx.group);

    sceneApiRef.current = { avatar, giftSystem, dateJar, bouquet, cake, fx, atmosphere };

    const captureSkyDataUrl = () => {
      composer.render();
      const source = renderer.domElement;
      const preview = document.createElement('canvas');
      const scale = Math.min(1, 960 / Math.max(source.width, source.height));
      preview.width = Math.max(1, Math.round(source.width * scale));
      preview.height = Math.max(1, Math.round(source.height * scale));
      const context = preview.getContext('2d');
      context?.drawImage(source, 0, 0, preview.width, preview.height);
      return {
        dataUrl: source.toDataURL('image/png'),
        scrapbookSky: context ? preview.toDataURL('image/jpeg', 0.86) : '',
      };
    };
    registerSnapRef.current?.(captureSkyDataUrl);

    // Pointer tracking + raycasting
    const pointerNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let hoveredType = null;

    // Smooth camera transition state (yields immediately if user starts orbiting)
    let cameraGoalPos = initialFraming.cameraPos.clone();
    let targetGoalPos = initialFraming.targetPos.clone();
    let isCameraLerping = false;

    const cancelCameraLerp = () => {
      isCameraLerping = false;
    };
    controls.addEventListener('start', cancelCameraLerp);

    const isTreeVisible = (obj) => {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    };

    const getInteractiveHit = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      return (
        hits.find((h) => h.object?.userData?.interactiveType && isTreeVisible(h.object)) || null
      );
    };

    const handlePointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      const hit = getInteractiveHit(e.clientX, e.clientY);
      hoveredType = hit?.object?.userData?.interactiveType || null;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const handlePointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    let avatarTapCount = 0;

    // Defer modal triggers past the current pointerup/click cycle so closedby="any" never immediately dismisses the dialog
    const handlePointerUp = (e) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 14) return; // Ignore orbit drags

      const hit = getInteractiveHit(e.clientX, e.clientY);
      if (!hit) return;

      const { interactiveType, payload } = hit.object.userData;
      if (interactiveType === 'memory') {
        setTimeout(() => stateRef.current.onSelectMemory?.(payload), 0);
      } else if (interactiveType === 'capsule') {
        setTimeout(() => stateRef.current.onSelectCapsule?.(payload), 0);
      } else if (interactiveType === 'zodiac') {
        setTimeout(() => stateRef.current.onSelectZodiac?.(payload), 0);
      } else if (interactiveType === 'datejar') {
        dateJar.triggerShake();
        atmosphere.boostBurst();
        setTimeout(() => stateRef.current.onSelectDateJar?.(), 0);
      } else if (interactiveType === 'giftbox') {
        stateRef.current.onToggleGift?.();
      } else if (interactiveType === 'avatar') {
        avatarTapCount += 1;
        if (avatarTapCount % 2 === 0) {
          avatar.triggerTwirl?.();
        } else {
          avatar.triggerWave();
        }
        fx.spawnHearts();
        atmosphere.boostBurst();
        stateRef.current.onAvatarTap?.();
      }
    };

    const handlePointerLeave = () => {
      hoveredType = null;
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);

      if (!stateRef.current.isWishMode && stateRef.current.storyIndex < 0) {
        const framing = getUniverseFraming(w, h);
        cameraGoalPos.copy(framing.cameraPos);
        targetGoalPos.copy(framing.targetPos);
        if (!isCameraLerping) {
          camera.position.copy(framing.cameraPos);
          controls.target.copy(framing.targetPos);
        }
      }
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let prev = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let wasWishMode = false;
    let prevStoryIndex = -1;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const s = stateRef.current;
      const reduceMotion = motionPreference.matches;
      controls.enableDamping = !reduceMotion;

      // Smoothly transition camera & ambient candlelight when switching into Make a Wish or Story Tour mode
      if (s.isWishMode !== wasWishMode) {
        wasWishMode = s.isWishMode;
        if (s.isWishMode) {
          cameraGoalPos = WISH_CAMERA_POS.clone();
          targetGoalPos = WISH_TARGET_POS.clone();
          if (container.clientWidth < 640) {
            cameraGoalPos.z += 0.8;
            targetGoalPos.y -= 0.45;
          }
        } else {
          const framing = getUniverseFraming(
            container.clientWidth || window.innerWidth,
            container.clientHeight || window.innerHeight
          );
          cameraGoalPos = framing.cameraPos.clone();
          targetGoalPos = framing.targetPos.clone();
        }
        isCameraLerping = true;
      } else if (!s.isWishMode && s.storyIndex !== prevStoryIndex) {
        prevStoryIndex = s.storyIndex;
        if (s.storyIndex >= 0) {
          const itemPos = memories.getItemPosition?.(s.storyIndex);
          if (itemPos) {
            const outward = new THREE.Vector3(itemPos.x, 0, itemPos.z);
            const dist = outward.length() || 1;
            outward.normalize();
            targetGoalPos = itemPos.clone().add(new THREE.Vector3(0, -0.18, 0));
            cameraGoalPos = outward.multiplyScalar(dist + 2.3);
            cameraGoalPos.y = itemPos.y + 0.14;
            isCameraLerping = true;
          }
        } else {
          const framing = getUniverseFraming(
            container.clientWidth || window.innerWidth,
            container.clientHeight || window.innerHeight
          );
          cameraGoalPos = framing.cameraPos.clone();
          targetGoalPos = framing.targetPos.clone();
          isCameraLerping = true;
        }
      }

      if (isCameraLerping) {
        const lerpAlpha = reduceMotion ? 1 : 1 - Math.exp(-dt * 4.5);
        camera.position.lerp(cameraGoalPos, lerpAlpha);
        controls.target.lerp(targetGoalPos, lerpAlpha);
        if (
          camera.position.distanceTo(cameraGoalPos) < 0.015 &&
          controls.target.distanceTo(targetGoalPos) < 0.015
        ) {
          camera.position.copy(cameraGoalPos);
          controls.target.copy(targetGoalPos);
          isCameraLerping = false;
        }
      }

      // Gently dim ambient & env light in Wish Mode so the candle flames glow warmly on the cake
      const ambientTarget = s.isWishMode ? 0.26 : 0.58;
      const envTarget = s.isWishMode ? 0.2 : 0.28;
      ambient.intensity = THREE.MathUtils.lerp(ambient.intensity, ambientTarget, dt * 3.5);
      scene.environmentIntensity = THREE.MathUtils.lerp(
        scene.environmentIntensity,
        envTarget,
        dt * 3.5
      );

      giftSystem.setOpen(s.isGiftOpen);
      cake.setVisible(s.isWishMode);
      cake.setLit(s.candlesLit);
      cake.setSliced?.(Boolean(s.isCakeSliced));
      bouquet.setVisible(Boolean(s.showBouquet));

      // Keep stage clutter-free on home view; show Polaroids only during Guided Story Tour
      const showMainProps = !s.isBackdropDimmed;
      const isTourActive = !s.isWishMode && s.storyIndex >= 0;
      giftSystem.group.visible = showMainProps && !s.isWishMode;
      dateJar.group.visible = false;
      memories.group.visible = isTourActive;
      avatar.group.visible = !s.isBackdropDimmed;

      const pauseOrbit =
        hoveredType === 'memory' || hoveredType === 'capsule' || s.storyIndex >= 0;
      if (!reduceMotion) {
        nebula.update(dt, elapsed);
        starfield.update(dt, elapsed);
        atmosphere.update(dt, elapsed);
        avatar.update(dt, elapsed, pointerNdc);
      }
      memories.update(dt, elapsed, camera.position, pauseOrbit, s.isWishMode || s.isBackdropDimmed);
      giftSystem.update(dt, elapsed, pauseOrbit);
      dateJar.update(dt, elapsed);
      bouquet.update(dt, elapsed);
      cake.update(dt, elapsed, s.blowLevel);
      fx.update(dt, elapsed);

      controls.update();
      composer.render();
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      registerSnapRef.current?.(null);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', cancelCameraLerp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();
      composer.dispose();
      envRenderTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config]);

  useEffect(() => {
    if (fireworksNonce > 0 && sceneApiRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sceneApiRef.current.fx.spawnFireworks(stateRef.current.wishText);
      sceneApiRef.current.avatar.triggerCelebrate?.();
      sceneApiRef.current.atmosphere?.boostBurst();
    }
  }, [fireworksNonce]);

  useEffect(() => {
    if (isCakeSliced && sceneApiRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sceneApiRef.current.fx.spawnCakeSparklers?.();
      sceneApiRef.current.atmosphere?.boostBurst();
    }
  }, [isCakeSliced]);

  return (
    <div
      ref={mountRef}
      className="universe-canvas"
      aria-label="Interactive 3D birthday universe scene"
    />
  );
}

export default UniverseCanvas;
