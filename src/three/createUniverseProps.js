import * as THREE from 'three';

/**
 * Generates a soft circular glow sprite texture on an offscreen canvas.
 */
function createGlowTexture(innerColor = '#ffffff', outerColor = 'rgba(255,255,255,0)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Draws a cute Polaroid-style canvas texture for orbiting 3D Memory Stars.
 */
function createPolaroidTexture(memory) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  // Cream polaroid border
  ctx.fillStyle = '#fff9f5';
  ctx.fillRect(0, 0, 256, 300);

  // Gradient inner artwork
  const grad = ctx.createLinearGradient(18, 18, 238, 224);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.5, memory.accent || '#f472b6');
  grad.addColorStop(1, '#312e81');
  ctx.fillStyle = grad;
  ctx.fillRect(18, 18, 220, 208);

  // Emoji centerpiece
  ctx.font = '72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(memory.emoji || '✨', 128, 122);

  // Handwritten label
  ctx.fillStyle = '#3b2435';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(memory.date || 'Memory', 128, 258);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Concept A: Deep cosmic starfield & swirling rose-gold nebula dust.
 */
export function createStarfield() {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#fff5fb', 'rgba(255, 180, 220, 0)');

  const count = 1100;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color('#fff5f8'),
    new THREE.Color('#ffd6a5'),
    new THREE.Color('#fbcfe8'),
    new THREE.Color('#c4b5fd'),
  ];

  for (let i = 0; i < count; i++) {
    const r = 10 + Math.random() * 28;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.72 + 1.5;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.24,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(geo, mat);
  group.add(stars);

  return {
    group,
    update(dt) {
      stars.rotation.y += dt * 0.018;
    },
  };
}

/**
 * Concept A: Orbiting 3D Polaroid Memory Stars.
 */
export function createMemoryOrbit(memories) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffd9ec', 'rgba(255, 140, 195, 0)');
  const items = [];

  memories.forEach((memory, idx) => {
    const holder = new THREE.Group();
    const angle = (idx / memories.length) * Math.PI * 2;
    const radius = 3.35 + (idx % 2) * 0.45;
    const yBase = 1.15 + Math.sin(idx * 1.9) * 0.55;

    // 3D Polaroid card
    const cardMat = new THREE.MeshStandardMaterial({
      map: createPolaroidTexture(memory),
      roughness: 0.35,
      metalness: 0.05,
    });
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.03), cardMat);
    card.userData = { interactiveType: 'memory', payload: memory };
    holder.add(card);

    // Glowing star badge on top corner
    const starMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: memory.accent || '#fde68a' })
    );
    starMesh.position.set(0.3, 0.38, 0.05);
    starMesh.userData = { interactiveType: 'memory', payload: memory };
    holder.add(starMesh);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: memory.accent || '#f9a8d4',
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      })
    );
    halo.scale.set(1.2, 1.2, 1);
    halo.position.z = -0.05;
    halo.userData = { interactiveType: 'memory', payload: memory };
    holder.add(halo);

    // Generous invisible hit target so moving Polaroids are effortless to tap/click
    const hitPlane = new THREE.Mesh(
      new THREE.BoxGeometry(0.98, 1.12, 0.28),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitPlane.userData = { interactiveType: 'memory', payload: memory };
    holder.add(hitPlane);

    group.add(holder);
    items.push({ holder, starMesh, angle, radius, yBase, idx });
  });

  let orbitTime = 0;

  return {
    group,
    update(dt, elapsed, cameraPos, pauseOrbit = false) {
      if (!pauseOrbit) {
        orbitTime += dt;
      }
      for (const item of items) {
        const a = item.angle + orbitTime * 0.14;
        item.holder.position.set(
          Math.cos(a) * item.radius,
          item.yBase + Math.sin(elapsed * 1.4 + item.idx) * 0.14,
          Math.sin(a) * item.radius
        );
        item.holder.lookAt(cameraPos.x, item.holder.position.y, cameraPos.z);
        item.starMesh.rotation.y = elapsed * 1.6;
      }
    },
  };
}

