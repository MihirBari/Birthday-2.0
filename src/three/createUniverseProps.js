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

function createHeartTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  const grad = ctx.createRadialGradient(64, 58, 6, 64, 64, 54);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.65, '#ffe4f3');
  grad.addColorStop(1, 'rgba(255, 180, 220, 0.2)');
  ctx.fillStyle = grad;

  ctx.save();
  ctx.translate(64, 68);
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(48, 4, 54, -34, 24, -38);
  ctx.bezierCurveTo(9, -40, 0, -26, 0, -18);
  ctx.bezierCurveTo(0, -26, -9, -40, -24, -38);
  ctx.bezierCurveTo(-54, -34, -48, 4, 0, 34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLanternTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, '#fff7d6');
  grad.addColorStop(0.35, '#fbbf24');
  grad.addColorStop(0.75, '#f97316');
  grad.addColorStop(1, '#c2410c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  // Subtle paper ribs
  ctx.strokeStyle = 'rgba(124, 45, 18, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 24; y < 128; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStrawberryTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, '#fb7185');
  grad.addColorStop(0.5, '#e11d48');
  grad.addColorStop(1, '#9f1239');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#fde68a';
  for (let row = 12; row < 120; row += 16) {
    const offset = (row / 16) % 2 === 0 ? 8 : 0;
    for (let col = 8 + offset; col < 124; col += 16) {
      ctx.beginPath();
      ctx.ellipse(col, row, 1.8, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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

function createHollowRectShape(outerW, outerH, innerW, innerH, outerR, innerR) {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const hole = new THREE.Path();
  const x = -innerW / 2;
  const y = -innerH / 2;
  hole.moveTo(x + innerR, y);
  hole.lineTo(x + innerW - innerR, y);
  hole.quadraticCurveTo(x + innerW, y, x + innerW, y + innerR);
  hole.lineTo(x + innerW, y + innerH - innerR);
  hole.quadraticCurveTo(x + innerW, y + innerH, x + innerW - innerR, y + innerH);
  hole.lineTo(x + innerR, y + innerH);
  hole.quadraticCurveTo(x, y + innerH, x, y + innerH - innerR);
  hole.lineTo(x, y + innerR);
  hole.quadraticCurveTo(x, y, x + innerR, y);
  outer.holes.push(hole);
  return outer;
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

function createTopperPlaqueTexture(herName) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 384, 160);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(251, 191, 36, 0.75)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Happy Birthday', 192, 56);
  ctx.fillStyle = '#f9a8d4';
  ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(herName || 'My Love', 192, 108);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPolaroidTexture(memory) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const paintBase = () => {
    ctx.fillStyle = '#fff9f5';
    ctx.fillRect(0, 0, 256, 300);

    const grad = ctx.createLinearGradient(18, 18, 238, 224);
    grad.addColorStop(0, '#1e1b4b');
    grad.addColorStop(0.5, memory.accent || '#f472b6');
    grad.addColorStop(1, '#312e81');
    ctx.fillStyle = grad;
    ctx.fillRect(18, 18, 220, 208);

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
  };

  paintBase();

  if (memory.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      paintBase();
      const boxX = 18;
      const boxY = 18;
      const boxW = 220;
      const boxH = 208;
      const scale = Math.max(boxW / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(boxX, boxY, boxW, boxH);
      ctx.clip();
      ctx.drawImage(img, boxX + (boxW - dw) / 2, boxY + (boxH - dh) / 2, dw, dh);
      ctx.restore();
      tex.needsUpdate = true;
    };
    img.src = memory.imageUrl;
  }

  return tex;
}

/**
 * Rich cosmic nebula dome behind the starfield so EffectComposer/Bloom blends cleanly.
 */
export function createNebulaBackdrop() {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#090717';
  ctx.fillRect(0, 0, 512, 256);

  const addCloud = (x, y, r, color) => {
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(9, 7, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
  };

  addCloud(160, 110, 170, 'rgba(139, 92, 246, 0.26)');
  addCloud(340, 130, 180, 'rgba(236, 72, 153, 0.2)');
  addCloud(260, 85, 130, 'rgba(251, 191, 36, 0.08)');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(52, 32, 24),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false })
  );
  group.add(dome);

  return {
    group,
    update(dt) {
      dome.rotation.y += dt * 0.008;
    },
  };
}

function createZodiacBadgeTexture(zodiac) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 112;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 384, 112);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(253, 224, 71, 0.75)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
  ctx.font = '600 28px "Cormorant Garamond", Georgia, serif';
  const signLabel = `${zodiac?.symbol || '♑'}  ${(zodiac?.sign || 'Capricorn').toUpperCase()}`;
  ctx.fillText(signLabel, 192, 46);

  ctx.shadowBlur = 6;
  ctx.fillStyle = 'rgba(249, 168, 212, 0.8)';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Tap stars for her constellation', 192, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Concept A: Deep cosmic starfield, shooting stars, Heart backdrop, and clickable Capricorn constellation.
 */
