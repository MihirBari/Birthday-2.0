import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Builds a cute stylized 3D character standing on a glowing crescent moon pedestal.
 * If `avatarGlbUrl` is provided, loads the external .glb model (Avaturn/Meshy/Tripo3D)
 * and mounts it onto the same pedestal with gentle floating & click-wave reactions.
 */
export function createAvatarRig(config) {
  const root = new THREE.Group();
  root.name = 'avatarRoot';

  // --- Crescent Moon & Starlight Pedestal ---
  const pedestal = new THREE.Group();
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.55, -Math.PI * 0.72, Math.PI * 0.72, false);
  moonShape.absarc(0.45, 0, 1.25, Math.PI * 0.65, -Math.PI * 0.65, true);

  const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 32,
  });
  moonGeo.center();
  const moonMat = new THREE.MeshStandardMaterial({
    color: '#ffe8b6',
    emissive: '#e59f47',
    emissiveIntensity: 0.32,
    roughness: 0.25,
    metalness: 0.45,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.rotation.x = Math.PI / 2;
  moonMesh.rotation.z = -0.35;
  moonMesh.position.y = -0.15;
  pedestal.add(moonMesh);

  // Orbiting glowing halo ring around pedestal
  const ringGeo = new THREE.TorusGeometry(1.75, 0.02, 12, 64);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#f9a8d4',
    transparent: true,
    opacity: 0.55,
  });
  const haloRing = new THREE.Mesh(ringGeo, ringMat);
  haloRing.rotation.x = Math.PI / 2 + 0.14;
  haloRing.position.y = -0.05;
  pedestal.add(haloRing);
  root.add(pedestal);

  // --- Character Holder ---
  const characterHolder = new THREE.Group();
  characterHolder.position.y = 0.02;
  root.add(characterHolder);

  const style = config.avatarStyle || {};
  const skinMat = new THREE.MeshStandardMaterial({
    color: style.skinColor || '#f5cbb7',
    roughness: 0.55,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: style.hairColor || '#2a1b18',
    roughness: 0.5,
    metalness: 0.1,
  });
  const dressMat = new THREE.MeshStandardMaterial({
    color: style.dressColor || '#e879a0',
    emissive: '#7f1d4b',
    emissiveIntensity: 0.18,
    roughness: 0.35,
    metalness: 0.12,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: style.accentColor || '#ffd28e',
    emissive: '#d97706',
    emissiveIntensity: 0.3,
    roughness: 0.2,
    metalness: 0.7,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: style.eyeColor || '#231715',
    roughness: 0.15,
  });
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#fb7185',
    transparent: true,
    opacity: 0.45,
  });

  // Procedural stylized character parts (shown immediately, replaced if GLB loads)
  const procedural = new THREE.Group();
  procedural.name = 'proceduralAvatar';

  // Shoes
  const shoeGeo = new THREE.SphereGeometry(0.11, 16, 12);
  shoeGeo.scale(1, 0.65, 1.35);
  const leftShoe = new THREE.Mesh(shoeGeo, dressMat);
  leftShoe.position.set(-0.14, 0.07, 0.04);
  const rightShoe = new THREE.Mesh(shoeGeo, dressMat);
  rightShoe.position.set(0.14, 0.07, 0.04);
  procedural.add(leftShoe, rightShoe);

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.065, 0.28, 8, 12);
  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.set(-0.14, 0.26, 0);
  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.set(0.14, 0.26, 0);
  procedural.add(leftLeg, rightLeg);

  // Flowing A-line dress skirt
  const skirtGeo = new THREE.CylinderGeometry(0.22, 0.48, 0.68, 28);
  const skirt = new THREE.Mesh(skirtGeo, dressMat);
  skirt.position.y = 0.64;
  procedural.add(skirt);

  // Waist gold ribbon
  const beltGeo = new THREE.TorusGeometry(0.23, 0.035, 12, 32);
  const belt = new THREE.Mesh(beltGeo, accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.96;
  procedural.add(belt);

  // Bodice
  const torsoGeo = new THREE.CylinderGeometry(0.19, 0.22, 0.34, 24);
  const torso = new THREE.Mesh(torsoGeo, dressMat);
  torso.position.y = 1.13;
  procedural.add(torso);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 16), skinMat);
  neck.position.y = 1.34;
  procedural.add(neck);

  // Arms (pivoted at shoulders for waving!)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.24, 1.24, 0);
  const armGeo = new THREE.CapsuleGeometry(0.055, 0.34, 8, 12);
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.y = -0.18;
  leftArmPivot.rotation.z = -0.22;
  leftArmPivot.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.24, 1.24, 0);
  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.y = -0.18;
  rightArmPivot.rotation.z = 0.22;
  rightArmPivot.add(rightArm);
  procedural.add(leftArmPivot, rightArmPivot);

  // Head Group (tracks cursor gently)
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.66;

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 28), skinMat);
  headMesh.scale.set(1.0, 1.03, 0.96);
  headGroup.add(headMesh);

  // Eyes + sparkle highlights
  const eyeGeo = new THREE.SphereGeometry(0.042, 16, 16);
  const eyeHighlightGeo = new THREE.SphereGeometry(0.015, 10, 10);
  const highlightMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  const leftEyeGroup = new THREE.Group();
  leftEyeGroup.position.set(-0.115, 0.02, 0.285);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  const leftSparkle = new THREE.Mesh(eyeHighlightGeo, highlightMat);
  leftSparkle.position.set(0.015, 0.018, 0.036);
  leftEyeGroup.add(leftEye, leftSparkle);

  const rightEyeGroup = new THREE.Group();
  rightEyeGroup.position.set(0.115, 0.02, 0.285);
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  const rightSparkle = new THREE.Mesh(eyeHighlightGeo, highlightMat);
  rightSparkle.position.set(0.015, 0.018, 0.036);
  rightEyeGroup.add(rightEye, rightSparkle);
  headGroup.add(leftEyeGroup, rightEyeGroup);

  // Blush cheeks
  const blushGeo = new THREE.CircleGeometry(0.052, 18);
  const leftBlush = new THREE.Mesh(blushGeo, blushMat);
  leftBlush.position.set(-0.18, -0.05, 0.265);
  leftBlush.rotation.y = -0.45;
  const rightBlush = new THREE.Mesh(blushGeo, blushMat);
  rightBlush.position.set(0.18, -0.05, 0.265);
  rightBlush.rotation.y = 0.45;
  headGroup.add(leftBlush, rightBlush);

  // Cute smile arc
  const smileGeo = new THREE.TorusGeometry(0.058, 0.012, 8, 20, Math.PI * 0.85);
  const smileMat = new THREE.MeshBasicMaterial({ color: '#be185d' });
  const smile = new THREE.Mesh(smileGeo, smileMat);
  smile.position.set(0, -0.075, 0.295);
  smile.rotation.z = Math.PI + 0.22;
  headGroup.add(smile);

  // Layered Hair (tilted slightly back so her eyes and sparkles stay clear)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.345, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.46),
    hairMat
  );
  hairCrown.position.set(0, 0.06, -0.04);
  hairCrown.rotation.x = -0.26;
  headGroup.add(hairCrown);

  // Flowing back hair
  const backHairGeo = new THREE.CylinderGeometry(0.31, 0.39, 0.72, 24, 1, false, Math.PI * 0.58, Math.PI * 0.84);
  const backHair = new THREE.Mesh(backHairGeo, hairMat);
  backHair.position.set(0, -0.24, -0.08);
  headGroup.add(backHair);

  // Soft side bangs
  const lockGeo = new THREE.CapsuleGeometry(0.07, 0.28, 6, 10);
  const leftLock = new THREE.Mesh(lockGeo, hairMat);
  leftLock.position.set(-0.27, -0.08, 0.14);
  leftLock.rotation.z = 0.14;
  const rightLock = new THREE.Mesh(lockGeo, hairMat);
  rightLock.position.set(0.27, -0.08, 0.14);
  rightLock.rotation.z = -0.14;
  headGroup.add(leftLock, rightLock);

  // Gold star hairpin
  const hairpin = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), accentMat);
  hairpin.position.set(0.23, 0.18, 0.21);
  hairpin.scale.set(1, 1, 0.4);
  headGroup.add(hairpin);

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
        // Auto-normalize scale to ~1.95 units tall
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
      // Gentle cosmic hover on pedestal
      root.position.y = Math.sin(elapsed * 1.4) * 0.08;
      haloRing.rotation.z = elapsed * 0.35;

      // Subtle cursor tracking on head (or whole model if GLB)
      const targetYaw = THREE.MathUtils.clamp(pointerNdc.x * 0.38, -0.45, 0.45);
      const targetPitch = THREE.MathUtils.clamp(-pointerNdc.y * 0.22, -0.22, 0.22);

      if (procedural.visible) {
        headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, targetYaw, dt * 5);
        headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, targetPitch, dt * 5);

        // Periodic blinking
        blinkTimer += dt;
        const cycle = blinkTimer % 4.2;
        const isBlinking = cycle > 4.02;
        const eyeScaleY = isBlinking ? 0.12 : 1;
        leftEyeGroup.scale.y = THREE.MathUtils.lerp(leftEyeGroup.scale.y, eyeScaleY, dt * 28);
        rightEyeGroup.scale.y = THREE.MathUtils.lerp(rightEyeGroup.scale.y, eyeScaleY, dt * 28);

        // Wave animation when clicked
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
            0.22 + Math.sin(elapsed * 1.6) * 0.05,
            dt * 6
          );
          leftArmPivot.rotation.z = -0.22 - Math.sin(elapsed * 1.6) * 0.05;
          headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, 0, dt * 5);
        }
      } else if (loadedModel) {
        loadedModel.rotation.y = THREE.MathUtils.lerp(loadedModel.rotation.y, targetYaw * 0.6, dt * 4);
      }
    },
  };
}