/**
 * Concept C: Interactive 3D Gift Box that opens to release glowing Reason / Coupon Orbs!
 */
export function createGiftBoxAndCapsules(capsules) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffffff', 'rgba(255,255,255,0)');

  // --- Gift Box positioned beside the moon pedestal ---
  const boxRoot = new THREE.Group();
  boxRoot.position.set(2.05, 0.15, 0.95);
  boxRoot.rotation.y = -0.45;

  const velvetMat = new THREE.MeshStandardMaterial({
    color: '#be185d',
    roughness: 0.45,
    metalness: 0.15,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: '#fcd34d',
    emissive: '#d97706',
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.75,
  });

  const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.9), velvetMat);
  baseMesh.position.y = 0.325;
  baseMesh.userData = { interactiveType: 'giftbox' };
  boxRoot.add(baseMesh);

  // Cross ribbons on base
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.93, 0.66, 0.14), ribbonMat);
  rib1.position.y = 0.325;
  rib1.userData = { interactiveType: 'giftbox' };
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.66, 0.93), ribbonMat);
  rib2.position.y = 0.325;
  rib2.userData = { interactiveType: 'giftbox' };
  boxRoot.add(rib1, rib2);

  // Hinged lid pivot at back edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.66, -0.46);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.98), velvetMat);
  lidMesh.position.set(0, 0.08, 0.46);
  lidMesh.userData = { interactiveType: 'giftbox' };
  lidPivot.add(lidMesh);

  // Gold bow loops on top of lid
  const bowLeft = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 10, 24), ribbonMat);
  bowLeft.position.set(-0.15, 0.24, 0.46);
  bowLeft.rotation.y = 0.4;
  bowLeft.userData = { interactiveType: 'giftbox' };
  const bowRight = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 10, 24), ribbonMat);
  bowRight.position.set(0.15, 0.24, 0.46);
  bowRight.rotation.y = -0.4;
  bowRight.userData = { interactiveType: 'giftbox' };
  lidPivot.add(bowLeft, bowRight);

  boxRoot.add(lidPivot);
  group.add(boxRoot);

  // --- Floating Reason/Coupon Orbs released from box ---
  const orbsGroup = new THREE.Group();
  const orbItems = [];
  capsules.forEach((cap, idx) => {
    const holder = new THREE.Group();
    const orbMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.22, 2),
      new THREE.MeshStandardMaterial({
        color: cap.color || '#f472b6',
        emissive: cap.color || '#f472b6',
        emissiveIntensity: 0.48,
        roughness: 0.18,
        metalness: 0.35,
      })
    );
    orbMesh.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(orbMesh);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.015, 8, 32),
      new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.7 })
    );
    ring.rotation.x = Math.PI / 2.5;
    ring.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(ring);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: cap.color || '#f472b6',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      })
    );
    sprite.scale.set(0.95, 0.95, 1);
    sprite.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(sprite);

    // Generous invisible hit sphere for easy clicking/tapping on orbiting orbs
    const hitSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitSphere.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(hitSphere);

    holder.position.copy(boxRoot.position).add(new THREE.Vector3(0, 0.4, 0));
    holder.scale.setScalar(0.001);
    holder.visible = false;
    orbsGroup.add(holder);

    orbItems.push({
      holder,
      ring,
      idx,
      angle: (idx / capsules.length) * Math.PI * 2 + 0.4,
      radius: 2.3 + (idx % 2) * 0.55,
      yBase: 1.9 + Math.cos(idx * 1.4) * 0.5,
    });
  });
  group.add(orbsGroup);

  let isOpen = false;
  let openProgress = 0;
  let orbitTime = 0;

  return {
    group,
    setOpen(open) {
      isOpen = open;
    },
    update(dt, elapsed, pauseOrbit = false) {
      const target = isOpen ? 1 : 0;
      openProgress = THREE.MathUtils.lerp(openProgress, target, dt * 4);
      if (!pauseOrbit) {
        orbitTime += dt;
      }

      lidPivot.rotation.x = -openProgress * 1.95;
      boxRoot.position.y = 0.15 + Math.sin(elapsed * 2) * 0.03;

      for (const orb of orbItems) {
        const scale = Math.max(0.001, openProgress);
        orb.holder.scale.setScalar(scale);
        orb.holder.visible = openProgress > 0.02;

        const a = orb.angle - orbitTime * 0.2;
        const targetPos = new THREE.Vector3(
          Math.cos(a) * orb.radius,
          orb.yBase + Math.sin(elapsed * 1.8 + orb.idx) * 0.16,
          Math.sin(a) * orb.radius
        );
        const startPos = boxRoot.position.clone().add(new THREE.Vector3(0, 0.45, 0));
        orb.holder.position.lerpVectors(startPos, targetPos, openProgress);
        orb.ring.rotation.z = elapsed * 1.3 + orb.idx;
      }
    },
  };
}

