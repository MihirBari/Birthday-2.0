import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

function createMandalaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.translate(256, 256);

  // Outer filigree circles
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 238, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(249, 168, 212, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 214, 0, Math.PI * 2);
  ctx.stroke();

  // 16 Lotus petals around mandala ring
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.rotate((i / 16) * Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.75)' : 'rgba(244, 114, 182, 0.65)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -150);
    ctx.quadraticCurveTo(22, -195, 0, -230);
    ctx.quadraticCurveTo(-22, -195, 0, -150);
    ctx.stroke();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -238, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Inner sacred geometry star
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i / 12) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -95);
    ctx.lineTo(28, -148);
    ctx.lineTo(0, -160);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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

/**
 * Lofts a smooth elliptical cross-section along a 3D Catmull-Rom curve.
 */
function createLoftedCurveGeometry(points, profileFn, tubularSegments = 28, radialSegments = 14) {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);

  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const p = curve.getPointAt(t);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    const { rx, rz } = profileFn(t);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cos = Math.cos(v);
      const sin = Math.sin(v);

      positions.push(
        p.x + rx * cos * n.x + rz * sin * b.x,
        p.y + rx * cos * n.y + rz * sin * b.y,
        p.z + rx * cos * n.z + rz * sin * b.z
      );
      uvs.push(j / radialSegments, 1 - t);
    }
  }

  const rowStride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * rowStride + j;
      const b = (i + 1) * rowStride + j;
      const c = (i + 1) * rowStride + (j + 1);
      const d = i * rowStride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a flat pleated cloth ribbon (saree pallu) following the body surface contour.
 */