export function createStarfield(zodiacConfig) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#fff5fb', 'rgba(255, 180, 220, 0)');

  const count = 1350;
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
    size: 0.25,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(geo, mat);
  group.add(stars);

  // Subtle glowing heart constellation high in the deep backdrop
  const constellationPts = [
    new THREE.Vector3(0, 5.2, -12.4),
    new THREE.Vector3(-1.05, 6.0, -12.4),
    new THREE.Vector3(-1.45, 6.85, -12.4),
    new THREE.Vector3(-0.88, 7.45, -12.4),
    new THREE.Vector3(0, 6.85, -12.4),
    new THREE.Vector3(0.88, 7.45, -12.4),
    new THREE.Vector3(1.45, 6.85, -12.4),
    new THREE.Vector3(1.05, 6.0, -12.4),
    new THREE.Vector3(0, 5.2, -12.4),
  ];
  const constellationGeo = new THREE.BufferGeometry().setFromPoints(constellationPts);
  const constellationLine = new THREE.Line(
    constellationGeo,
    new THREE.LineBasicMaterial({ color: '#f9a8d4', transparent: true, opacity: 0.22 })
  );
  group.add(constellationLine);

  const constellationNodes = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(constellationPts.slice(0, -1)),
    new THREE.PointsMaterial({
      size: 0.34,
      map: glowTex,
      color: '#fde68a',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  group.add(constellationNodes);

  // --- Capricorn (Jan 18) Sun Sign Constellation directly behind her ---
  // Signature Capricornus sea-goat "arrowhead / boat" star pattern:
  // Algedi (horn tip) -> Dabih -> Rho -> Psi -> Omega (belly) -> Zeta -> Epsilon -> Deneb Algedi (tail) -> Nashira -> Theta -> Iota -> Dabih
  const capGroup = new THREE.Group();
  const zBack = -10.2;
  const capStars = {
    algedi: new THREE.Vector3(-2.65, 4.15, zBack),
    dabih: new THREE.Vector3(-2.25, 3.65, zBack),
    beta2: new THREE.Vector3(-2.85, 3.35, zBack),
    psi: new THREE.Vector3(-1.55, 2.55, zBack),
    omega: new THREE.Vector3(-0.75, 2.05, zBack),
    zeta: new THREE.Vector3(0.45, 2.15, zBack),
    epsilon: new THREE.Vector3(1.35, 2.6, zBack),
    deneb: new THREE.Vector3(2.45, 3.72, zBack), // Deneb Algedi (brightest tail star)
    nashira: new THREE.Vector3(1.92, 3.45, zBack),
    iota: new THREE.Vector3(0.85, 3.25, zBack),
    theta: new THREE.Vector3(-0.35, 3.35, zBack),
  };

  const capLinePoints = [
    capStars.algedi,
    capStars.dabih,
    capStars.beta2,
    capStars.dabih,
    capStars.psi,
    capStars.omega,
    capStars.zeta,
    capStars.epsilon,
    capStars.deneb,
    capStars.nashira,
    capStars.iota,
    capStars.theta,
    capStars.dabih,
  ];
  const capLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(capLinePoints),
    new THREE.LineBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.42 })
  );
  capGroup.add(capLine);

  const capNodeMat = new THREE.PointsMaterial({
    size: 0.56,
    map: glowTex,
    color: '#fef08a',
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const capNodes = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(Object.values(capStars)),
    capNodeMat
  );
  capGroup.add(capNodes);

  // Extra bright glow on Deneb Algedi & Algedi
  [capStars.algedi, capStars.dabih, capStars.deneb].forEach((pos) => {
    const starGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#f9a8d4',
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
      })
    );
    starGlow.position.copy(pos);
    starGlow.scale.set(0.95, 0.95, 1);
    capGroup.add(starGlow);
  });

  // Subtle celestial Capricorn label under the constellation
  const capBadgeTex = createZodiacBadgeTexture(zodiacConfig);
  const capBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: capBadgeTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );
  capBadge.position.set(0.05, 1.38, zBack);
  capBadge.scale.set(3.2, 0.92, 1);
  capGroup.add(capBadge);

  // Invisible hit plane across Capricorn constellation so tapping any star opens her Capricorn card
  const capHitPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, 3.4),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  capHitPlane.position.set(-0.1, 2.95, zBack + 0.1);
  capHitPlane.userData = { interactiveType: 'zodiac', payload: zodiacConfig };
  capGroup.add(capHitPlane);

  group.add(capGroup);

  // Periodic shooting stars streaking across the sky
  const shootingStars = [];
  let nextMeteorIn = 1.6;
  const spawnMeteor = () => {
    const start = new THREE.Vector3(
      (Math.random() - 0.3) * 14,
      5.5 + Math.random() * 4.5,
      -10 - Math.random() * 6
    );
    const dir = new THREE.Vector3(-1.1 - Math.random() * 0.5, -0.55 - Math.random() * 0.25, 0.1).normalize();
    const tailLen = 2.4;
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      dir.clone().multiplyScalar(-tailLen),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: '#fef3c7',
      transparent: true,
      opacity: 0.9,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    const headMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffffff',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const head = new THREE.Sprite(headMat);
    head.scale.set(0.32, 0.32, 1);

    const meteor = new THREE.Group();
    meteor.position.copy(start);
    meteor.add(line, head);
    group.add(meteor);

    shootingStars.push({
      mesh: meteor,
      vel: dir.multiplyScalar(13.5),
      life: 1.05,
      maxLife: 1.05,
      disposables: [lineGeo, lineMat, headMat],
    });
  };

  return {
    group,
    update(dt, elapsed = 0) {
      stars.rotation.y += dt * 0.018;
      mat.opacity = 0.82 + Math.sin(elapsed * 1.3) * 0.1;
      constellationLine.material.opacity = 0.16 + Math.sin(elapsed * 0.9) * 0.07;
      capLine.material.opacity = 0.34 + Math.sin(elapsed * 1.15) * 0.1;
      capNodeMat.opacity = 0.84 + Math.sin(elapsed * 2.1) * 0.14;

      nextMeteorIn -= dt;
      if (nextMeteorIn <= 0) {
        spawnMeteor();
        nextMeteorIn = 3.2 + Math.random() * 3.5;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const m = shootingStars[i];
        m.life -= dt;
        m.mesh.position.addScaledVector(m.vel, dt);
        const alpha = Math.max(0, m.life / m.maxLife);
        m.disposables[1].opacity = alpha * 0.85;
        m.disposables[2].opacity = alpha;
        if (m.life <= 0) {
          group.remove(m.mesh);
          for (const d of m.disposables) d.dispose();
          shootingStars.splice(i, 1);
        }
      }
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
      new THREE.BoxGeometry(0.74, 0.88, 0.024),
      new THREE.MeshStandardMaterial({ color: '#fde68a', metalness: 0.72, roughness: 0.22 })
    );
    backFrame.position.z = -0.012;
    backFrame.castShadow = true;
    backFrame.userData = { interactiveType: 'memory', payload: memory };
    holder.add(backFrame);

    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.82, 0.026),
      new THREE.MeshPhysicalMaterial({
        map: createPolaroidTexture(memory),
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 0.35,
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
        emissiveIntensity: 0.65,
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
        opacity: 0.52,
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
    items.push({ holder, starMesh, halo, angle, radius, yBase, idx });
  });

  let orbitTime = 0;
  let wishClearance = 0;

  return {
    group,
    getItemPosition(idx) {
      const item = items[idx];
      return item ? item.holder.position.clone() : null;
    },
    update(dt, elapsed, cameraPos, pauseOrbit = false, wishMode = false) {
      if (!pauseOrbit) {
        orbitTime += dt;
      }
      wishClearance = THREE.MathUtils.lerp(wishClearance, wishMode ? 1 : 0, dt * 4.2);

      for (const item of items) {
        const a = item.angle + orbitTime * 0.14;
        const r = item.radius + wishClearance * 2.55;
        const y = item.yBase + wishClearance * 1.25 + Math.sin(elapsed * 1.4 + item.idx) * 0.14;
        item.holder.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        item.holder.scale.setScalar(1 - wishClearance * 0.28);
        item.halo.material.opacity = 0.52 * (1 - wishClearance * 0.65);
        item.holder.lookAt(cameraPos.x, item.holder.position.y, cameraPos.z);
        item.starMesh.rotation.y = elapsed * 1.6;
      }
    },
  };
}