/**
 * Interactive 3D Birthday Cake with flickering candles that extinguish on mic blow!
 */
export function createBirthdayCake() {
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0, -0.35, 2.35);
  cakeGroup.scale.setScalar(0.001);
  cakeGroup.visible = false;

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.05, 0.9, 0.08, 36),
    new THREE.MeshStandardMaterial({ color: '#fde68a', metalness: 0.6, roughness: 0.25 })
  );
  cakeGroup.add(plate);

  const spongeMat = new THREE.MeshStandardMaterial({ color: '#fbcfe8', roughness: 0.5 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff1f2', roughness: 0.35 });
  const berryMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.25 });

  // Bottom tier
  const bottomTier = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 0.42, 32), spongeMat);
  bottomTier.position.y = 0.25;
  cakeGroup.add(bottomTier);

  // Top tier
  const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.54, 0.34, 32), creamMat);
  topTier.position.y = 0.62;
  cakeGroup.add(topTier);

  // Piped pearls around top edge
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), i % 2 === 0 ? berryMat : creamMat);
    pearl.position.set(Math.cos(a) * 0.5, 0.79, Math.sin(a) * 0.5);
    cakeGroup.add(pearl);
  }

  // 5 flickering candles
  const glowTex = createGlowTexture('#fef08a', 'rgba(251, 146, 60, 0)');
  const candles = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.26;
    const cx = i === 0 ? 0 : Math.cos(a) * r;
    const cz = i === 0 ? 0 : Math.sin(a) * r;

    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.3, 12),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#f472b6' : '#fef3c7' })
    );
    stick.position.set(cx, 0.94, cz);
    cakeGroup.add(stick);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.042, 0.13, 10),
      new THREE.MeshBasicMaterial({ color: '#fde047' })
    );
    flame.position.set(cx, 1.15, cz);
    cakeGroup.add(flame);

    const flameHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#fb923c',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    flameHalo.scale.set(0.35, 0.35, 1);
    flameHalo.position.set(cx, 1.16, cz);
    cakeGroup.add(flameHalo);

    candles.push({ flame, flameHalo, baseX: cx, baseZ: cz, offset: i * 1.7 });
  }

  const cakeLight = new THREE.PointLight('#fb923c', 1.8, 5);
  cakeLight.position.set(0, 1.35, 0);
  cakeGroup.add(cakeLight);

  let visibleTarget = false;
  let showProgress = 0;
  let lit = true;

  return {
    group: cakeGroup,
    setVisible(vis) {
      visibleTarget = vis;
      if (vis) cakeGroup.visible = true;
    },
    setLit(isLit) {
      lit = isLit;
    },
    update(dt, elapsed, blowLevel = 0) {
      showProgress = THREE.MathUtils.lerp(showProgress, visibleTarget ? 1 : 0, dt * 5);
      cakeGroup.scale.setScalar(Math.max(0.001, showProgress));
      if (!visibleTarget && showProgress < 0.02) {
        cakeGroup.visible = false;
      }

      const windTilt = (blowLevel / 100) * 0.75;
      cakeLight.intensity = lit ? 1.5 + Math.sin(elapsed * 16) * 0.25 : 0;

      for (const c of candles) {
        c.flame.visible = lit;
        c.flameHalo.visible = lit;
        if (lit) {
          const flicker = 0.88 + Math.sin(elapsed * 18 + c.offset) * 0.15;
          const shrink = Math.max(0.35, 1 - (blowLevel / 100) * 0.5);
          c.flame.scale.set(shrink, flicker * shrink, shrink);
          c.flame.rotation.z = windTilt + Math.sin(elapsed * 24 + c.offset) * 0.12;
          c.flameHalo.material.opacity = 0.75 * shrink;
        }
      }
    },
  };
}