function createClothRibbonGeometry(points, widthAt, thickness = 0.014, segments = 48) {
  const curve = new THREE.CatmullRomCurve3(points);
  const positions = [];
  const uvs = [];
  const indices = [];
  const radialSegs = 14;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();

    const radial = new THREE.Vector3(p.x, 0, p.z);
    if (radial.lengthSq() < 0.0001) radial.set(0, 0, 1);
    radial.normalize();

    const across = new THREE.Vector3().crossVectors(tangent, radial).normalize();
    const out = new THREE.Vector3().crossVectors(across, tangent).normalize();
    const halfW = widthAt(t) * 0.5;

    for (let j = 0; j <= radialSegs; j++) {
      const theta = (j / radialSegs) * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      // Subtle longitudinal pleat ridges across the pallu fabric
      const pleatRipple = Math.sin(c * Math.PI * 3.5) * 0.003 * (1 - Math.abs(c) * 0.4);
      positions.push(
        p.x + across.x * c * halfW + out.x * (s * thickness * 0.5 + pleatRipple),
        p.y + across.y * c * halfW + out.y * (s * thickness * 0.5 + pleatRipple),
        p.z + across.z * c * halfW + out.z * (s * thickness * 0.5 + pleatRipple)
      );
      uvs.push(j / radialSegs, 1 - t);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a soft, warm rounded-oval human head with gentle jawline, cheekbones, orbital contours, and nose.
 */
function createSculptedHeadGeometry(radius = 0.165) {
  const geo = new THREE.SphereGeometry(radius, 56, 42);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / radius;
    const ny = y / radius;
    const nz = z / radius;

    x *= 0.99;
    y *= 1.01;
    z *= 0.94;

    if (ny < 0.05) {
      const jawT = THREE.MathUtils.smoothstep(-ny, 0, 0.95);
      x *= 1 - 0.2 * jawT;
      const chinMask =
        Math.exp(-Math.pow(nx / 0.38, 2)) * Math.exp(-Math.pow((ny + 0.76) / 0.28, 2));
      z += radius * 0.052 * chinMask * Math.max(0, nz);
    }

    if (nz > 0.2) {
      const cheekMask =
        Math.exp(-Math.pow((Math.abs(nx) - 0.45) / 0.28, 2)) *
        Math.exp(-Math.pow((ny + 0.14) / 0.28, 2));
      z += radius * 0.058 * cheekMask;
      x += Math.sign(x) * radius * 0.026 * cheekMask;
    }

    if (nz > 0.55) {
      const socketMask =
        Math.exp(-Math.pow((Math.abs(nx) - 0.34) / 0.18, 2)) *
        Math.exp(-Math.pow((ny - 0.07) / 0.16, 2));
      z -= radius * 0.03 * socketMask;
    }

    if (nz > 0.72) {
      const bridgeMask =
        Math.exp(-Math.pow(nx / 0.11, 2)) *
        THREE.MathUtils.smoothstep(ny, -0.34, -0.06) *
        (1 - THREE.MathUtils.smoothstep(ny, 0.06, 0.26));
      const tipMask =
        Math.exp(-Math.pow(nx / 0.125, 2)) * Math.exp(-Math.pow((ny + 0.16) / 0.11, 2));
      z += radius * (0.06 * bridgeMask + 0.092 * tipMask);
    }

    if (nz > 0.68) {
      const mouthMask =
        Math.exp(-Math.pow(nx / 0.28, 2)) * Math.exp(-Math.pow((ny + 0.42) / 0.15, 2));
      z += radius * 0.035 * mouthMask;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a seamless middle-parted hair cap dipping cleanly behind the open forehead/face oval.
 */
function createSculptedHairCapGeometry(headRadius = 0.165) {
  const r = headRadius * 1.08;
  const geo = new THREE.SphereGeometry(r, 56, 42);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const nx = x / r;
    const ny = y / r;
    const nz = z / r;

    x *= 1.02;
    y *= 1.02;
    z *= 0.98;

    const partGroove =
      Math.exp(-Math.pow(nx / 0.085, 2)) * THREE.MathUtils.smoothstep(ny, 0.35, 0.86);
    y -= r * 0.044 * partGroove;

    const sideLift =
      Math.exp(-Math.pow((Math.abs(nx) - 0.32) / 0.26, 2)) *
      THREE.MathUtils.smoothstep(ny, 0.14, 0.82);
    y += r * 0.03 * sideLift;
    x += Math.sign(x) * r * 0.028 * sideLift;

    const foreheadThreshold = 0.66 - 0.26 * Math.min(1, Math.abs(nx) / 0.62);
    const inFaceWidth = 1 - THREE.MathUtils.smoothstep(Math.abs(nx), 0.46, 0.74);
    const belowHairline =
      1 - THREE.MathUtils.smoothstep(ny, foreheadThreshold - 0.1, foreheadThreshold + 0.08);
    const frontFaceMask = THREE.MathUtils.smoothstep(nz, 0.1, 0.42) * inFaceWidth * belowHairline;

    if (frontFaceMask > 0.001) {
      const tuck = 1 - 0.26 * frontFaceMask;
      x *= tuck;
      y *= tuck;
      z *= tuck;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a fitted sleeveless saree blouse with bust contour and soft sweetheart neckline.
 */
function createBlouseGeometry() {
  const profile = [
    new THREE.Vector2(0.132, 0.0),
    new THREE.Vector2(0.15, 0.075),
    new THREE.Vector2(0.184, 0.17),
    new THREE.Vector2(0.172, 0.26),
    new THREE.Vector2(0.136, 0.31),
  ];
  const geo = new THREE.LatheGeometry(profile, 48);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    x *= 1.07;
    z *= 0.82;

    // Sculpted natural bust projection on front (+Z)
    if (z > 0.04) {
      const bustMask =
        Math.exp(-Math.pow((Math.abs(x) - 0.074) / 0.056, 2)) *
        Math.exp(-Math.pow((y - 0.175) / 0.075, 2));
      z += 0.032 * bustMask;
      y -= 0.006 * bustMask;
    }

    // Gentle sweetheart scoop neckline at upper center chest
    if (z > 0.03 && y > 0.22) {
      const centerMask = Math.exp(-Math.pow(x / 0.075, 2));
      y -= 0.052 * centerMask * THREE.MathUtils.smoothstep(y, 0.22, 0.31);
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a draped saree skirt with natural hip/thigh curves and deep vertical front pleats.
 */
function createPleatedSkirtGeometry(profile, radialSegments = 88) {
  const geo = new THREE.LatheGeometry(profile, radialSegments);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    z *= 0.87;

    const angle = Math.atan2(x, z);
    // Deep graceful front saree pleats radiating from waist down to ankle hem
    const frontMask = Math.exp(-Math.pow((angle + 0.05) / 0.44, 2));
    const heightMask = THREE.MathUtils.smoothstep(y, 0.03, 0.94);
    const ripple =
      Math.sin(angle * 26) * 0.016 * frontMask * (0.5 + 0.5 * (1 - heightMask * 0.35));

    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const scale = (r + ripple) / r;
      x *= scale;
      z *= scale;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates rich woven hair strand color + bump textures so hair locks catch warm light.
 */
function createHairMaps(hairHex) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  ctx.fillStyle = hairHex;
  ctx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 160; i++) {
    const x = (i / 160) * 256;
    const warm = i % 5 === 0 ? 'rgba(92, 58, 44, 0.48)' : 'rgba(18, 12, 11, 0.55)';
    ctx.strokeStyle = warm;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let y = 0; y <= 256; y += 16) {
      const wx = x + Math.sin(y * 0.06 + i * 0.4) * 2.2;
      if (y === 0) ctx.moveTo(wx, y);
      else ctx.lineTo(wx, y);
    }
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? '#c8c8c8' : '#404040';
    bCtx.lineWidth = 1.2;
    bCtx.beginPath();
    for (let y = 0; y <= 256; y += 16) {
      const wx = x + Math.sin(y * 0.06 + i * 0.4) * 2.2;
      if (y === 0) bCtx.moveTo(wx, y);
      else bCtx.lineTo(wx, y);
    }
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Creates paired color + metallic maps for the royal purple saree with luminous gold polka dots & border.
 */
function createSareeMaps(baseHex, goldHex, withHemBorder = true) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 512;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  const metalCanvas = document.createElement('canvas');
  metalCanvas.width = 512;
  metalCanvas.height = 512;
  const mCtx = metalCanvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.5, '#542d8a');
  grad.addColorStop(1, '#311a54');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  mCtx.fillStyle = '#0c0c0c';
  mCtx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 4) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const cols = 12;
  const rows = 10;
  const maxDotY = withHemBorder ? 444 : 500;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offsetX = (r % 2) * (512 / cols / 2);
      const x = ((c + 0.5) * (512 / cols) + offsetX) % 512;
      const y = (r + 0.45) * (maxDotY / rows);
      if (y > maxDotY - 8) continue;

      ctx.fillStyle = goldHex;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 250, 232, 0.85)';
      ctx.beginPath();
      ctx.arc(x - 0.8, y - 0.8, 1.1, 0, Math.PI * 2);
      ctx.fill();

      mCtx.fillStyle = '#e8e8e8';
      mCtx.beginPath();
      mCtx.arc(x, y, 3.4, 0, Math.PI * 2);
      mCtx.fill();
    }
  }

  if (withHemBorder) {
    const borderTop = 460;
    ctx.fillStyle = '#d4a64e';
    ctx.fillRect(0, borderTop + 10, 512, 42);
    mCtx.fillStyle = '#e0e0e0';
    mCtx.fillRect(0, borderTop + 10, 512, 42);

    ctx.fillStyle = goldHex;
    for (let x = 0; x <= 512; x += 22) {
      ctx.beginPath();
      ctx.arc(x, borderTop + 12, 10, Math.PI, 0);
      ctx.fill();

      ctx.fillStyle = '#fff6dc';
      ctx.beginPath();
      ctx.arc(x, borderTop + 16, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = goldHex;

      mCtx.fillStyle = '#f2f2f2';
      mCtx.beginPath();
      mCtx.arc(x, borderTop + 12, 10, Math.PI, 0);
      mCtx.fill();
    }

    ctx.strokeStyle = '#fff3c9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, borderTop + 26);
    ctx.lineTo(512, borderTop + 26);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 4;

  const metalnessMap = new THREE.CanvasTexture(metalCanvas);
  metalnessMap.wrapS = THREE.RepeatWrapping;
  metalnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { map, metalnessMap };
}

function createSoftBlushTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  grad.addColorStop(0, 'rgba(222, 102, 114, 0.44)');
  grad.addColorStop(0.55, 'rgba(222, 102, 114, 0.16)');
  grad.addColorStop(1, 'rgba(222, 102, 114, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMehndiHandTexture(skinHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(116, 40, 22, 0.52)';
  ctx.fillStyle = 'rgba(116, 40, 22, 0.44)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(128, 128, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 14, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * 42, 128 + Math.sin(a) * 42, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Enhances a loaded `.glb` model:
 * - If untextured clay, applies height-based saree/skin/hair/gold vertex colors.
 * - If photo-textured (like Tripo/Hunyuan/Meshy `.glb`), softens harsh metalness, prevents dark
 *   self-shadowing on the face, and adds a subtle emissiveMap lift so features stay clear and warm
 *   against the night cosmos.
 */
function enhanceLoadedGlbModel(model, style) {
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  box.getSize(size);
  const minY = box.min.y;
  const height = size.y || 1;

  const sareeCol = new THREE.Color(style.dressColor || '#462673');
  const skinCol = new THREE.Color(style.skinColor || '#dc9f7d');
  const hairCol = new THREE.Color(style.hairColor || '#241816');
  const goldCol = new THREE.Color(style.accentColor || '#f0cc7a');

  model.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    // Prevent harsh self-shadow blotches across her face & saree folds
    obj.receiveShadow = false;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((mat) => {
      if (!mat) return;

      const isUntexturedClay =
        !mat.map &&
        mat.color &&
        Math.abs(mat.color.r - mat.color.g) < 0.06 &&
        Math.abs(mat.color.g - mat.color.b) < 0.06;

      if (isUntexturedClay && obj.geometry?.attributes?.position) {
        const pos = obj.geometry.attributes.position;
        const colors = new Float32Array(pos.count * 3);
        const vWorld = new THREE.Vector3();
        const tmpCol = new THREE.Color();

        for (let i = 0; i < pos.count; i++) {
          vWorld.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
          const hNorm = (vWorld.y - minY) / height;

          if (hNorm > 0.84) {
            tmpCol.copy(
              vWorld.z > 0.02 && Math.abs(vWorld.x) < 0.14 && hNorm < 0.96 ? skinCol : hairCol
            );
          } else if (hNorm > 0.72) {
            tmpCol.copy(vWorld.z < -0.02 ? hairCol : skinCol);
          } else if (hNorm < 0.04) {
            tmpCol.copy(goldCol);
          } else {
            tmpCol.copy(Math.abs(vWorld.x) > 0.16 && hNorm > 0.42 ? skinCol : sareeCol);
          }
          colors[i * 3] = tmpCol.r;
          colors[i * 3 + 1] = tmpCol.g;
          colors[i * 3 + 2] = tmpCol.b;
        }

        obj.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        obj.material = new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          roughness: 0.52,
          metalness: 0.06,
          sheen: 0.55,
          sheenColor: new THREE.Color('#c4b5fd'),
        });
      } else if (mat.map) {
        // Photo-textured GLB: keep its baked texture crisp, warm, and well-lit in dark space
        mat.map.colorSpace = THREE.SRGBColorSpace;
        mat.map.needsUpdate = true;
        if (typeof mat.metalness === 'number') {
          mat.metalness = Math.min(mat.metalness, 0.08);
        }
        if (typeof mat.roughness === 'number') {
          mat.roughness = Math.max(mat.roughness, 0.58);
        }
        if ('envMapIntensity' in mat) {
          mat.envMapIntensity = 1.45;
        }
        if ('emissiveMap' in mat) {
          mat.emissiveMap = mat.map;
          mat.emissive = new THREE.Color('#fff5ee');
          mat.emissiveIntensity = 0.34;
        }
        mat.needsUpdate = true;
      }
    });
  });
}

/**
 * Builds a luminous, animated Three.js 3D model of Vanshika in her purple & gold saree,
 * silver maang tikka, wavy shoulder-length hair, purple bangles, and mehndi hands,
 * standing on an ornate glowing crescent moon pedestal.
 * Also supports loading & auto-colorizing/animating a custom clay or textured `.glb` via `avatarGlbUrl`.
 */
export function createAvatarRig(config, onModelProgress) {
  const root = new THREE.Group();
  root.name = 'avatarRoot';

  // --- Dedicated Studio Portrait Lighting on Avatar for Luminous Face, Hair & Saree ---
  const faceFillLight = new THREE.PointLight('#fff4eb', 3.4, 7.5);
  faceFillLight.position.set(0.55, 2.05, 1.95);
  const sareeFillLight = new THREE.PointLight('#ffe8f5', 1.85, 6.5);
  sareeFillLight.position.set(-0.65, 1.05, 1.85);
  const sareeRimLight = new THREE.PointLight('#e9d5ff', 2.8, 6.0);
  sareeRimLight.position.set(-0.4, 1.9, -1.25);
  root.add(faceFillLight, sareeFillLight, sareeRimLight);

  // --- Ornate Crescent Moon & Starlight Pedestal ---
  const pedestal = new THREE.Group();
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 1.64, -Math.PI * 0.74, Math.PI * 0.74, false);
  moonShape.absarc(0.46, 0, 1.29, Math.PI * 0.66, -Math.PI * 0.66, true);

  const moonGeo = new THREE.ExtrudeGeometry(moonShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 44,
  });
  moonGeo.center();
  const moonMat = new THREE.MeshPhysicalMaterial({
    color: '#ffe8b8',
    emissive: '#d97706',
    emissiveIntensity: 0.34,
    roughness: 0.2,
    metalness: 0.48,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });
  const moonMesh = new THREE.Mesh(moonGeo, moonMat);
  moonMesh.rotation.x = Math.PI / 2;
  moonMesh.rotation.z = -0.35;
  moonMesh.position.y = -0.16;
  moonMesh.receiveShadow = true;
  moonMesh.castShadow = true;
  pedestal.add(moonMesh);

  const stageMat = new THREE.MeshPhysicalMaterial({
    color: '#ddd6fe',
    emissive: '#7c3aed',
    emissiveIntensity: 0.28,
    roughness: 0.12,
    metalness: 0.16,
    transparent: true,
    opacity: 0.76,
    clearcoat: 0.85,
  });
  const stageDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.08, 40), stageMat);
  stageDisc.position.set(-0.08, -0.04, 0);
  stageDisc.receiveShadow = true;
  pedestal.add(stageDisc);

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.84, 0.024, 12, 72),
    new THREE.MeshBasicMaterial({ color: '#c4b5fd', transparent: true, opacity: 0.72 })
  );
  haloRing.rotation.x = Math.PI / 2 + 0.14;
  haloRing.position.y = -0.04;
  pedestal.add(haloRing);

  const innerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.016, 10, 56),
    new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.82 })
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
    emissiveIntensity: 0.65,
    roughness: 0.16,
    metalness: 0.85,
  });

  const moonStars = [];
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(starGeo, goldTrimMat);
    const a = -0.9 + i * 0.62;
    s.position.set(Math.cos(a) * 1.48 - 0.15, 0.08 + (i % 2) * 0.14, Math.sin(a) * 1.48);
    pedestal.add(s);
    moonStars.push(s);
  }

  // Golden Mandala Halo beneath the crescent moon pedestal
  const mandalaPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({
      map: createMandalaTexture(),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })
  );
  mandalaPlane.rotation.x = -Math.PI / 2;
  mandalaPlane.position.set(-0.08, -0.34, 0);
  pedestal.add(mandalaPlane);

  // Delicate floating diyas (golden tea-lights) along the outer crescent aura
  const diyas = [];
  const diyaBowlGeo = new THREE.CylinderGeometry(0.065, 0.04, 0.036, 14);
  const diyaFlameGeo = new THREE.ConeGeometry(0.022, 0.065, 10);
  const diyaFlameMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
  for (let i = 0; i < 5; i++) {
    const dGroup = new THREE.Group();
    const bowl = new THREE.Mesh(diyaBowlGeo, goldTrimMat);
    const flame = new THREE.Mesh(diyaFlameGeo, diyaFlameMat);
    flame.position.y = 0.048;
    dGroup.add(bowl, flame);
    const angle = -Math.PI * 0.62 + i * 0.62;
    dGroup.position.set(Math.cos(angle) * 1.72 - 0.1, -0.02, Math.sin(angle) * 1.72);
    pedestal.add(dGroup);
    diyas.push({ group: dGroup, flame, baseY: -0.02, offset: i * 1.3 });
  }
  root.add(pedestal);

  // --- Character Holder ---
  const characterHolder = new THREE.Group();
  characterHolder.position.set(-0.06, 0.02, 0);
  root.add(characterHolder);

  const style = config.avatarStyle || {};
  const skinColor = style.skinColor || '#dc9f7d';
  const sareeColor = style.dressColor || '#462673';
  const goldColor = style.accentColor || '#f0cc7a';

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: skinColor,
    roughness: 0.45,
    metalness: 0.01,
    clearcoat: 0.08,
    sheen: 0.28,
    sheenColor: new THREE.Color('#ffdfd0'),
  });
  const mehndiHandMat = new THREE.MeshPhysicalMaterial({
    map: createMehndiHandTexture(skinColor),
    roughness: 0.48,
    metalness: 0.01,
  });
  const hairMaps = createHairMaps(style.hairColor || '#241816');
  const hairMat = new THREE.MeshPhysicalMaterial({
    map: hairMaps.map,
    bumpMap: hairMaps.bumpMap,
    bumpScale: 0.008,
    roughness: 0.42,
    metalness: 0.05,
    clearcoat: 0.28,
    clearcoatRoughness: 0.42,
    sheen: 0.3,
    sheenColor: new THREE.Color('#6b483a'),
  });

  const skirtMaps = createSareeMaps(sareeColor, goldColor, true);
  const sareeSkirtMat = new THREE.MeshPhysicalMaterial({
    map: skirtMaps.map,
    metalnessMap: skirtMaps.metalnessMap,
    emissive: '#241142',
    emissiveIntensity: 0.14,
    roughness: 0.52,
    metalness: 0.65,
    sheen: 0.95,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#c084fc'),
  });

  const palluMaps = createSareeMaps(sareeColor, goldColor, false);
  const palluMat = new THREE.MeshPhysicalMaterial({
    map: palluMaps.map,
    metalnessMap: palluMaps.metalnessMap,
    emissive: '#241142',
    emissiveIntensity: 0.14,
    roughness: 0.52,
    metalness: 0.65,
    sheen: 0.95,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color('#c084fc'),
  });

  const blouseMat = new THREE.MeshPhysicalMaterial({
    color: sareeColor,
    emissive: '#22103d',
    emissiveIntensity: 0.14,
    roughness: 0.56,
    metalness: 0.05,
    sheen: 0.85,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color('#a855f7'),
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: goldColor,
    emissive: '#d97706',
    emissiveIntensity: 0.34,
    roughness: 0.22,
    metalness: 0.82,
  });
  const silverTikkaMat = new THREE.MeshStandardMaterial({
    color: '#f8fafc',
    emissive: '#e2e8f0',
    emissiveIntensity: 0.4,
    roughness: 0.12,
    metalness: 0.92,
  });
  const bangleMat = new THREE.MeshPhysicalMaterial({
    color: style.bangleColor || '#6d3fd4',
    emissive: '#6d28d9',
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.25,
    clearcoat: 0.9,
  });
  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: '#fffaf5',
    roughness: 0.1,
    metalness: 0.08,
    clearcoat: 1.0,
    iridescence: 0.6,
  });
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: '#faf5f0',
    roughness: 0.15,
    clearcoat: 0.55,
  });
  const irisMat = new THREE.MeshPhysicalMaterial({
    color: style.eyeColor || '#2a1812',
    roughness: 0.06,
    clearcoat: 1.0,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: '#0c0807' });
  const blushMat = new THREE.MeshBasicMaterial({
    map: createSoftBlushTexture(),
    transparent: true,
    depthWrite: false,
  });

  const procedural = new THREE.Group();
  procedural.name = 'proceduralAvatar';

  // Upper body pivot for natural idle sway & breathing
  const upperBodyGroup = new THREE.Group();
  upperBodyGroup.position.y = 1.04;
  procedural.add(upperBodyGroup);

  // --- Sandals peeking softly under the floor-length saree hem ---
  const sandalGeo = new THREE.SphereGeometry(0.056, 14, 10);
  sandalGeo.scale(0.78, 0.36, 1.35);
  const leftSandal = new THREE.Mesh(sandalGeo, goldMat);
  leftSandal.position.set(-0.072, 0.022, 0.11);
  const rightSandal = new THREE.Mesh(sandalGeo, goldMat);
  rightSandal.position.set(0.072, 0.022, 0.11);
  procedural.add(leftSandal, rightSandal);

  // --- Gracefully Contoured Floor-Length Saree Skirt ---
  const skirtPoints = [
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.268, 0.14),
    new THREE.Vector2(0.228, 0.42),
    new THREE.Vector2(0.224, 0.72),
    new THREE.Vector2(0.205, 0.88),
    new THREE.Vector2(0.152, 1.0),
  ];
  const skirt = new THREE.Mesh(createPleatedSkirtGeometry(skirtPoints, 88), sareeSkirtMat);
  skirt.position.y = 0.03;
  procedural.add(skirt);

  // Scalloped champagne-gold hem trim
  const hemBorder = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.012, 10, 64), goldMat);
  hemBorder.rotation.x = Math.PI / 2;
  hemBorder.scale.set(1, 0.87, 1);
  hemBorder.position.y = 0.042;
  procedural.add(hemBorder);

  // Flowing lower saree pallu drape sweeping diagonally across hips toward the front pleats
  const lowerPalluCurve = [
    new THREE.Vector3(-0.145, 0.96, 0.125),
    new THREE.Vector3(-0.04, 0.72, 0.185),
    new THREE.Vector3(0.05, 0.44, 0.212),
    new THREE.Vector3(0.08, 0.14, 0.242),
  ];
  const lowerPallu = new THREE.Mesh(
    createClothRibbonGeometry(
      lowerPalluCurve,
      (t) => THREE.MathUtils.lerp(0.16, 0.2, Math.sin(t * Math.PI * 0.8)),
      0.014,
      32
    ),
    palluMat
  );
  procedural.add(lowerPallu);

  const lowerPalluGoldBorder = new THREE.Mesh(
    createLoftedCurveGeometry(
      [
        new THREE.Vector3(-0.16, 0.95, 0.132),
        new THREE.Vector3(-0.075, 0.72, 0.195),
        new THREE.Vector3(0.005, 0.44, 0.222),
        new THREE.Vector3(0.025, 0.13, 0.252),
      ],
      () => ({ rx: 0.009, rz: 0.0055 }),
      30,
      10
    ),
    goldMat
  );
  procedural.add(lowerPalluGoldBorder);

  // Diagonal saree waist wrap
  const waistDrape = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.016, 10, 42), blouseMat);
  waistDrape.rotation.set(Math.PI / 2 + 0.15, 0.12, 0);
  waistDrape.scale.set(1.01, 0.86, 1);
  waistDrape.position.y = 1.025;
  procedural.add(waistDrape);

  // --- Upper Body Group (relative y = 0 corresponds to world y = 1.04) ---
  const midriff = new THREE.Mesh(new THREE.CylinderGeometry(0.134, 0.15, 0.14, 32), skinMat);
  midriff.scale.set(1.02, 1, 0.84);
  midriff.position.y = 0.04;
  upperBodyGroup.add(midriff);

  const blouse = new THREE.Mesh(createBlouseGeometry(), blouseMat);
  blouse.position.y = 0.09;
  upperBodyGroup.add(blouse);

  // Smooth upper chest/clavicle & slender neck
  const chestSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.132, 0.11, 28), skinMat);
  chestSkin.scale.set(1.08, 1, 0.78);
  chestSkin.position.y = 0.395;
  upperBodyGroup.add(chestSkin);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.053, 0.11, 22), skinMat);
  neck.position.y = 0.47;
  upperBodyGroup.add(neck);

  // --- Flowing Flat-Ribbon Saree Pallu Across Front Torso & Left Shoulder (+X) ---
  const palluMainCurve = [
    new THREE.Vector3(-0.145, -0.04, 0.122),
    new THREE.Vector3(-0.06, 0.1, 0.156),
    new THREE.Vector3(0.048, 0.23, 0.16),
    new THREE.Vector3(0.115, 0.345, 0.082),
    new THREE.Vector3(0.125, 0.375, 0.015),
    new THREE.Vector3(0.132, 0.35, -0.065),
    new THREE.Vector3(0.145, 0.14, -0.155),
    new THREE.Vector3(0.14, -0.18, -0.175),
  ];
  const palluRibbon = new THREE.Mesh(
    createClothRibbonGeometry(
      palluMainCurve,
      (t) => THREE.MathUtils.lerp(0.14, 0.17, Math.sin(t * Math.PI)),
      0.015,
      48
    ),
    palluMat
  );
  upperBodyGroup.add(palluRibbon);

  // Scalloped champagne-gold embroidered border + pearl scallops along the front pallu edge
  const palluBorderPoints = [
    new THREE.Vector3(-0.16, -0.05, 0.13),
    new THREE.Vector3(-0.085, 0.06, 0.162),
    new THREE.Vector3(0.018, 0.19, 0.168),
    new THREE.Vector3(0.09, 0.335, 0.094),
    new THREE.Vector3(0.105, 0.37, 0.015),
    new THREE.Vector3(0.112, 0.345, -0.055),
    new THREE.Vector3(0.12, 0.14, -0.16),
  ];
  const palluGoldEdge = new THREE.Mesh(
    createLoftedCurveGeometry(palluBorderPoints, () => ({ rx: 0.0095, rz: 0.0055 }), 42, 10),
    goldMat
  );
  upperBodyGroup.add(palluGoldEdge);

  const scallopCurve = new THREE.CatmullRomCurve3(palluBorderPoints.slice(0, 5));
  const scallopBeadGeo = new THREE.SphereGeometry(0.0072, 8, 8);
  for (let i = 0; i <= 18; i++) {
    const pt = scallopCurve.getPointAt(i / 18);
    const bead = new THREE.Mesh(scallopBeadGeo, goldMat);
    bead.position.copy(pt).add(new THREE.Vector3(-0.006, 0, 0.004));
    upperBodyGroup.add(bead);
  }

  // --- Single-Piece Continuous Bare Arms with Sculpted Fingers, Mehndi & Bangles ---
  const buildArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.192, 0.35, 0);

    const armCurve =
      side === 1
        ? [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(side * 0.028, -0.11, -0.015),
            new THREE.Vector3(side * 0.032, -0.22, 0.005),
            new THREE.Vector3(-side * 0.025, -0.315, 0.092),
            new THREE.Vector3(-side * 0.092, -0.368, 0.148),
          ]
        : [
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(side * 0.024, -0.11, -0.008),
            new THREE.Vector3(side * 0.034, -0.22, 0.008),
            new THREE.Vector3(side * 0.024, -0.32, 0.032),
            new THREE.Vector3(side * 0.015, -0.405, 0.048),
          ];

    const armGeo = createLoftedCurveGeometry(
      armCurve,
      (t) => {
        const r = THREE.MathUtils.lerp(0.034, 0.023, t);
        return { rx: r, rz: r };
      },
      28,
      14
    );
    const armMesh = new THREE.Mesh(armGeo, skinMat);
    const shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 14), skinMat);

    const wristPos = armCurve[armCurve.length - 1];
    const preWrist = armCurve[armCurve.length - 2];
    const wristDir = new THREE.Vector3().subVectors(wristPos, preWrist).normalize();
    const wristQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      wristDir
    );

    const wristGroup = new THREE.Group();
    wristGroup.position.copy(wristPos);
    wristGroup.quaternion.copy(wristQuat);

    const bangleGroup = new THREE.Group();
    bangleGroup.position.y = 0.024;
    for (let b = 0; b < 6; b++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.0275, 0.0044, 8, 22),
        b === 2 || b === 4 ? goldMat : bangleMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = b * 0.008 - 0.02;
      bangleGroup.add(ring);
    }

    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 14), mehndiHandMat);
    palm.scale.set(0.84, 1.05, 0.48);
    palm.position.y = -0.024;

    for (let f = 0; f < 4; f++) {
      const fx = (f - 1.5) * 0.011;
      const flen = f === 1 || f === 2 ? 0.036 : 0.03;
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, flen, 6, 8), skinMat);
      finger.position.set(fx, -0.056, 0.002);
      finger.rotation.x = 0.14;
      wristGroup.add(finger);
    }

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.02, 6, 8), skinMat);
    thumb.position.set(-side * 0.024, -0.022, 0.012);
    thumb.rotation.z = side * 0.56;

    wristGroup.add(bangleGroup, palm, thumb);
    pivot.add(shoulderCap, armMesh, wristGroup);
    return { pivot, wristGroup };
  };

  const rightArmRig = buildArm(-1);
  rightArmRig.pivot.rotation.set(0.02, 0, -0.035);

  const leftArmRig = buildArm(1);
  leftArmRig.pivot.rotation.set(0.02, 0, 0.035);

  upperBodyGroup.add(rightArmRig.pivot, leftArmRig.pivot);

  // --- Sculpted Portrait Head Group (Surface-Projected Facial Features) ---
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.635;

  const headRadius = 0.165;
  const headMesh = new THREE.Mesh(createSculptedHeadGeometry(headRadius), skinMat);
  headMesh.updateMatrixWorld(true);
  headGroup.add(headMesh);

  const faceRaycaster = new THREE.Raycaster();
  const sampleFaceSurface = (x, y, fallbackZ = 0.145) => {
    faceRaycaster.set(new THREE.Vector3(x, y, 1.0), new THREE.Vector3(0, 0, -1));
    const hits = faceRaycaster.intersectObject(headMesh, false);
    if (hits.length > 0) {
      return { z: hits[0].point.z, normal: hits[0].face?.normal || new THREE.Vector3(0, 0, 1) };
    }
    return { z: fallbackZ, normal: new THREE.Vector3(0, 0, 1) };
  };

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), skinMat);
    ear.scale.set(0.45, 0.92, 0.65);
    ear.position.set(side * 0.162, -0.01, -0.008);
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), pearlMat);
    stud.position.set(side * 0.166, -0.032, 0.006);
    headGroup.add(ear, stud);
  });

  // Serene warm almond eyes with subtle gaze-tracking iris
  const buildEye = (side) => {
    const eyeX = side * 0.056;
    const eyeY = 0.014;
    const eyeSurface = sampleFaceSurface(eyeX, eyeY, 0.14);

    const g = new THREE.Group();
    g.position.set(eyeX, eyeY, eyeSurface.z + 0.003);
    g.rotation.y = side * 0.24;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.023, 20, 16), scleraMat);
    sclera.scale.set(1.18, 0.66, 0.44);

    const gazePivot = new THREE.Group();
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 18, 16), irisMat);
    iris.scale.set(0.98, 0.94, 0.46);
    iris.position.set(0, 0, 0.0055);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0076, 12, 12), pupilMat);
    pupil.scale.set(1, 1, 0.44);
    pupil.position.set(0, 0, 0.0094);

    const catchlight = new THREE.Mesh(
      new THREE.SphereGeometry(0.0038, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    catchlight.position.set(0.005, 0.0046, 0.012);
    gazePivot.add(iris, pupil, catchlight);

    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.024, 0.0036, 6, 18, Math.PI * 0.74),
      hairMat
    );
    lash.scale.set(1.08, 0.7, 1);
    lash.position.set(0, 0.002, 0.005);
    lash.rotation.z = 0.38;

    const lidPivot = new THREE.Group();
    const lidShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      skinMat
    );
    lidShell.scale.set(1.2, 0.72, 0.52);
    lidPivot.add(lidShell);
    lidPivot.rotation.x = -0.52;

    const browSurface = sampleFaceSurface(eyeX, eyeY + 0.032, 0.138);
    const brow = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.004, 6, 16, Math.PI * 0.5),
      hairMat
    );
    brow.position.set(0, 0.032, browSurface.z - eyeSurface.z + 0.005);
    brow.rotation.z = Math.PI * 0.25 - side * 0.06;

    g.add(sclera, gazePivot, lash, lidPivot, brow);
    return { group: g, lidPivot, gazePivot };
  };
  const leftEye = buildEye(-1);
  const rightEye = buildEye(1);
  headGroup.add(leftEye.group, rightEye.group);

  const blushGeo = new THREE.PlaneGeometry(0.068, 0.05);
  [-1, 1].forEach((side) => {
    const bx = side * 0.088;
    const by = -0.026;
    const bSurf = sampleFaceSurface(bx, by, 0.13);
    const blush = new THREE.Mesh(blushGeo, blushMat);
    blush.position.set(bx, by, bSurf.z + 0.003);
    blush.rotation.y = side * 0.52;
    headGroup.add(blush);
  });

  const lipMat = new THREE.MeshPhysicalMaterial({
    color: style.lipColor || '#b85468',
    roughness: 0.28,
    clearcoat: 0.38,
  });
  const mouthSurf = sampleFaceSurface(0, -0.066, 0.145);
  const smileCurve = new THREE.Mesh(
    new THREE.TorusGeometry(0.024, 0.0045, 8, 24, Math.PI * 0.66),
    lipMat
  );
  smileCurve.scale.set(1.1, 0.68, 0.55);
  smileCurve.position.set(0, -0.057, mouthSurf.z + 0.0035);
  smileCurve.rotation.z = Math.PI + 0.534;
  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10), lipMat);
  lowerLip.scale.set(1.45, 0.44, 0.55);
  lowerLip.position.set(0, -0.072, mouthSurf.z + 0.002);
  headGroup.add(smileCurve, lowerLip);

  // --- Seamless Sculpted Hair Cap + Animated Flowing Shoulder-Length Wavy Locks ---
  const hairCap = new THREE.Mesh(createSculptedHairCapGeometry(headRadius), hairMat);
  headGroup.add(hairCap);

  const hairLockGroups = [];
  [-1, 1].forEach((side) => {
    const lockGroup = new THREE.Group();
    const faceFrameGeo = createLoftedCurveGeometry(
      [
        new THREE.Vector3(side * 0.055, 0.15, 0.085),
        new THREE.Vector3(side * 0.138, 0.102, 0.102),
        new THREE.Vector3(side * 0.175, 0.01, 0.09),
        new THREE.Vector3(side * 0.184, -0.11, 0.072),
        new THREE.Vector3(side * 0.195, -0.23, 0.055),
        new THREE.Vector3(side * 0.175, -0.32, 0.048),
      ],
      (t) => ({
        rx: THREE.MathUtils.lerp(0.025, 0.036, Math.sin(t * Math.PI * 0.78)) * (1 - t * 0.42),
        rz: THREE.MathUtils.lerp(0.018, 0.026, Math.sin(t * Math.PI * 0.78)) * (1 - t * 0.45),
      }),
      26,
      12
    );

    const sideWaveGeo = createLoftedCurveGeometry(
      [
        new THREE.Vector3(side * 0.12, 0.112, 0.02),
        new THREE.Vector3(side * 0.186, 0.015, 0.035),
        new THREE.Vector3(side * 0.196, -0.12, 0.04),
        new THREE.Vector3(side * 0.204, -0.25, 0.025),
        new THREE.Vector3(side * 0.18, -0.35, 0.015),
      ],
      (t) => ({
        rx: 0.038 * (1 - t * 0.48),
        rz: 0.028 * (1 - t * 0.48),
      }),
      24,
      12
    );
    lockGroup.add(new THREE.Mesh(faceFrameGeo, hairMat), new THREE.Mesh(sideWaveGeo, hairMat));
    headGroup.add(lockGroup);
    hairLockGroups.push({ group: lockGroup, side });
  });

  const backCurtainGeo = createLoftedCurveGeometry(
    [
      new THREE.Vector3(0, 0.1, -0.095),
      new THREE.Vector3(0, -0.02, -0.155),
      new THREE.Vector3(0, -0.16, -0.165),
      new THREE.Vector3(0, -0.3, -0.145),
      new THREE.Vector3(0, -0.39, -0.125),
    ],
    (t) => ({
      rx: THREE.MathUtils.lerp(0.15, 0.19, Math.sin(t * Math.PI * 0.7)) * (1 - t * 0.2),
      rz: 0.044 * (1 - t * 0.48),
    }),
    24,
    16
  );
  headGroup.add(new THREE.Mesh(backCurtainGeo, hairMat));

  // --- Delicate Silver/Pearl Maang Tikka ---
  const tikkaTopSurf = sampleFaceSurface(0, 0.128, 0.12);
  const tikkaPendantSurf = sampleFaceSurface(0, 0.086, 0.145);
  const tikkaChainGeo = createLoftedCurveGeometry(
    [
      new THREE.Vector3(0, 0.168, 0.025),
      new THREE.Vector3(0, 0.156, 0.095),
      new THREE.Vector3(0, 0.128, tikkaTopSurf.z + 0.004),
      new THREE.Vector3(0, 0.092, tikkaPendantSurf.z + 0.004),
    ],
    () => ({ rx: 0.003, rz: 0.003 }),
    16,
    8
  );
  const tikkaChain = new THREE.Mesh(tikkaChainGeo, silverTikkaMat);

  const tikkaSetting = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0115, 0.0095, 0.005, 16),
    silverTikkaMat
  );
  tikkaSetting.rotation.x = Math.PI / 2 - 0.35;
  tikkaSetting.position.set(0, 0.086, tikkaPendantSurf.z + 0.003);

  const tikkaPearl = new THREE.Mesh(new THREE.SphereGeometry(0.0088, 14, 14), pearlMat);
  tikkaPearl.scale.set(0.95, 1.15, 0.72);
  tikkaPearl.position.set(0, 0.085, tikkaPendantSurf.z + 0.006);

  const tikkaDrop = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 10, 10), pearlMat);
  tikkaDrop.position.set(0, 0.07, tikkaPendantSurf.z + 0.006);

  headGroup.add(tikkaChain, tikkaSetting, tikkaPearl, tikkaDrop);

  upperBodyGroup.add(headGroup);
  procedural.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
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
  let gltfMixer = null;

  if (config.avatarGlbUrl) {
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    loader.setDRACOLoader(dracoLoader);
    loader.setMeshoptDecoder(MeshoptDecoder);
    loader.load(
      config.avatarGlbUrl,
      (gltf) => {
        loadedModel = gltf.scene;
        const box = new THREE.Box3().setFromObject(loadedModel);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0 ? 1.98 / size.y : 1;
        loadedModel.scale.setScalar(scale);
        box.setFromObject(loadedModel);
        const center = new THREE.Vector3();
        box.getCenter(center);
        loadedModel.position.set(-center.x, -box.min.y, -center.z);
        loadedModel.updateMatrixWorld(true);
        enhanceLoadedGlbModel(loadedModel, style);

        procedural.visible = false;
        characterHolder.add(loadedModel);

        if (gltf.animations?.length > 0) {
          gltfMixer = new THREE.AnimationMixer(loadedModel);
          const action = gltfMixer.clipAction(gltf.animations[0]);
          action.play();
        }
        dracoLoader.dispose();
        onModelProgress?.(100);
      },
      (xhr) => {
        if (xhr.total > 0) {
          onModelProgress?.(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      () => {
        // Keep procedural avatar gracefully if .glb fails to load
        dracoLoader.dispose();
        onModelProgress?.(100);
      }
    );
  } else {
    onModelProgress?.(100);
  }

  let waveTimer = 0;
  let blinkTimer = 0;

  return {
    group: root,
    triggerWave() {
      waveTimer = 2.6;
    },
    triggerTwirl() {
      waveTimer = 2.6;
    },
    triggerCelebrate() {
      waveTimer = 2.8;
    },
    update(dt, elapsed, pointerNdc) {
      root.position.y = Math.sin(elapsed * 1.45) * 0.085;
      haloRing.rotation.z = elapsed * 0.38;
      innerHalo.rotation.z = -elapsed * 0.55;
      mandalaPlane.rotation.z = elapsed * 0.12;
      diyas.forEach((d) => {
        d.group.position.y = d.baseY + Math.sin(elapsed * 2.2 + d.offset) * 0.028;
        const flick = 0.88 + Math.sin(elapsed * 18 + d.offset) * 0.14;
        d.flame.scale.set(1, flick, 1);
      });
      moonStars.forEach((s, idx) => {
        s.rotation.y = elapsed * 1.5 + idx;
        s.position.y = 0.08 + (idx % 2) * 0.14 + Math.sin(elapsed * 2.4 + idx) * 0.025;
      });

      const targetYaw = THREE.MathUtils.clamp(pointerNdc.x * 0.42, -0.48, 0.48);
      const targetPitch = THREE.MathUtils.clamp(-pointerNdc.y * 0.24, -0.24, 0.24);

      if (procedural.visible) {
        // Graceful breathing + subtle idle figure-8 weight shift
        const breath = Math.sin(elapsed * 2.1);
        characterHolder.scale.y = 1 + breath * 0.011;
        upperBodyGroup.rotation.z = Math.sin(elapsed * 0.95) * 0.024;
        upperBodyGroup.rotation.y = Math.sin(elapsed * 0.72) * 0.045;
        upperBodyGroup.position.y = 1.04 + breath * 0.004;

        // Smooth cursor-tracking head & eye gaze
        headGroup.rotation.y = THREE.MathUtils.lerp(
          headGroup.rotation.y,
          targetYaw + Math.sin(elapsed * 0.8) * 0.04,
          dt * 5
        );
        headGroup.rotation.x = THREE.MathUtils.lerp(
          headGroup.rotation.x,
          targetPitch + breath * 0.025,
          dt * 5
        );

        const eyeGazeX = THREE.MathUtils.clamp(pointerNdc.x * 0.004, -0.004, 0.004);
        const eyeGazeY = THREE.MathUtils.clamp(pointerNdc.y * 0.0025, -0.0025, 0.0025);
        leftEye.gazePivot.position.set(eyeGazeX, eyeGazeY, 0);
        rightEye.gazePivot.position.set(eyeGazeX, eyeGazeY, 0);

        // Soft cosmic breeze sway on wavy hair locks
        hairLockGroups.forEach(({ group, side }) => {
          group.rotation.z = side * 0.018 + Math.sin(elapsed * 1.85 + side) * 0.025;
        });

        // Natural eye blinks
        blinkTimer += dt;
        const cycle = blinkTimer % 4.0;
        const isBlinking = cycle > 3.84;
        const targetLidAngle = isBlinking ? 0.36 : -0.52;
        leftEye.lidPivot.rotation.x = THREE.MathUtils.lerp(
          leftEye.lidPivot.rotation.x,
          targetLidAngle,
          dt * 30
        );
        rightEye.lidPivot.rotation.x = THREE.MathUtils.lerp(
          rightEye.lidPivot.rotation.x,
          targetLidAngle,
          dt * 30
        );

        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - dt);
          const waveProgress = waveTimer / 2.6;
          // Joyful wave + gentle twirl + radiant stage glow
          rightArmRig.pivot.rotation.z = THREE.MathUtils.lerp(
            rightArmRig.pivot.rotation.z,
            -2.18 + Math.sin(elapsed * 14) * 0.25,
            dt * 12
          );
          leftArmRig.pivot.rotation.z = THREE.MathUtils.lerp(
            leftArmRig.pivot.rotation.z,
            0.12 + Math.sin(elapsed * 7) * 0.05,
            dt * 8
          );
          characterHolder.rotation.y = Math.sin(waveProgress * Math.PI * 2) * 0.38;
          headGroup.rotation.z = Math.sin(elapsed * 6) * 0.08;
          stageMat.emissiveIntensity = 0.28 + Math.sin(waveProgress * Math.PI) * 0.45;
        } else {
          rightArmRig.pivot.rotation.z = THREE.MathUtils.lerp(
            rightArmRig.pivot.rotation.z,
            -0.035 - Math.sin(elapsed * 1.6) * 0.03,
            dt * 6
          );
          leftArmRig.pivot.rotation.z = THREE.MathUtils.lerp(
            leftArmRig.pivot.rotation.z,
            0.035 + Math.sin(elapsed * 1.6) * 0.022,
            dt * 6
          );
          characterHolder.rotation.y = THREE.MathUtils.lerp(characterHolder.rotation.y, 0, dt * 5);
          headGroup.rotation.z = THREE.MathUtils.lerp(
            headGroup.rotation.z,
            Math.sin(elapsed * 0.9) * 0.025,
            dt * 5
          );
          stageMat.emissiveIntensity = THREE.MathUtils.lerp(stageMat.emissiveIntensity, 0.28, dt * 4);
        }
      } else if (loadedModel) {
        if (gltfMixer) gltfMixer.update(dt);
        const breath = Math.sin(elapsed * 2.0);
        characterHolder.scale.y = 1 + breath * 0.011;
        characterHolder.rotation.z = Math.sin(elapsed * 0.9) * 0.016;
        loadedModel.rotation.y = THREE.MathUtils.lerp(
          loadedModel.rotation.y,
          targetYaw * 0.58 + Math.sin(elapsed * 0.75) * 0.08,
          dt * 4
        );
        if (waveTimer > 0) {
          waveTimer = Math.max(0, waveTimer - dt);
          const p = 1 - waveTimer / 2.6;
          // Graceful celebratory spin + soft joyful bounce + radiant glow
          const spinEase = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          characterHolder.rotation.y = spinEase * Math.PI * 2;
          characterHolder.position.y = 0.02 + Math.sin(p * Math.PI) * 0.14;
          stageMat.emissiveIntensity = 0.28 + Math.sin(p * Math.PI) * 0.55;
          faceFillLight.intensity = 3.4 + Math.sin(p * Math.PI) * 1.1;
        } else {
          characterHolder.rotation.y = THREE.MathUtils.lerp(characterHolder.rotation.y, 0, dt * 5);
          characterHolder.position.y = THREE.MathUtils.lerp(characterHolder.position.y, 0.02, dt * 6);
          stageMat.emissiveIntensity = THREE.MathUtils.lerp(stageMat.emissiveIntensity, 0.28, dt * 4);
          faceFillLight.intensity = THREE.MathUtils.lerp(faceFillLight.intensity, 3.4, dt * 4);
        }
      }
    },
  };
}
