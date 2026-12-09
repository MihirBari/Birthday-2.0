import * as THREE from 'three';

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
  return new THREE.CanvasTexture(canvas);
}

function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function createStarShape(outerR = 0.11, innerR = 0.048, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createHeartShape(scale = 0.14) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.8 * scale);
  shape.bezierCurveTo(1.2 * scale, -0.1 * scale, 1.3 * scale, 1.0 * scale, 0.55 * scale, 1.0 * scale);
  shape.bezierCurveTo(0.2 * scale, 1.0 * scale, 0, 0.72 * scale, 0, 0.52 * scale);
  shape.bezierCurveTo(0, 0.72 * scale, -0.2 * scale, 1.0 * scale, -0.55 * scale, 1.0 * scale);
  shape.bezierCurveTo(-1.3 * scale, 1.0 * scale, -1.2 * scale, -0.1 * scale, 0, -0.8 * scale);
  return shape;
}

function createCandleStripeTexture(baseColor, stripeColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = stripeColor;
  ctx.lineWidth = 8;
  for (let i = -64; i < 128; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 64, 64);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolaroidTexture(memory) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff9f5';
  ctx.fillRect(0, 0, 256, 300);

  const grad = ctx.createLinearGradient(18, 18, 238, 224);
  grad.addColorStop(0, '#1e1b4b');
  grad.addColorStop(0.5, memory.accent || '#f472b6');
  grad.addColorStop(1, '#312e81');
  ctx.fillStyle = grad;
  ctx.fillRect(18, 18, 220, 208);

  // Subtle decorative inner border
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 208, 196);

  ctx.font = '72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(memory.emoji || '✨', 128, 122);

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

  const count = 1200;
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
 * Concept A: Orbiting 3D Polaroid Memory Stars with carved gold star gems.
 */
export function createMemoryOrbit(memories) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffd9ec', 'rgba(255, 140, 195, 0)');
  const items = [];

  const starBadgeGeo = new THREE.ExtrudeGeometry(createStarShape(0.11, 0.048, 5), {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  starBadgeGeo.center();

  memories.forEach((memory, idx) => {
    const holder = new THREE.Group();
    const angle = (idx / memories.length) * Math.PI * 2;
    const radius = 3.35 + (idx % 2) * 0.45;
    const yBase = 1.15 + Math.sin(idx * 1.9) * 0.55;

    // Gold backing frame + Polaroid front
    const backFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.73, 0.87, 0.024),
      new THREE.MeshStandardMaterial({ color: '#fde68a', metalness: 0.65, roughness: 0.25 })
    );
    backFrame.position.z = -0.012;
    backFrame.userData = { interactiveType: 'memory', payload: memory };
    holder.add(backFrame);

    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.82, 0.026),
      new THREE.MeshStandardMaterial({
        map: createPolaroidTexture(memory),
        roughness: 0.28,
        metalness: 0.05,
      })
    );
    card.userData = { interactiveType: 'memory', payload: memory };
    holder.add(card);

    // Sculpted 5-point glowing star badge
    const starMesh = new THREE.Mesh(
      starBadgeGeo,
      new THREE.MeshStandardMaterial({
        color: memory.accent || '#fde68a',
        emissive: memory.accent || '#f59e0b',
        emissiveIntensity: 0.5,
        metalness: 0.65,
        roughness: 0.2,
      })
    );
    starMesh.position.set(0.31, 0.39, 0.045);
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
    halo.scale.set(1.25, 1.25, 1);
    halo.position.z = -0.05;
    halo.userData = { interactiveType: 'memory', payload: memory };
    holder.add(halo);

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
 * Concept C: Luxury beveled 3D Gift Box with 4-loop satin bow, inner glow,
 * and floating crystal-bubble treasure gifts (hearts & star charms)!
 */
