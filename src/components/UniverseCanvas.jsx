import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createAvatarRig } from '../three/createAvatar';
import {
  createBirthdayCake,
  createCelebrationFX,
  createGiftBoxAndCapsules,
  createMemoryOrbit,
  createStarfield,
} from '../three/createUniverseProps';

export function UniverseCanvas({
  config,
  isGiftOpen,
  isWishMode,
  candlesLit,
  blowLevel,
  fireworksNonce,
  onSelectMemory,
  onSelectCapsule,
  onToggleGift,
  onAvatarTap,
}) {
  const mountRef = useRef(null);

  // Live prop refs so the Three.js animation loop reads latest state without recreating the scene
  const stateRef = useRef({
    isGiftOpen,
    isWishMode,
    candlesLit,
    blowLevel,
    onSelectMemory,
    onSelectCapsule,
    onToggleGift,
    onAvatarTap,
  });
  useEffect(() => {
    stateRef.current = {
      isGiftOpen,
      isWishMode,
      candlesLit,
      blowLevel,
      onSelectMemory,
      onSelectCapsule,
      onToggleGift,
      onAvatarTap,
    };
  }, [
    isGiftOpen,
    isWishMode,
    candlesLit,
    blowLevel,
    onSelectMemory,
    onSelectCapsule,
    onToggleGift,
    onAvatarTap,
  ]);

  const sceneApiRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#090717', 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 2.35, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.58;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.target.set(0, 1.05, 0);

    // Romantic multi-point lighting
    const ambient = new THREE.AmbientLight('#c4b5fd', 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff1e6', 1.8);
    keyLight.position.set(3.5, 6, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#f472b6', 2.4, 16);
    rimLight.position.set(-3.5, 3, -2.5);
    scene.add(rimLight);

    const goldLight = new THREE.PointLight('#fbbf24', 1.7, 14);
    goldLight.position.set(3, 1.8, 2.5);
    scene.add(goldLight);

    // Build 3D objects
    const starfield = createStarfield();
    const avatar = createAvatarRig(config);
    const memories = createMemoryOrbit(config.memories);
    const giftSystem = createGiftBoxAndCapsules(config.giftCapsules);
    const cake = createBirthdayCake();
    const fx = createCelebrationFX();

    scene.add(starfield.group);
    scene.add(avatar.group);
    scene.add(memories.group);
    scene.add(giftSystem.group);
    scene.add(cake.group);
    scene.add(fx.group);

    sceneApiRef.current = { avatar, giftSystem, cake, fx };

    // Pointer tracking + raycasting
    const pointerNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let pointerDownPos = { x: 0, y: 0 };
    let hoveredType = null;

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
      } else if (interactiveType === 'giftbox') {
        stateRef.current.onToggleGift?.();
      } else if (interactiveType === 'avatar') {
        avatar.triggerWave();
        fx.spawnHearts();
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
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let prev = performance.now();
    let elapsed = 0;
    let rafId = 0;
    let wasWishMode = false;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const s = stateRef.current;

      // Smoothly transition camera target when switching into Make a Wish mode
      if (s.isWishMode !== wasWishMode) {
        wasWishMode = s.isWishMode;
        if (s.isWishMode) {
          controls.target.set(0, 0.5, 1.9);
          camera.position.set(0, 1.55, 5.1);
        } else {
          controls.target.set(0, 1.05, 0);
          camera.position.set(0, 2.35, 6.8);
        }
      }

      giftSystem.setOpen(s.isGiftOpen);
      cake.setVisible(s.isWishMode);
      cake.setLit(s.candlesLit);

      const pauseOrbit = hoveredType === 'memory' || hoveredType === 'capsule';
      starfield.update(dt);
      avatar.update(dt, elapsed, pointerNdc);
      memories.update(dt, elapsed, camera.position, pauseOrbit);
      giftSystem.update(dt, elapsed, pauseOrbit);
      cake.update(dt, elapsed, s.blowLevel);
      fx.update(dt, elapsed);

      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [config]);

  useEffect(() => {
    if (fireworksNonce > 0 && sceneApiRef.current) {
      sceneApiRef.current.fx.spawnFireworks();
      sceneApiRef.current.avatar.triggerWave();
    }
  }, [fireworksNonce]);

  return (
    <div
      ref={mountRef}
      className="universe-canvas"
      aria-label="Interactive 3D birthday universe scene"
    />
  );
}