/**
 * Particle bursts (3D hearts when clicking avatar, fireworks & floating wish lanterns when candles blown!).
 */
export function createCelebrationFX() {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffffff', 'rgba(255,255,255,0)');
  const particles = [];
  const lanterns = [];

  const spawnBurst = (origin, colors, count = 48, speed = 3.2) => {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: colors[i % colors.length],
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const size = 0.12 + Math.random() * 0.16;
      sprite.scale.set(size, size, 1);

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const v = (0.4 + Math.random() * 0.8) * speed;
      const vel = new THREE.Vector3(
        v * Math.sin(phi) * Math.cos(theta),
        Math.abs(v * Math.cos(phi)) + 0.8,
        v * Math.sin(phi) * Math.sin(theta)
      );

      group.add(sprite);
      particles.push({ sprite, vel, life: 1.5 + Math.random() * 0.8, maxLife: 2.1 });
    }
  };

  const spawnWishLanterns = (count = 8) => {
    for (let i = 0; i < count; i++) {
      const lantern = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.13, 0.34, 12),
        new THREE.MeshBasicMaterial({ color: '#fde68a' })
      );
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#fb923c',
          transparent: true,
          opacity: 0.75,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.scale.set(0.9, 0.9, 1);
      lantern.add(body, halo);
      lantern.position.set(
        (Math.random() - 0.5) * 4.5,
        0.5 + Math.random() * 0.6,
        (Math.random() - 0.5) * 2.5
      );
      group.add(lantern);
      lanterns.push({
        mesh: lantern,
        speed: 0.45 + Math.random() * 0.35,
        swayOffset: Math.random() * Math.PI * 2,
        life: 12,
      });
    }
  };

  return {
    group,
    spawnHearts() {
      spawnBurst(new THREE.Vector3(0, 1.85, 0.2), ['#fb7185', '#f472b6', '#fde68a'], 24, 1.8);
    },
    spawnFireworks() {
      spawnBurst(new THREE.Vector3(0, 1.4, 1.8), ['#fde047', '#f472b6', '#a78bfa', '#38bdf8'], 90, 4.2);
      spawnBurst(new THREE.Vector3(-1.8, 2.8, 0), ['#fb7185', '#fcd34d', '#6ee7b7'], 60, 3.6);
      spawnBurst(new THREE.Vector3(1.8, 2.9, 0), ['#c084fc', '#f9a8d4', '#fde68a'], 60, 3.6);
      spawnWishLanterns(10);
    },
    update(dt, elapsed) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vel.y -= dt * 1.8; // soft gravity
        p.sprite.position.addScaledVector(p.vel, dt);
        p.sprite.material.opacity = Math.max(0, p.life / p.maxLife);
        if (p.life <= 0) {
          group.remove(p.sprite);
          p.sprite.material.dispose();
          particles.splice(i, 1);
        }
      }

      for (let i = lanterns.length - 1; i >= 0; i--) {
        const l = lanterns[i];
        l.life -= dt;
        l.mesh.position.y += l.speed * dt;
        l.mesh.position.x += Math.sin(elapsed * 1.2 + l.swayOffset) * 0.18 * dt;
        if (l.life <= 0) {
          group.remove(l.mesh);
          lanterns.splice(i, 1);
        }
      }
    },
  };
}