export function createGiftBoxAndCapsules(capsules) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffffff', 'rgba(255,255,255,0)');

  const boxRoot = new THREE.Group();
  boxRoot.position.set(2.05, 0.15, 0.95);
  boxRoot.rotation.y = -0.45;

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: '#be185d',
    roughness: 0.38,
    metalness: 0.12,
    sheen: 0.85,
    sheenColor: new THREE.Color('#f9a8d4'),
    clearcoat: 0.15,
  });
  const innerLiningMat = new THREE.MeshStandardMaterial({
    color: '#fff1f2',
    emissive: '#fbbf24',
    emissiveIntensity: 0.3,
    roughness: 0.4,
  });
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: '#fde047',
    emissive: '#d97706',
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.78,
    clearcoat: 0.6,
  });

  // Beveled rounded box body
  const bodyGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.92, 0.92, 0.1), {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  bodyGeo.rotateX(-Math.PI / 2);
  const baseMesh = new THREE.Mesh(bodyGeo, velvetMat);
  baseMesh.position.y = 0.02;
  baseMesh.userData = { interactiveType: 'giftbox' };
  boxRoot.add(baseMesh);

  // Satin gold inner rim & warm glow core inside box
  const innerRim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.84), innerLiningMat);
  innerRim.position.y = 0.65;
  innerRim.userData = { interactiveType: 'giftbox' };
  boxRoot.add(innerRim);

  const boxGlowLight = new THREE.PointLight('#fbbf24', 0, 4);
  boxGlowLight.position.set(0, 0.75, 0);
  boxRoot.add(boxGlowLight);

  const boxAura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#fde68a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    })
  );
  boxAura.scale.set(1.3, 1.3, 1);
  boxAura.position.y = 0.78;
  boxRoot.add(boxAura);

  // Embossed cross ribbons around box body
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.66, 0.15), ribbonMat);
  rib1.position.y = 0.34;
  rib1.userData = { interactiveType: 'giftbox' };
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.66, 1.0), ribbonMat);
  rib2.position.y = 0.34;
  rib2.userData = { interactiveType: 'giftbox' };
  boxRoot.add(rib1, rib2);

  // Hinged beveled lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.68, -0.5);

  const lidGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(1.02, 1.02, 0.11), {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  lidGeo.rotateX(-Math.PI / 2);
  const lidMesh = new THREE.Mesh(lidGeo, velvetMat);
  lidMesh.position.set(0, 0.01, 0.5);
  lidMesh.userData = { interactiveType: 'giftbox' };
  lidPivot.add(lidMesh);

  // Ribbons across lid
  const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.19, 0.15), ribbonMat);
  lidRib1.position.set(0, 0.09, 0.5);
  lidRib1.userData = { interactiveType: 'giftbox' };
  const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 1.09), ribbonMat);
  lidRib2.position.set(0, 0.09, 0.5);
  lidRib2.userData = { interactiveType: 'giftbox' };
  lidPivot.add(lidRib1, lidRib2);

  // Sculpted 4-loop satin bow + pearl center knot + flowing ribbon tails
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.22, 0.5);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.042, 12, 28), ribbonMat);
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * 0.15, 0.06, Math.sin(angle) * 0.15);
    loop.rotation.y = -angle;
    loop.rotation.x = 0.45;
    loop.scale.set(1.2, 0.72, 1);
    loop.userData = { interactiveType: 'giftbox' };
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), ribbonMat);
  knot.position.y = 0.05;
  knot.userData = { interactiveType: 'giftbox' };
  bowGroup.add(knot);

  // Flowing ribbon tails draped across lid
  const tailGeo = new THREE.BoxGeometry(0.11, 0.025, 0.36);
  const tail1 = new THREE.Mesh(tailGeo, ribbonMat);
  tail1.position.set(-0.12, -0.01, 0.22);
  tail1.rotation.y = -0.35;
  tail1.userData = { interactiveType: 'giftbox' };
  const tail2 = new THREE.Mesh(tailGeo, ribbonMat);
  tail2.position.set(0.12, -0.01, 0.22);
  tail2.rotation.y = 0.35;
  tail2.userData = { interactiveType: 'giftbox' };
  bowGroup.add(tail1, tail2);

  lidPivot.add(bowGroup);
  boxRoot.add(lidPivot);
  group.add(boxRoot);

  // --- Sculpted Gift Treasures inside Iridescent Crystal Bubbles ---
  const heartGeo = new THREE.ExtrudeGeometry(createHeartShape(0.14), {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  heartGeo.center();

  const charmStarGeo = new THREE.ExtrudeGeometry(createStarShape(0.16, 0.072, 5), {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  charmStarGeo.center();

  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.3,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    depthWrite: false,
  });

  const orbsGroup = new THREE.Group();
  const orbItems = [];
  capsules.forEach((cap, idx) => {
    const holder = new THREE.Group();
    const isCoupon = cap.kind === 'coupon';

    // Inner sculpted treasure charm (Star for Coupons, Heart for Reasons)
    const innerCharm = new THREE.Mesh(
      isCoupon ? charmStarGeo : heartGeo,
      new THREE.MeshPhysicalMaterial({
        color: cap.color || '#f472b6',
        emissive: cap.color || '#f472b6',
        emissiveIntensity: 0.52,
        roughness: 0.16,
        metalness: isCoupon ? 0.65 : 0.25,
        clearcoat: 0.7,
      })
    );
    innerCharm.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(innerCharm);

    // Crystal glass orb shell
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), bubbleMat);
    bubble.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(bubble);

    // Twin delicate gold orbital rings
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.016, 10, 36),
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.35,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    ring.rotation.x = Math.PI / 2.4;
    ring.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(ring);

    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: cap.color || '#f472b6',
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
      })
    );
    sprite.scale.set(1.05, 1.05, 1);
    sprite.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(sprite);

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
      innerCharm,
      ring,
      idx,
      angle: (idx / capsules.length) * Math.PI * 2 + 0.4,
      radius: 2.35 + (idx % 2) * 0.55,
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

      lidPivot.rotation.x = -openProgress * 1.98;
      boxRoot.position.y = 0.15 + Math.sin(elapsed * 2) * 0.03;
      boxGlowLight.intensity = openProgress * 2.2;
      boxAura.material.opacity = openProgress * 0.65;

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
        const startPos = boxRoot.position.clone().add(new THREE.Vector3(0, 0.5, 0));
        orb.holder.position.lerpVectors(startPos, targetPos, openProgress);
        orb.innerCharm.rotation.y = elapsed * 1.7 + orb.idx;
        orb.ring.rotation.z = elapsed * 1.2 + orb.idx;
      }
    },
  };
}