/**
 * Concept C: Hollow beveled 3D Gift Box with satin TubeGeometry bow, warm inner glow,
 * rising shimmer motes, and floating crystal-bubble treasure gifts (hearts & star charms)!
 */
export function createGiftBoxAndCapsules(capsules) {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffffff', 'rgba(255,255,255,0)');

  const boxRoot = new THREE.Group();
  boxRoot.position.set(2.05, 0.15, 0.95);
  boxRoot.rotation.y = -0.45;

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: '#be185d',
    roughness: 0.36,
    metalness: 0.12,
    sheen: 0.88,
    sheenColor: new THREE.Color('#f9a8d4'),
    clearcoat: 0.15,
  });
  const innerLiningMat = new THREE.MeshStandardMaterial({
    color: '#fff1f2',
    emissive: '#fbbf24',
    emissiveIntensity: 0.36,
    roughness: 0.35,
  });
  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: '#fde047',
    emissive: '#d97706',
    emissiveIntensity: 0.28,
    roughness: 0.16,
    metalness: 0.8,
    clearcoat: 0.65,
  });

  // Hollow velvet walls + recessed floor + satin rim
  const wallsGeo = new THREE.ExtrudeGeometry(
    createHollowRectShape(0.92, 0.92, 0.74, 0.74, 0.1, 0.06),
    {
      depth: 0.6,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.025,
      bevelSegments: 4,
    }
  );
  wallsGeo.rotateX(-Math.PI / 2);
  const wallsMesh = new THREE.Mesh(wallsGeo, velvetMat);
  wallsMesh.position.y = 0.02;
  wallsMesh.castShadow = true;
  wallsMesh.receiveShadow = true;
  wallsMesh.userData = { interactiveType: 'giftbox' };
  boxRoot.add(wallsMesh);

  const boxFloor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.84), velvetMat);
  boxFloor.position.y = 0.06;
  boxFloor.receiveShadow = true;
  boxFloor.userData = { interactiveType: 'giftbox' };
  boxRoot.add(boxFloor);

  // Recessed glowing silk cushion inside the hollow box
  const innerCushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.35, 0.09, 24),
    innerLiningMat
  );
  innerCushion.position.y = 0.22;
  innerCushion.userData = { interactiveType: 'giftbox' };
  boxRoot.add(innerCushion);

  const boxGlowLight = new THREE.PointLight('#fbbf24', 0, 4.2);
  boxGlowLight.position.set(0, 0.72, 0);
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
  boxAura.scale.set(1.35, 1.35, 1);
  boxAura.position.y = 0.72;
  boxRoot.add(boxAura);

  // Embossed cross ribbons around box body
  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(0.99, 0.64, 0.14), ribbonMat);
  rib1.position.y = 0.34;
  rib1.castShadow = true;
  rib1.userData = { interactiveType: 'giftbox' };
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.99), ribbonMat);
  rib2.position.y = 0.34;
  rib2.castShadow = true;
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
  lidMesh.castShadow = true;
  lidMesh.userData = { interactiveType: 'giftbox' };
  lidPivot.add(lidMesh);

  // Ribbons across lid
  const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.19, 0.14), ribbonMat);
  lidRib1.position.set(0, 0.09, 0.5);
  lidRib1.userData = { interactiveType: 'giftbox' };
  const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.19, 1.09), ribbonMat);
  lidRib2.position.set(0, 0.09, 0.5);
  lidRib2.userData = { interactiveType: 'giftbox' };
  lidPivot.add(lidRib1, lidRib2);

  // Sculpted 4-loop satin bow using curved TubeGeometry + draped ribbon tails
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.21, 0.5);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const loopCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, 0),
      new THREE.Vector3(0.14, 0.14, 0.06),
      new THREE.Vector3(0.28, 0.1, 0),
      new THREE.Vector3(0.15, 0.02, -0.05),
      new THREE.Vector3(0, 0.01, 0),
    ]);
    const loopGeo = new THREE.TubeGeometry(loopCurve, 24, 0.038, 10, true);
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.scale.set(1, 1, 1.45);
    loop.rotation.y = angle;
    loop.userData = { interactiveType: 'giftbox' };
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 16), ribbonMat);
  knot.position.y = 0.05;
  knot.scale.set(1.05, 0.85, 1.05);
  knot.userData = { interactiveType: 'giftbox' };
  bowGroup.add(knot);

  // Flowing curved ribbon tails draped across lid
  [-1, 1].forEach((side) => {
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.03, 0),
      new THREE.Vector3(side * 0.14, 0.01, 0.18),
      new THREE.Vector3(side * 0.22, -0.01, 0.36),
      new THREE.Vector3(side * 0.27, -0.03, 0.48),
    ]);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.028, 8, false), ribbonMat);
    tail.scale.set(1.4, 0.45, 1);
    tail.userData = { interactiveType: 'giftbox' };
    bowGroup.add(tail);
  });

  lidPivot.add(bowGroup);
  boxRoot.add(lidPivot);

  // Floating inner sparkle motes that rise when the gift box opens
  const motes = [];
  for (let i = 0; i < 8; i++) {
    const mote = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: i % 2 === 0 ? '#fde68a' : '#f9a8d4',
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    mote.scale.set(0.16, 0.16, 1);
    boxRoot.add(mote);
    motes.push({ sprite: mote, phase: (i / 8) * Math.PI * 2, radius: 0.12 + (i % 3) * 0.08 });
  }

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
    roughness: 0.06,
    metalness: 0.04,
    transparent: true,
    opacity: 0.3,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 0.75,
    depthWrite: false,
  });

  const orbsGroup = new THREE.Group();
  const orbItems = [];
  capsules.forEach((cap, idx) => {
    const holder = new THREE.Group();
    const isCoupon = cap.kind === 'coupon';

    const innerCharm = new THREE.Mesh(
      isCoupon ? charmStarGeo : heartGeo,
      new THREE.MeshPhysicalMaterial({
        color: cap.color || '#f472b6',
        emissive: cap.color || '#f472b6',
        emissiveIntensity: 0.56,
        roughness: 0.16,
        metalness: isCoupon ? 0.65 : 0.25,
        clearcoat: 0.7,
      })
    );
    innerCharm.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(innerCharm);

    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), bubbleMat);
    bubble.userData = { interactiveType: 'capsule', payload: cap };
    holder.add(bubble);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.35, 0.016, 10, 36),
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.42,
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
        opacity: 0.58,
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
      boxGlowLight.intensity = openProgress * 2.4;
      boxAura.material.opacity = openProgress * 0.65;

      motes.forEach((m, i) => {
        const lift = ((elapsed * 0.5 + i * 0.14) % 1) * 0.95;
        m.sprite.position.set(
          Math.cos(elapsed * 1.5 + m.phase) * m.radius,
          0.35 + lift,
          Math.sin(elapsed * 1.5 + m.phase) * m.radius
        );
        m.sprite.material.opacity = openProgress * (1 - lift / 0.95) * 0.85;
      });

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
 * with glossy frosting drips, seeded Lathe strawberries, piped rosettes, sprinkles,
 * custom Happy Birthday topper, spiral candles & curling extinguish smoke wisps!
 */
