import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function latLngToVec3(lat, lng, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Idea #3: Interactive 3D Spinning Globe with glowing memory & bucket-list pins.
 */
export function PlacesGlobe({ places, selectedPlaceId, onSelectPlace }) {
  const mountRef = useRef(null);
  const onSelectRef = useRef(onSelectPlace);
  useEffect(() => {
    onSelectRef.current = onSelectPlace;
  }, [onSelectPlace]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
    camera.position.set(0, 0.85, 3.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotateSpeed = 0.65;

    scene.add(new THREE.AmbientLight('#ddd6fe', 0.9));
    const keyLight = new THREE.DirectionalLight('#fff5f8', 1.4);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const R = 1.15;

    // Translucent midnight-indigo planet sphere
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(R, 40, 32),
      new THREE.MeshPhysicalMaterial({
        color: '#1e1646',
        emissive: '#311a5e',
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.2,
        transparent: true,
        opacity: 0.9,
        clearcoat: 0.5,
      })
    );
    globeGroup.add(earth);

    // Delicate golden latitude & longitude wireframe grid
    const wire = new THREE.Mesh(
      new THREE.SphereGeometry(R + 0.008, 22, 14),
      new THREE.MeshBasicMaterial({
        color: '#a78bfa',
        wireframe: true,
        transparent: true,
        opacity: 0.22,
      })
    );
    globeGroup.add(wire);

    // Equatorial rose-gold ring
    const eqRing = new THREE.Mesh(
      new THREE.TorusGeometry(R + 0.18, 0.01, 8, 64),
      new THREE.MeshBasicMaterial({ color: '#fde68a', transparent: true, opacity: 0.38 })
    );
    eqRing.rotation.x = Math.PI / 2 + 0.25;
    globeGroup.add(eqRing);

    // Glowing pins for each place
    const pinMeshes = [];
    const pinGeos = new THREE.SphereGeometry(0.055, 16, 16);
    const stemGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8);

    places.forEach((place) => {
      const surfacePos = latLngToVec3(place.lat, place.lng, R);
      const normal = surfacePos.clone().normalize();

      const pinHolder = new THREE.Group();
      pinHolder.position.copy(surfacePos);
      pinHolder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

      const stem = new THREE.Mesh(
        stemGeo,
        new THREE.MeshBasicMaterial({ color: '#fde68a' })
      );
      stem.position.y = 0.06;

      const head = new THREE.Mesh(
        pinGeos,
        new THREE.MeshStandardMaterial({
          color: place.color || '#f472b6',
          emissive: place.color || '#f472b6',
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      head.position.y = 0.14;
      head.userData = { place };

      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = 0.12;
      hit.userData = { place };

      pinHolder.add(stem, head, hit);
      globeGroup.add(pinHolder);
      pinMeshes.push({ head, place });
    });

    const raycaster = new THREE.Raycaster();
    let downPos = { x: 0, y: 0 };

    const getHit = (cx, cy) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((cx - rect.left) / rect.width) * 2 - 1,
        -((cy - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(globeGroup.children, true);
      return hits.find((h) => h.object?.userData?.place) || null;
    };

    const onPointerDown = (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e) => {
      renderer.domElement.style.cursor = getHit(e.clientX, e.clientY) ? 'pointer' : 'grab';
    };
    const onPointerUp = (e) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 12) return;
      const hit = getHit(e.clientX, e.clientY);
      if (hit?.object?.userData?.place) {
        onSelectRef.current?.(hit.object.userData.place);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 380;
      const nh = container.clientHeight || 340;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let elapsed = 0;
    let prev = performance.now();
    const animate = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const reduceMotion = motionPreference.matches;
      controls.autoRotate = !reduceMotion;
      controls.enableDamping = !reduceMotion;
      if (!reduceMotion) elapsed += dt;

      pinMeshes.forEach(({ head, place }, idx) => {
        const isSelected = place.id === selectedPlaceId;
        const pulse = reduceMotion
          ? (isSelected ? 1.35 : 1)
          : (isSelected ? 1.35 + Math.sin(elapsed * 5) * 0.15 : 1 + Math.sin(elapsed * 2.5 + idx) * 0.08);
        head.scale.setScalar(pulse);
      });

      controls.update();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [places, selectedPlaceId]);

  return (
    <div
      ref={mountRef}
      className="places-globe-canvas"
      aria-label="Interactive 3D globe of our places"
    />
  );
}
