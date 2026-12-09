import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

function createStarShape(outerR = 0.06, innerR = 0.026, points = 5) {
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

function createHeartShape(scale = 0.08) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.8 * scale);
  shape.bezierCurveTo(1.2 * scale, -0.1 * scale, 1.3 * scale, 1.0 * scale, 0.55 * scale, 1.0 * scale);
  shape.bezierCurveTo(0.2 * scale, 1.0 * scale, 0, 0.72 * scale, 0, 0.52 * scale);
  shape.bezierCurveTo(0, 0.72 * scale, -0.2 * scale, 1.0 * scale, -0.55 * scale, 1.0 * scale);
  shape.bezierCurveTo(-1.3 * scale, 1.0 * scale, -1.2 * scale, -0.1 * scale, 0, -0.8 * scale);
  return shape;
}

/**
 * Builds an upgraded stylized 3D character standing on an ornate glowing crescent moon pedestal.
 * If `avatarGlbUrl` is provided, loads the external .glb model (Avaturn/Meshy/Tripo3D)
 * and mounts it onto the same pedestal with gentle floating & click-wave reactions.
 */
export function createAvatarRig(config) {
  const root = new THREE.Group();
  root.name = 'avatarRoot';

  // --- Ornate Crescent Moon & Starlight Pedestal ---
  const pedestal = new THREE.Group();
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.62, -Math.PI * 0.74, Math.PI * 0.74, false);
  moonShape.absarc(0.46, 0, 1.28, Math.PI * 0.66, -Math.PI * 0.66, true);

  const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 40,
  });
  moonGeo.center();
  const moonMat = new THREE.MeshPhysicalMaterial({
    color: '#ffe8b8',
    emissive: '#d97706',
    emissiveIntensity: 0.28,
    roughness: 0.22,
    metalness: 0.45,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.rotation.x = Math.PI / 2;
  moonMesh.rotation.z = -0.35;
  moonMesh.position.y = -0.16;
  pedestal.add(moonMesh);

  // Translucent iridescent moonstone stage disc in the center
  const stageDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.96, 0.08, 36),
    new THREE.MeshPhysicalMaterial({
      color: '#fbcfe8',
      emissive: '#db2777',
      emissiveIntensity: 0.22,
      roughness: 0.15,
      metalness: 0.15,
      transparent: true,
      opacity: 0.65,
      clearcoat: 0.8,
    })
  );
  stageDisc.position.set(-0.08, -0.04, 0);
  pedestal.add(stageDisc);

  // Double orbiting glowing halo rings + dangling little stars
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.82, 0.022, 12, 72),
    new THREE.MeshBasicMaterial({ color: '#f9a8d4', transparent: true, opacity: 0.6 })
  );
  haloRing.rotation.x = Math.PI / 2 + 0.14;
  haloRing.position.y = -0.04;
  pedestal.add(haloRing);

  const innerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.015, 10, 56),
    new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.7 })
  );
  innerHalo.rotation.x = Math.PI / 2;
  innerHalo.position.set(-0.08, 0.01, 0);
  pedestal.add(innerHalo);

  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.08, 0.035), {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  starGeo.center();
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: '#fde68a',
    emissive: '#f59e0b',
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.8,
  });

  const moonStars = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(starGeo, goldTrimMat);
    const a = -0.9 + i * 0.62;
    s.position.set(Math.cos(a) * 1.48 - 0.15, 0.08 + (i % 2) * 0.14, Math.sin(a) * 1.48);
    pedestal.add(s);
    moonStars.push(s);
  }
  root.add(pedestal);

  // --- Character Holder ---
  const characterHolder = new THREE.Group();
  characterHolder.position.set(-0.06, 0.02, 0);
  root.add(characterHolder);

  const style = config.avatarStyle || {};
  const skinMat = new THREE.MeshPhysicalMaterial({
    color: style.skinColor || '#f5cbb7',
    roughness: 0.48,
    metalness: 0.02,
    clearcoat: 0.12,
  });
  const hairMat = new THREE.MeshPhysicalMaterial({
    color: style.hairColor || '#2a1b18',
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.25,
    clearcoatRoughness: 0.4,
  });
  const dressMat = new THREE.MeshPhysicalMaterial({
    color: style.dressColor || '#e879a0',
    emissive: '#831843',
    emissiveIntensity: 0.16,
    roughness: 0.32,
    metalness: 0.1,
    sheen: 0.7,
    sheenColor: new THREE.Color('#fbcfe8'),
  });
  const tulleMat = new THREE.MeshPhysicalMaterial({
    color: '#fce7f3',
    emissive: '#f472b6',
    emissiveIntensity: 0.18,
    roughness: 0.25,
    transparent: true,
    opacity: 0.88,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: style.accentColor || '#ffd28e',
    emissive: '#d97706',
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.78,
  });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: style.eyeColor || '#231715',
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#fb7185',
    transparent: true,
    opacity: 0.45,
  });

  const procedural = new THREE.Group();
  procedural.name = 'proceduralAvatar';

  // Cute Mary-Jane shoes with gold buckle
  const shoeGeo = new THREE.SphereGeometry(0.105, 18, 14);
  shoeGeo.scale(1, 0.62, 1.38);
  const leftShoe = new THREE.Mesh(shoeGeo, dressMat);
  leftShoe.position.set(-0.13, 0.065, 0.04);
  const rightShoe = new THREE.Mesh(shoeGeo, dressMat);
  rightShoe.position.set(0.13, 0.065, 0.04);
  procedural.add(leftShoe, rightShoe);

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.06, 0.28, 10, 14);
  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.set(-0.13, 0.25, 0);
  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.set(0.13, 0.25, 0);
  procedural.add(leftLeg, rightLeg);

  // Sculpted flared A-line gown via LatheGeometry + delicate tulle hem trim
  const skirtPoints = [
    new THREE.Vector2(0.49, 0.0),
    new THREE.Vector2(0.46, 0.14),
    new THREE.Vector2(0.37, 0.34),
    new THREE.Vector2(0.28, 0.52),
    new THREE.Vector2(0.21, 0.68),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPoints, 36), dressMat);
  skirt.position.y = 0.29;
  procedural.add(skirt);

  const hemRuffle = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.032, 12, 40), tulleMat);
  hemRuffle.rotation.x = Math.PI / 2;
  hemRuffle.position.y = 0.3;
  procedural.add(hemRuffle);

  // Gold ribbon waist belt + front bow
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.028, 12, 36), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.96;
  procedural.add(belt);

  const beltGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), accentMat);
  beltGem.position.set(0, 0.96, 0.23);
  beltGem.scale.set(1.1, 1.1, 0.5);
  procedural.add(beltGem);

  // Sculpted bodice + sweetheart collar trim
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.215, 0.33, 28), dressMat);
  torso.position.y = 1.13;
  procedural.add(torso);

  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 28), tulleMat);
  collarTrim.rotation.x = Math.PI / 2 + 0.15;
  collarTrim.position.y = 1.27;
  procedural.add(collarTrim);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.14, 16), skinMat);
  neck.position.y = 1.34;
  procedural.add(neck);

  // Puff sleeves + arms + cute hands + glowing heart charm in left hand
  const puffGeo = new THREE.SphereGeometry(0.092, 16, 14);
  const armGeo = new THREE.CapsuleGeometry(0.05, 0.28, 8, 12);
  const handGeo = new THREE.SphereGeometry(0.055, 14, 12);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.23, 1.24, 0);
  const leftPuff = new THREE.Mesh(puffGeo, tulleMat);
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.y = -0.18;
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.y = -0.35;
  const heldHeart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(createHeartShape(0.08), {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    }),
    new THREE.MeshStandardMaterial({
      color: '#fb7185',
      emissive: '#e11d48',
      emissiveIntensity: 0.55,
      roughness: 0.2,
    })
  );
  heldHeart.geometry.center();
  heldHeart.position.set(0.02, -0.39, 0.08);
  leftArmPivot.rotation.set(-0.25, 0, -0.24);
  leftArmPivot.add(leftPuff, leftArm, leftHand, heldHeart);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.23, 1.24, 0);
  const rightPuff = new THREE.Mesh(puffGeo, tulleMat);
  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.y = -0.18;
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.y = -0.35;
  rightArmPivot.rotation.z = 0.24;
  rightArmPivot.add(rightPuff, rightArm, rightHand);

  procedural.add(leftArmPivot, rightArmPivot);

  // --- Expressive Head Group (tracks cursor gently) ---
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.67;

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 36, 32), skinMat);
  headMesh.scale.set(1.02, 1.01, 0.96);
  headGroup.add(headMesh);

  // Cute tiny button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), skinMat);
  nose.position.set(0, -0.025, 0.308);
  headGroup.add(nose);

  // Expressive glossy eyes with dual catchlights
  const eyeGeo = new THREE.SphereGeometry(0.046, 18, 18);
  const bigSparkleGeo = new THREE.SphereGeometry(0.016, 10, 10);
  const smallSparkleGeo = new THREE.SphereGeometry(0.009, 8, 8);
  const highlightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const buildEye = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.025, 0.282);
    const iris = new THREE.Mesh(eyeGeo, eyeMat);
    iris.scale.set(0.95, 1.12, 0.72);
    const s1 = new THREE.Mesh(bigSparkleGeo, highlightMat);
    s1.position.set(0.015, 0.02, 0.032);
    const s2 = new THREE.Mesh(smallSparkleGeo, highlightMat);
    s2.position.set(-0.014, -0.016, 0.032);
    g.add(iris, s1, s2);
    return g;
  };
  const leftEyeGroup = buildEye(-0.115);
  const rightEyeGroup = buildEye(0.115);
  headGroup.add(leftEyeGroup, rightEyeGroup);

  // Blush cheeks
  const blushGeo = new THREE.CircleGeometry(0.056, 20);
  const leftBlush = new THREE.Mesh(blushGeo, blushMat);
  leftBlush.position.set(-0.185, -0.048, 0.264);
  leftBlush.rotation.y = -0.45;
  const rightBlush = new THREE.Mesh(blushGeo, blushMat);
  rightBlush.position.set(0.185, -0.048, 0.264);
  rightBlush.rotation.y = 0.45;
  headGroup.add(leftBlush, rightBlush);

  // Sweet curved smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.052, 0.011, 8, 22, Math.PI * 0.8),
    new THREE.MeshBasicMaterial({ color: '#be185d' })
  );
  smile.position.set(0, -0.08, 0.295);
  smile.rotation.z = Math.PI + 0.31;
  headGroup.add(smile);

  // Sculpted layered hairstyle (swept part + wavy locks + flowing back waves + star tiara clip)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.348, 32, 26, 0, Math.PI * 2, 0, Math.PI * 0.45),
    hairMat
  );
  hairCrown.position.set(0, 0.06, -0.045);
  hairCrown.rotation.x = -0.28;
  headGroup.add(hairCrown);

  // Swept front bangs framing forehead without blocking eyes
  const bangLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 8, 12), hairMat);
  bangLeft.position.set(-0.14, 0.23, 0.21);
  bangLeft.rotation.set(0.25, 0, 0.92);
  const bangRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.16, 8, 12), hairMat);
  bangRight.position.set(0.14, 0.23, 0.21);
  bangRight.rotation.set(0.25, 0, -0.92);
  headGroup.add(bangLeft, bangRight);

  // Flowing back hair waves
  const backHair = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 0.78, 28, 1, false, Math.PI * 0.56, Math.PI * 0.88),
    hairMat
  );
  backHair.position.set(0, -0.25, -0.08);
  headGroup.add(backHair);

  // Layered side curls
  const lockGeo = new THREE.CapsuleGeometry(0.072, 0.34, 8, 12);
  const leftLock = new THREE.Mesh(lockGeo, hairMat);
  leftLock.position.set(-0.28, -0.1, 0.12);
  leftLock.rotation.z = 0.15;
  const rightLock = new THREE.Mesh(lockGeo, hairMat);
  rightLock.position.set(0.28, -0.1, 0.12);
  rightLock.rotation.z = -0.15;
  headGroup.add(leftLock, rightLock);

  // Mini celestial tiara / star hairpin
  const tiaraBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.016, 10, 32, Math.PI * 0.85),
    accentMat
  );
  tiaraBand.position.set(0, 0.16, 0.04);
  tiaraBand.rotation.set(-0.45, 0, Math.PI * 0.08);
  const tiaraStar = new THREE.Mesh(starGeo, accentMat);
  tiaraStar.scale.setScalar(0.82);
  tiaraStar.position.set(0, 0.34, 0.17);
  tiaraStar.rotation.x = -0.25;
  headGroup.add(tiaraBand, tiaraStar);

  procedural.add(headGroup);
  characterHolder.add(procedural);

  // Invisible hit mesh for easy clicking on avatar
  const hitBox = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.75, 2.2, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.y = 1.05;
  hitBox.userData = { interactiveType: 'avatar' };
  root.add(hitBox);

  let loadedModel = null;
  if (config.avatarGlbUrl) {
    const loader = new GLTFLoader();
    loader.load(
      config.avatarGlbUrl,
      (gltf) => {
        loadedModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(loadedModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0 ? 1.95 / size.y : 1;
        loadedModel.scale.setScalar(scale);
        box.setFromObject(loadedModel);
        loadedModel.position.y = -box.min.y;
        procedural.visible = false;
        characterHolder.add(loadedModel);
      },
      undefined,
      () => {
        // Keep procedural avatar gracefully if .glb fails to load
      }
    );
  }

  let waveTimer = 0;
  let blinkTimer = 0;

  return {
    group: root,
    triggerWave() {
      waveTimer = 2.4;
    },
    update(dt, elapsed, pointerNdc) {
      root.position.y = Math.sin(elapsed * 1.4) * 0.08;
      haloRing.rotation.z = elapsed * 0.35;
      innerHalo.rotation.z = -elapsed * 0.5;
      moonStars.forEach((s, idx) => {
        s.rotation.y = elapsed * 1.4 + idx;
      });

      const targetYaw = THREE.MathUtils.clamp(pointerNdc.x * 0.38, -0.45, 0.45);
      const targetPitch = THREE.MathUtils.clamp(-pointerNdc.y * 0.22, -0.22, 0.22);

      if (procedural.visible) {
        headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetYaw, dt * 5);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetPitch, dt * 5);
        heldHeart.rotation.y = elapsed * 2.2;

        blinkTimer += dt;
        const cycle = blinkTimer % 4.2;
        const isBlinking = cycle > 4.02;
        const eyeScaleY = isBlinking ? 0.12 : 1;
        leftEyeGroup.scale.y = THREE.MathUtils.lerp(leftEyeGroup.scale.y, eyeScaleY, dt * 28);
        rightEyeGroup.scale.y = THREE.MathUtils.lerp(rightEyeGroup.scale.y, eyeScaleY, dt * 28);

        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - dt);
          rightArmPivot.rotation.z = THREE.MathUtils.lerp(
            rightArmPivot.rotation.z,
            2.35 + Math.sin(elapsed * 14) * 0.35,
            dt * 12
          );
          headGroup.rotation.z = Math.sin(elapsed * 6) * 0.08;
        } else {
          rightArmPivot.rotation.z = THREE.MathUtils.lerp(
            rightArmPivot.rotation.z,
            0.24 + Math.sin(elapsed * 1.6) * 0.05,
            dt * 6
          );
          leftArmPivot.rotation.z = -0.24 - Math.sin(elapsed * 1.6) * 0.05;
          headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, 0, dt * 5);
        }
      } else if (loadedModel) {
        loadedModel.rotation.y = THREE.MathUtils.lerp(loadedModel.rotation.y, targetYaw * 0.6, dt * 4);
      }
    },
  };
}