export function createBirthdayCake(herName) {
  const cakeGroup = new THREE.Group();
  cakeGroup.position.set(0, -0.45, 2.35);
  cakeGroup.scale.setScalar(0.001);
  cakeGroup.visible = false;

  const goldStandMat = new THREE.MeshPhysicalMaterial({
    color: '#fde68a',
    metalness: 0.82,
    roughness: 0.18,
    clearcoat: 0.45,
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
  const stand = new THREE.Mesh(new THREE.LatheGeometry(standPoints, 44), goldStandMat);
  stand.castShadow = true;
  stand.receiveShadow = true;
  cakeGroup.add(stand);

  const spongeMat = new THREE.MeshPhysicalMaterial({
    color: '#fbcfe8',
    roughness: 0.45,
    sheen: 0.45,
  });
  const creamMat = new THREE.MeshPhysicalMaterial({
    color: '#fff5f7',
    roughness: 0.26,
    clearcoat: 0.25,
  });
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: '#f43f5e',
    emissive: '#881337',
    emissiveIntensity: 0.16,
    roughness: 0.1,
    clearcoat: 0.95,
    clearcoatRoughness: 0.06,
  });
  const chocoGlazeMat = new THREE.MeshPhysicalMaterial({
    color: '#4c1d24',
    roughness: 0.12,
    clearcoat: 0.92,
  });
  const berryMat = new THREE.MeshPhysicalMaterial({
    map: createStrawberryTexture(),
    roughness: 0.22,
    clearcoat: 0.72,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#22c55e', roughness: 0.42 });

  // Bottom Tier + base pearl trim + glossy ganache drip ring
  const bottomTier = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.82, 0.44, 42), spongeMat);
  bottomTier.position.y = 0.65;
  bottomTier.castShadow = true;
  bottomTier.receiveShadow = true;
  cakeGroup.add(bottomTier);

  const bottomTrim = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.042, 12, 44), creamMat);
  bottomTrim.rotation.x = Math.PI / 2;
  bottomTrim.position.y = 0.45;
  cakeGroup.add(bottomTrim);

  const bottomGlazeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.815, 0.815, 0.04, 42), chocoGlazeMat);
  bottomGlazeTop.position.y = 0.86;
  bottomGlazeTop.receiveShadow = true;
  cakeGroup.add(bottomGlazeTop);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const len = 0.1 + (i % 3) * 0.065;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, len, 6, 8), chocoGlazeMat);
    drip.position.set(Math.cos(a) * 0.805, 0.85 - len * 0.55, Math.sin(a) * 0.805);
    cakeGroup.add(drip);
  }

  // Top Tier + piped cream border + strawberry glaze drips
  const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.56, 0.36, 38), creamMat);
  topTier.position.y = 1.05;
  topTier.castShadow = true;
  topTier.receiveShadow = true;
  cakeGroup.add(topTier);

  const midTrim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 12, 38), creamMat);
  midTrim.rotation.x = Math.PI / 2;
  midTrim.position.y = 0.88;
  cakeGroup.add(midTrim);

  const topGlazeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.555, 0.555, 0.038, 38), glazeMat);
  topGlazeCap.position.y = 1.22;
  topGlazeCap.receiveShadow = true;
  cakeGroup.add(topGlazeCap);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.15;
    const len = 0.08 + (i % 2) * 0.055;
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, len, 6, 8), glazeMat);
    drip.position.set(Math.cos(a) * 0.545, 1.21 - len * 0.55, Math.sin(a) * 0.545);
    cakeGroup.add(drip);
  }

  // Seeded Lathe strawberries & swirled piped cream rosettes around top rim
  const berryPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.028, 0.02),
    new THREE.Vector2(0.052, 0.055),
    new THREE.Vector2(0.048, 0.088),
    new THREE.Vector2(0.024, 0.108),
    new THREE.Vector2(0.0, 0.112),
  ];
  const berryGeo = new THREE.LatheGeometry(berryPoints, 18);

  const rosettePoints = [
    new THREE.Vector2(0.052, 0.0),
    new THREE.Vector2(0.05, 0.018),
    new THREE.Vector2(0.036, 0.036),
    new THREE.Vector2(0.016, 0.055),
    new THREE.Vector2(0.0, 0.068),
  ];
  const rosetteGeo = new THREE.LatheGeometry(rosettePoints, 12);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rx = Math.cos(a) * 0.45;
    const rz = Math.sin(a) * 0.45;
    if (i % 2 === 0) {
      const berryGroup = new THREE.Group();
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berryGroup.add(berry);
      for (let leafIdx = 0; leafIdx < 5; leafIdx++) {
        const la = (leafIdx / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.045, 5), leafMat);
        leaf.position.set(Math.cos(la) * 0.02, 0.11, Math.sin(la) * 0.02);
        leaf.rotation.z = -Math.cos(la) * 1.1;
        leaf.rotation.x = Math.sin(la) * 1.1;
        berryGroup.add(leaf);
      }
      berryGroup.position.set(rx, 1.23, rz);
      cakeGroup.add(berryGroup);
    } else {
      const rosette = new THREE.Mesh(rosetteGeo, creamMat);
      rosette.position.set(rx, 1.23, rz);
      cakeGroup.add(rosette);
    }
  }

  // Colorful pastel sugar sprinkles scattered across the top frosting
  const sprinkleColors = ['#fde047', '#f9a8d4', '#a5f3fc', '#c4b5fd', '#ffffff'];
  const sprinkleGeo = new THREE.CapsuleGeometry(0.008, 0.024, 4, 6);
  for (let i = 0; i < 28; i++) {
    const a = i * 2.39996;
    const r = 0.09 + Math.sqrt((i + 1) / 28) * 0.34;
    const sprinkle = new THREE.Mesh(
      sprinkleGeo,
      new THREE.MeshStandardMaterial({
        color: sprinkleColors[i % sprinkleColors.length],
        roughness: 0.25,
      })
    );
    sprinkle.position.set(Math.cos(a) * r, 1.245, Math.sin(a) * r);
    sprinkle.rotation.set(Math.PI / 2, 0, a * 1.7);
    cakeGroup.add(sprinkle);
  }

  // Gold pearls around bottom tier rim
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), goldStandMat);
    pearl.position.set(Math.cos(a) * 0.72, 0.89, Math.sin(a) * 0.72);
    cakeGroup.add(pearl);
  }

  // Gold arch "Happy Birthday" cake topper behind the candles
  const topperGroup = new THREE.Group();
  topperGroup.position.set(0, 1.23, -0.36);

  [-0.22, 0.22].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), goldStandMat);
    post.position.set(x, 0.21, 0);
    topperGroup.add(post);
  });

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.28),
    new THREE.MeshBasicMaterial({
      map: createTopperPlaqueTexture(herName),
      transparent: true,
      side: THREE.DoubleSide,
    })
  );
  plaque.position.set(0, 0.48, 0);
  topperGroup.add(plaque);
  cakeGroup.add(topperGroup);

  // 5 Spiral-striped candles with teardrop flames + glowing wicks + smoke wisps
  const glowTex = createGlowTexture('#fef08a', 'rgba(251, 146, 60, 0)');
  const smokeTex = createGlowTexture('rgba(235, 232, 245, 0.55)', 'rgba(200, 195, 220, 0)');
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
  const smokePuffs = [];

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const r = i === 0 ? 0 : 0.24;
    const cx = i === 0 ? 0 : Math.cos(a) * r;
    const cz = i === 0 ? 0 : Math.sin(a) * r;

    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.032, 0.32, 16),
      new THREE.MeshStandardMaterial({
        map: i % 2 === 0 ? pinkCandleTex : goldCandleTex,
        roughness: 0.28,
      })
    );
    stick.position.set(cx, 1.38, cz);
    stick.castShadow = true;
    cakeGroup.add(stick);

    const wick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.004, 0.035, 6),
      new THREE.MeshStandardMaterial({
        color: '#27272a',
        emissive: '#fb923c',
        emissiveIntensity: 0,
      })
    );
    wick.position.set(cx, 1.55, cz);
    cakeGroup.add(wick);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(cx, 1.55, cz);

    const outerFlame = new THREE.Mesh(
      outerFlameGeo,
      new THREE.MeshBasicMaterial({ color: '#fb923c', transparent: true, opacity: 0.94 })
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
    flameHalo.scale.set(0.44, 0.44, 1);
    flameHalo.position.set(cx, 1.62, cz);
    cakeGroup.add(flameHalo);

    candles.push({
      cx,
      cz,
      wick,
      flame: flameGroup,
      flameHalo,
      offset: i * 1.7,
    });
  }

  const spawnCandleSmoke = () => {
    for (const c of candles) {
      for (let p = 0; p < 5; p++) {
        const sprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: smokeTex,
            transparent: true,
            opacity: 0.55,
            depthWrite: false,
          })
        );
        sprite.position.set(
          c.cx + (Math.random() - 0.5) * 0.03,
          1.58 + p * 0.05,
          c.cz + (Math.random() - 0.5) * 0.03
        );
        const s = 0.09 + p * 0.025;
        sprite.scale.set(s, s, 1);
        cakeGroup.add(sprite);
        smokePuffs.push({
          sprite,
          life: 1.6 + Math.random() * 0.6,
          maxLife: 2.2,
          driftX: (Math.random() - 0.5) * 0.14,
          driftZ: (Math.random() - 0.5) * 0.14,
          riseSpeed: 0.28 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  };

  const cakeLight = new THREE.PointLight('#fb923c', 2.2, 6.2);
  cakeLight.position.set(0, 1.82, 0);
  cakeGroup.add(cakeLight);

  // Interactive served cake slice on a hovering gold dessert plate
  const slicePlateGroup = new THREE.Group();
  slicePlateGroup.position.set(0.32, 0.72, 0.72);
  slicePlateGroup.scale.setScalar(0.001);
  slicePlateGroup.visible = false;

  const dessertPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.24, 0.03, 28),
    goldStandMat
  );
  dessertPlate.castShadow = true;
  dessertPlate.receiveShadow = true;

  const sliceWedge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.29, 0.24, 14, 1, false, -0.35, 0.7),
    spongeMat
  );
  sliceWedge.position.set(0, 0.13, -0.05);
  sliceWedge.castShadow = true;

  const sliceTopGlaze = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.285, 0.035, 14, 1, false, -0.35, 0.7),
    glazeMat
  );
  sliceTopGlaze.position.set(0, 0.26, -0.05);

  const sliceBerry = new THREE.Mesh(berryGeo, berryMat);
  sliceBerry.scale.setScalar(0.85);
  sliceBerry.position.set(0, 0.275, 0.08);

  slicePlateGroup.add(dessertPlate, sliceWedge, sliceTopGlaze, sliceBerry);
  cakeGroup.add(slicePlateGroup);

  let visibleTarget = false;
  let showProgress = 0;
  let lit = true;
  let sliced = false;
  let sliceProgress = 0;
  let emberHeat = 0;

  return {
    group: cakeGroup,
    setVisible(vis) {
      visibleTarget = vis;
      if (vis) cakeGroup.visible = true;
    },
    setLit(isLit) {
      if (lit && !isLit) {
        emberHeat = 1;
        spawnCandleSmoke();
      }
      if (isLit) {
        sliced = false;
      }
      lit = isLit;
    },
    setSliced(isSliced) {
      sliced = isSliced;
    },
    update(dt, elapsed, blowLevel = 0) {
      showProgress = THREE.MathUtils.lerp(showProgress, visibleTarget ? 1 : 0, dt * 5);
      cakeGroup.scale.setScalar(Math.max(0.001, showProgress));
      if (!visibleTarget && showProgress < 0.02) {
        cakeGroup.visible = false;
      }

      sliceProgress = THREE.MathUtils.lerp(sliceProgress, sliced ? 1 : 0, dt * 4.5);
      slicePlateGroup.visible = sliceProgress > 0.02;
      slicePlateGroup.scale.setScalar(Math.max(0.001, sliceProgress));
      slicePlateGroup.position.set(
        THREE.MathUtils.lerp(0.05, 0.72, sliceProgress),
        THREE.MathUtils.lerp(1.05, 0.74, sliceProgress) + Math.sin(elapsed * 2.4) * 0.015 * sliceProgress,
        THREE.MathUtils.lerp(0.2, 0.96, sliceProgress)
      );
      slicePlateGroup.rotation.y = THREE.MathUtils.lerp(0, -0.35, sliceProgress);

      const windTilt = (blowLevel / 100) * 0.78;
      cakeLight.intensity = lit ? 2.0 + Math.sin(elapsed * 16) * 0.25 : 0;
      emberHeat = Math.max(0, emberHeat - dt * 0.55);

      for (const c of candles) {
        c.flame.visible = lit;
        c.flameHalo.visible = lit;
        c.wick.material.emissiveIntensity = lit ? 0.6 : emberHeat * 1.4;
        if (lit) {
          const flicker = 0.88 + Math.sin(elapsed * 18 + c.offset) * 0.15;
          const shrink = Math.max(0.35, 1 - (blowLevel / 100) * 0.5);
          c.flame.scale.set(shrink, flicker * shrink, shrink);
          c.flame.rotation.z = windTilt + Math.sin(elapsed * 24 + c.offset) * 0.12;
          c.flameHalo.material.opacity = 0.78 * shrink;
        }
      }

      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const p = smokePuffs[i];
        p.life -= dt;
        p.sprite.position.y += p.riseSpeed * dt;
        p.sprite.position.x += (p.driftX + Math.sin(elapsed * 3.5 + p.phase) * 0.08) * dt;
        p.sprite.position.z += p.driftZ * dt;
        const grow = 1 + dt * 0.55;
        p.sprite.scale.multiplyScalar(grow);
        p.sprite.material.opacity = Math.max(0, (p.life / p.maxLife) * 0.52);
        if (p.life <= 0) {
          cakeGroup.remove(p.sprite);
          p.sprite.material.dispose();
          smokePuffs.splice(i, 1);
        }
      }
    },
  };
}