/**
 * Gourmet Two-Tier 3D Birthday Cake on a fluted gold pedestal stand,
 * with glossy frosting drips, strawberries, piped rosettes & spiral candles!
 */
export function createBirthdayCake() {
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0, -0.45, 2.35);
  cakeGroup.scale.setScalar(0.001);
  cakeGroup.visible = false;

  const goldStandMat = new THREE.MeshPhysicalMaterial({
    color: '#fde68a',
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 0.4,
  });

  // Fluted pedestal stand via LatheGeometry
  const standPoints = [
    new THREE.Vector2(0.58, 0.0),
    new THREE.Vector2(0.52, 0.05),
    new THREE.Vector2(0.18, 0.12),
    new THREE.Vector2(0.15, 0.28),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(1.06, 0.37),
    new THREE.Vector2(1.12, 0.42),
    new THREE.Vector2(1.05, 0.44),
    new THREE.Vector2(0.0, 0.42),
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(standPoints, 42), goldStandMat);
  cakeGroup.add(stand);

  const spongeMat = new THREE.MeshPhysicalMaterial({
    color: '#fbcfe8',
    roughness: 0.45,
    sheen: 0.4,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: '#fff5f7',
    roughness: 0.28,
    clearcoat: 0.2,
  });
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: '#f43f5e',
    emissive: '#881337',
    emissiveIntensity: 0.18,
    roughness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });
  const chocoGlazeMat = new THREE.MeshPhysicalMaterial({
    color: '#4c1d24',
    roughness: 0.14,
    clearcoat: 0.9,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.45 });

  // Bottom Tier + base pearl trim + glossy ganache drip ring
  const bottomTier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.82, 0.44, 40), spongeMat);
  bottomTier.position.y = 0.65;
  cakeGroup.add(bottomTier);

  const bottomTrim = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.042, 12, 42), creamMat);
  bottomTrim.rotation.x = Math.PI / 2;
  bottomTrim.position.y = 0.45;
  cakeGroup.add(bottomTrim);

  // Glossy chocolate-berry top cap & drips on bottom tier
  const bottomGlazeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.815, 0.815, 0.04, 40), chocoGlazeMat);
  bottomGlazeTop.position.y = 0.86;
  cakeGroup.add(bottomGlazeTop);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const len = 0.1 + (i % 3) * 0.065;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, len, 6, 8), chocoGlazeMat);
    drip.position.set(Math.cos(a) * 0.805, 0.85 - len * 0.55, Math.sin(a) * 0.805);
    cakeGroup.add(drip);
  }

  // Top Tier + piped cream border + strawberry glaze drips
  const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.36, 36), creamMat);
  topTier.position.y = 1.05;
  cakeGroup.add(topTier);

  const midTrim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 12, 36), creamMat);
  midTrim.rotation.x = Math.PI / 2;
  midTrim.position.y = 0.88;
  cakeGroup.add(midTrim);

  const topGlazeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.555, 0.038, 36), glazeMat);
  topGlazeCap.position.y = 1.22;
  cakeGroup.add(topGlazeCap);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15;
    const len = 0.08 + (i % 2) * 0.055;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, len, 6, 8), glazeMat);
    drip.position.set(Math.cos(a) * 0.545, 1.21 - len * 0.55, Math.sin(a) * 0.545);
    cakeGroup.add(drip);
  }

  // Sculpted strawberries & cream rosettes alternating around top rim
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rx = Math.cos(a) * 0.45;
    const rz = Math.sin(a) * 0.45;
    if (i % 2 === 0) {
      const berryGroup = new THREE.Group();
      const berry = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 12), glazeMat);
      berry.rotation.x = Math.PI;
      const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.025, 6), leafMat);
      leaves.position.y = 0.045;
      berryGroup.add(berry, leaves);
      berryGroup.position.set(rx, 1.28, rz);
      cakeGroup.add(berryGroup);
    } else {
      const rosette = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), creamMat);
      rosette.scale.set(1, 0.8, 1);
      rosette.position.set(rx, 1.26, rz);
      cakeGroup.add(rosette);
    }
  }

  // Gold pearls around bottom tier rim
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), goldStandMat);
    pearl.position.set(Math.cos(a) * 0.72, 0.89, Math.sin(a) * 0.72);
    cakeGroup.add(pearl);
  }

  // 5 Spiral-striped candles with teardrop flames
  const glowTex = createGlowTexture('#fef08a', 'rgba(251, 146, 60, 0)');
  const pinkCandleTex = createCandleStripeTexture('#f472b6', '#fff1f2');
  const goldCandleTex = createCandleStripeTexture('#fde68a', '#f472b6');

  const flamePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.038, 0.03),
    new THREE.Vector2(0.042, 0.065),
    new THREE.Vector2(0.022, 0.115),
    new THREE.Vector2(0.0, 0.15),
  ];
  const outerFlameGeo = new THREE.LatheGeometry(flamePoints, 16);

  const candles = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.25;
    const cx = i === 0 ? 0 : Math.cos(a) * r;
    const cz = i === 0 ? 0 : Math.sin(a) * r;

    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.032, 0.32, 16),
      new THREE.MeshStandardMaterial({
        map: i % 2 === 0 ? pinkCandleTex : goldCandleTex,
        roughness: 0.3,
      })
    );
    stick.position.set(cx, 1.38, cz);
    cakeGroup.add(stick);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(cx, 1.54, cz);

    const outerFlame = new THREE.Mesh(
      outerFlameGeo,
      new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.92 })
    );
    const innerFlame = new THREE.Mesh(
      outerFlameGeo,
      new THREE.MeshBasicMaterial({ color: '#fef9c3' })
    );
    innerFlame.scale.set(0.55, 0.7, 0.55);
    flameGroup.add(outerFlame, innerFlame);
    cakeGroup.add(flameGroup);

    const flameHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#fb923c',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      })
    );
    flameHalo.scale.set(0.42, 0.42, 1);
    flameHalo.position.set(cx, 1.61, cz);
    cakeGroup.add(flameHalo);

    candles.push({ flame: flameGroup, flameHalo, offset: i * 1.7 });
  }

  const cakeLight = new THREE.PointLight('#fb923c', 2.0, 5.5);
  cakeLight.position.set(0, 1.8, 0);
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
      cakeLight.intensity = lit ? 1.8 + Math.sin(elapsed * 16) * 0.25 : 0;

      for (const c of candles) {
        c.flame.visible = lit;
        c.flameHalo.visible = lit;
        if (lit) {
          const flicker = 0.88 + Math.sin(elapsed * 18 + c.offset) * 0.15;
          const shrink = Math.max(0.35, 1 - (blowLevel / 100) * 0.5);
          c.flame.scale.set(shrink, flicker * shrink, shrink);
          c.flame.rotation.z = windTilt + Math.sin(elapsed * 24 + c.offset) * 0.12;
          c.flameHalo.material.opacity = 0.78 * shrink;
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
        new THREE.CylinderGeometry(0.18, 0.13, 0.34, 14),
        new THREE.MeshBasicMaterial({ color: '#fde68a' })
      );
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.13, 0.015, 8, 20),
        new THREE.MeshBasicMaterial({ color: '#f97316' })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.17;
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#fb923c',
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.scale.set(0.95, 0.95, 1);
      lantern.add(body, rim, halo);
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
      spawnBurst(new THREE.Vector3(0, 1.85, 0.2), ['#fb7185', '#f472b6', '#fde68a'], 26, 1.9);
    },
    spawnFireworks() {
      spawnBurst(new THREE.Vector3(0, 1.4, 1.8), ['#fde047', '#f472b6', '#a78bfa', '#38bdf8'], 95, 4.2);
      spawnBurst(new THREE.Vector3(-1.8, 2.8, 0), ['#fb7185', '#fcd34d', '#6ee7b7'], 60, 3.6);
      spawnBurst(new THREE.Vector3(1.8, 2.9, 0), ['#c084fc', '#f9a8d4', '#fde68a'], 60, 3.6);
      spawnWishLanterns(10);
    },
    update(dt, elapsed) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= dt;
        p.vel.y -= dt * 1.8;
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