/**
 * Particle bursts (heart-shaped sprites when clicking avatar, fireworks & glowing gradient wish lanterns).
 */
export function createCelebrationFX() {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#ffffff', 'rgba(255,255,255,0)');
  const heartTex = createHeartTexture();
  const lanternTex = createLanternTexture();
  const particles = [];
  const lanterns = [];

  const spawnBurst = (origin, colors, count = 48, speed = 3.2, useHearts = false) => {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: useHearts ? heartTex : glowTex,
        color: colors[i % colors.length],
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(origin);
      const size = (useHearts ? 0.18 : 0.12) + Math.random() * 0.16;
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

  const buildLanternBannerTexture = (wishText) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(24, 14, 48, 0.82)';
    ctx.beginPath();
    ctx.roundRect(8, 16, 496, 96, 24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const trimmed = wishText.trim();
    const label = trimmed.length > 42 ? `"${trimmed.slice(0, 39)}..."` : `"${trimmed}"`;
    ctx.fillText(label, 256, 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const spawnWishLanterns = (count = 10, wishText = '') => {
    const bodyGeo = new THREE.CylinderGeometry(0.19, 0.13, 0.36, 16);
    const rimGeo = new THREE.TorusGeometry(0.13, 0.014, 8, 20);

    for (let i = 0; i < count; i++) {
      const isHero = i === 0 && Boolean(wishText && wishText.trim());
      const lantern = new THREE.Group();
      const bodyMat = new THREE.MeshBasicMaterial({ map: lanternTex });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      const rimMat = new THREE.MeshBasicMaterial({ color: '#f97316' });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = -0.18;

      const haloMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: '#fb923c',
        transparent: true,
        opacity: isHero ? 0.92 : 0.74,
        blending: THREE.AdditiveBlending,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(isHero ? 1.2 : 0.95, isHero ? 1.2 : 0.95, 1);
      lantern.add(body, rim, halo);

      let bannerTex = null;
      let bannerMat = null;
      if (isHero) {
        bannerTex = buildLanternBannerTexture(wishText);
        bannerMat = new THREE.SpriteMaterial({
          map: bannerTex,
          transparent: true,
          depthWrite: false,
        });
        const banner = new THREE.Sprite(bannerMat);
        banner.scale.set(1.9, 0.48, 1);
        banner.position.set(0, -0.44, 0);
        lantern.add(banner);
        lantern.scale.setScalar(1.22);
        lantern.position.set(0, 0.85, 1.45);
      } else {
        lantern.position.set(
          (Math.random() - 0.5) * 4.5,
          0.5 + Math.random() * 0.6,
          (Math.random() - 0.5) * 2.5
        );
      }

      group.add(lantern);
      lanterns.push({
        mesh: lantern,
        disposables: [bodyMat, rimMat, haloMat, bannerMat, bannerTex].filter(Boolean),
        speed: isHero ? 0.36 : 0.45 + Math.random() * 0.35,
        swayOffset: Math.random() * Math.PI * 2,
        life: isHero ? 15 : 12,
      });
    }
  };

  return {
    group,
    spawnHearts() {
      spawnBurst(new THREE.Vector3(0, 1.85, 0.2), ['#fb7185', '#f472b6', '#fde68a'], 28, 2.0, true);
    },
    spawnCakeSparklers() {
      spawnBurst(new THREE.Vector3(-0.56, 0.92, 2.35), ['#fde047', '#fbbf24', '#fff7d6'], 36, 2.7);
      spawnBurst(new THREE.Vector3(0.56, 0.92, 2.35), ['#fde047', '#f9a8d4', '#fff7d6'], 36, 2.7);
    },
    spawnFireworks(wishText = '') {
      spawnBurst(new THREE.Vector3(0, 1.4, 1.8), ['#fde047', '#f472b6', '#a78bfa', '#38bdf8'], 95, 4.2);
      spawnBurst(new THREE.Vector3(-1.8, 2.8, 0), ['#fb7185', '#fcd34d', '#6ee7b7'], 60, 3.6);
      spawnBurst(new THREE.Vector3(1.8, 2.9, 0), ['#c084fc', '#f9a8d4', '#fde68a'], 60, 3.6);
      spawnBurst(new THREE.Vector3(-0.56, 0.92, 2.35), ['#fde047', '#fbbf24', '#fff7d6'], 32, 2.5);
      spawnBurst(new THREE.Vector3(0.56, 0.92, 2.35), ['#fde047', '#f9a8d4', '#fff7d6'], 32, 2.5);
      spawnWishLanterns(10, wishText);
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
        l.mesh.rotation.z = Math.sin(elapsed * 1.4 + l.swayOffset) * 0.05;
        if (l.life <= 0) {
          group.remove(l.mesh);
          for (const d of l.disposables) d.dispose();
          lanterns.splice(i, 1);
        }
      }
    },
  };
}

/**
 * Idea #1: Drifting 3D rose petals and golden fireflies swirling around the crescent moon pedestal.
 */
export function createRomanticAtmosphere() {
  const group = new THREE.Group();
  const glowTex = createGlowTexture('#fde68a', 'rgba(253, 224, 71, 0)');

  // 3D Rose petals
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, -0.05);
  petalShape.bezierCurveTo(0.055, -0.02, 0.06, 0.05, 0, 0.07);
  petalShape.bezierCurveTo(-0.06, 0.05, -0.055, -0.02, 0, -0.05);
  const petalGeo = new THREE.ShapeGeometry(petalShape);
  const petalColors = ['#fb7185', '#f472b6', '#fda4af', '#fbcfe8'];

  const petals = [];
  for (let i = 0; i < 28; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: petalColors[i % petalColors.length],
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const mesh = new THREE.Mesh(petalGeo, mat);
    const radius = 1.1 + Math.random() * 2.1;
    const angle = Math.random() * Math.PI * 2;
    const y = Math.random() * 3.2;
    mesh.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(mesh);
    petals.push({
      mesh,
      radius,
      angle,
      speed: 0.16 + Math.random() * 0.22,
      fallSpeed: 0.14 + Math.random() * 0.18,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // Warm golden fireflies
  const fireflies = [];
  for (let i = 0; i < 22; i++) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: i % 3 === 0 ? '#f9a8d4' : '#fde68a',
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      })
    );
    const s = 0.12 + Math.random() * 0.1;
    sprite.scale.set(s, s, 1);
    const radius = 0.95 + Math.random() * 1.9;
    const angle = Math.random() * Math.PI * 2;
    const baseY = 0.2 + Math.random() * 2.5;
    group.add(sprite);
    fireflies.push({
      sprite,
      radius,
      angle,
      baseY,
      speed: (Math.random() > 0.5 ? 1 : -1) * (0.18 + Math.random() * 0.22),
      phase: Math.random() * Math.PI * 2,
    });
  }

  let swirlBoost = 0;

  return {
    group,
    boostBurst() {
      swirlBoost = 1.6;
    },
    update(dt, elapsed) {
      swirlBoost = Math.max(0, swirlBoost - dt * 0.9);
      const speedMul = 1 + swirlBoost * 2.2;

      for (const p of petals) {
        p.angle += p.speed * speedMul * dt;
        p.mesh.position.y -= p.fallSpeed * dt;
        if (p.mesh.position.y < -0.35) {
          p.mesh.position.y = 3.15;
        }
        p.mesh.position.x = Math.cos(p.angle) * p.radius;
        p.mesh.position.z = Math.sin(p.angle) * p.radius;
        p.mesh.rotation.x = elapsed * 1.3 + p.phase;
        p.mesh.rotation.y = elapsed * 0.9 + p.phase;
      }

      for (const f of fireflies) {
        f.angle += f.speed * speedMul * dt;
        f.sprite.position.set(
          Math.cos(f.angle) * f.radius,
          f.baseY + Math.sin(elapsed * 1.7 + f.phase) * 0.24,
          Math.sin(f.angle) * f.radius
        );
        f.sprite.material.opacity = 0.35 + Math.abs(Math.sin(elapsed * 2.2 + f.phase)) * 0.55;
      }
    },
  };
}

/**
 * Idea #2: Clickable 3D Glass Date Night Jar on the left side of the crescent pedestal.
 */
export function createDateNightJar() {
  const jarRoot = new THREE.Group();
  jarRoot.position.set(-2.08, 0.16, 0.88);
  jarRoot.rotation.y = 0.42;

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#e0f2fe',
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.34,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#f59e0b',
    emissiveIntensity: 0.3,
    metalness: 0.8,
    roughness: 0.2,
  });

  // Glass jar body
  const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.68, 24), glassMat);
  jarBody.position.y = 0.34;
  jarBody.userData = { interactiveType: 'datejar' };
  jarRoot.add(jarBody);

  // Jar neck + gold lid + star finial
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.1, 24), glassMat);
  neck.position.y = 0.72;
  neck.userData = { interactiveType: 'datejar' };
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.1, 24), goldMat);
  lid.position.y = 0.8;
  lid.userData = { interactiveType: 'datejar' };
  jarRoot.add(neck, lid);

  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.1, 0.044, 5), {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  starGeo.center();
  const finial = new THREE.Mesh(starGeo, goldMat);
  finial.position.y = 0.94;
  finial.userData = { interactiveType: 'datejar' };
  jarRoot.add(finial);

  // Glowing star-notes inside jar
  const noteColors = ['#f472b6', '#fde047', '#a78bfa', '#34d399', '#fb7185'];
  const notes = [];
  for (let i = 0; i < 8; i++) {
    const note = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.068, 0),
      new THREE.MeshStandardMaterial({
        color: noteColors[i % noteColors.length],
        emissive: noteColors[i % noteColors.length],
        emissiveIntensity: 0.65,
        roughness: 0.2,
      })
    );
    const a = (i / 8) * Math.PI * 2;
    note.position.set(Math.cos(a) * 0.14, 0.14 + (i % 4) * 0.11, Math.sin(a) * 0.14);
    note.userData = { interactiveType: 'datejar' };
    jarRoot.add(note);
    notes.push(note);
  }

  const jarLight = new THREE.PointLight('#fbbf24', 0.9, 2.8);
  jarLight.position.set(0, 0.38, 0);
  jarRoot.add(jarLight);

  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.05, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 0.48;
  hitBox.userData = { interactiveType: 'datejar' };
  jarRoot.add(hitBox);

  let shakeTimer = 0;

  return {
    group: jarRoot,
    triggerShake() {
      shakeTimer = 1.0;
    },
    update(dt, elapsed) {
      finial.rotation.y = elapsed * 1.4;
      notes.forEach((n, idx) => {
        n.rotation.y = elapsed * 1.1 + idx;
        n.rotation.x = elapsed * 0.8 + idx;
      });

      if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - dt);
        jarRoot.rotation.z = Math.sin(elapsed * 32) * 0.16 * shakeTimer;
        jarRoot.position.y = 0.16 + Math.sin(shakeTimer * Math.PI) * 0.12;
      } else {
        jarRoot.rotation.z = THREE.MathUtils.lerp(jarRoot.rotation.z, 0, dt * 6);
        jarRoot.position.y = 0.16 + Math.sin(elapsed * 1.9 + 1.2) * 0.03;
      }
    },
  };
}

/**
 * Idea #5: 3D Blooming Rose Bouquet & Glowing Promise Heart that rises beside her after cake blow + slice.
 */
export function createBirthdayBouquet() {
  const bouquet = new THREE.Group();
  bouquet.position.set(0.86, 0.04, 0.36);
  bouquet.scale.setScalar(0.001);
  bouquet.visible = false;

  // Blush silk wrapping cone
  const wrapMat = new THREE.MeshPhysicalMaterial({
    color: '#fce7f3',
    roughness: 0.4,
    sheen: 0.8,
    side: THREE.DoubleSide,
  });
  const wrapCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 24, 1, true), wrapMat);
  wrapCone.rotation.x = Math.PI;
  wrapCone.position.y = 0.24;
  bouquet.add(wrapCone);

  const ribbonBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.02, 10, 24),
    new THREE.MeshStandardMaterial({ color: '#fde047', metalness: 0.8, roughness: 0.2 })
  );
  ribbonBand.rotation.x = Math.PI / 2;
  ribbonBand.position.y = 0.22;
  bouquet.add(ribbonBand);

  const roseMat = new THREE.MeshPhysicalMaterial({
    color: '#e11d48',
    emissive: '#881337',
    emissiveIntensity: 0.25,
    roughness: 0.28,
    sheen: 0.6,
  });
  const pinkRoseMat = new THREE.MeshPhysicalMaterial({
    color: '#f472b6',
    emissive: '#9d174d',
    emissiveIntensity: 0.2,
    roughness: 0.28,
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.45 });

  // 5 layered roses in the bouquet
  const roseOffsets = [
    [0, 0.5, 0],
    [-0.12, 0.46, 0.08],
    [0.12, 0.46, 0.08],
    [-0.08, 0.47, -0.1],
    [0.09, 0.47, -0.1],
  ];
  roseOffsets.forEach(([x, y, z], idx) => {
    const rGroup = new THREE.Group();
    const outer = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.055, 0.022, 28, 6, 2, 3),
      idx % 2 === 0 ? roseMat : pinkRoseMat
    );
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), leafMat);
    leaf.scale.set(1.3, 0.3, 0.7);
    leaf.position.y = -0.05;
    rGroup.add(outer, leaf);
    rGroup.position.set(x, y, z);
    bouquet.add(rGroup);
  });

  // Floating glowing promise heart above bouquet
  const promiseHeart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createHeartShape(0.09), {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({
      color: '#fde68a',
      emissive: '#f59e0b',
      emissiveIntensity: 0.65,
      metalness: 0.75,
      roughness: 0.2,
    })
  );
  promiseHeart.geometry.center();
  promiseHeart.position.y = 0.78;
  bouquet.add(promiseHeart);

  let visibleTarget = false;
  let showProgress = 0;

  return {
    group: bouquet,
    setVisible(vis) {
      visibleTarget = vis;
      if (vis) bouquet.visible = true;
    },
    update(dt, elapsed) {
      showProgress = THREE.MathUtils.lerp(showProgress, visibleTarget ? 1 : 0, dt * 4);
      bouquet.scale.setScalar(Math.max(0.001, showProgress));
      if (!visibleTarget && showProgress < 0.02) {
        bouquet.visible = false;
      }
      bouquet.position.y = 0.04 + Math.sin(elapsed * 2) * 0.025;
      promiseHeart.rotation.y = elapsed * 1.8;
      promiseHeart.position.y = 0.78 + Math.sin(elapsed * 2.5) * 0.04;
    },
  };
}
