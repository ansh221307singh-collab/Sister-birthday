import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { afterDraw, createHeartGeometry, createSoftGlowTexture, detectWebGL, disposeScene } from '../utils/webgl';

interface ThreeGiftSceneProps {
  opened: boolean;
  onClick?: () => void;
  className?: string;
}

function buildGiftBox() {
  const root = new THREE.Group();

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: 0x4b1d52,
    roughness: 0.72,
    metalness: 0.08,
    sheen: 0.9,
    sheenColor: new THREE.Color(0xe89bb8),
    sheenRoughness: 0.45,
  });

  const goldRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0cfa0,
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.75,
    emissive: 0x3b240c,
    emissiveIntensity: 0.22,
  });

  const innerGoldMat = new THREE.MeshStandardMaterial({
    color: 0xffdfab,
    emissive: 0xe89bb8,
    emissiveIntensity: 0.75,
    roughness: 0.35,
  });

  // Box base grounded at y = 0
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.32, 1.72), velvetMat);
  base.position.y = 0.66;
  base.castShadow = true;
  root.add(base);

  // Inner radiant floor plate
  const innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.56), innerGoldMat);
  innerGlow.rotation.x = -Math.PI / 2;
  innerGlow.position.y = 1.33;
  root.add(innerGlow);

  // Vertical golden ribbons around base
  const bandX = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.33, 0.26), goldRibbonMat);
  bandX.position.y = 0.66;
  root.add(bandX);

  const bandZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.33, 1.76), goldRibbonMat);
  bandZ.position.y = 0.66;
  root.add(bandZ);

  // Subtle gold trim rim
  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.06, 1.76), goldRibbonMat);
  trim.position.y = 0.03;
  root.add(trim);

  // Lid pivot placed along back hinge
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 1.32, -0.88);

  const lidBox = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 1.86), velvetMat);
  lidBox.position.set(0, 0.18, 0.88);
  lidBox.castShadow = true;
  lidGroup.add(lidBox);

  const lidBandX = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.38, 0.26), goldRibbonMat);
  lidBandX.position.set(0, 0.18, 0.88);
  lidGroup.add(lidBandX);

  const lidBandZ = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 1.9), goldRibbonMat);
  lidBandZ.position.set(0, 0.18, 0.88);
  lidGroup.add(lidBandZ);

  // Multi-loop golden satin bow that unties smoothly
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, 0.4, 0.88);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 14, 32), goldRibbonMat);
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    loop.position.set(Math.cos(angle) * 0.2, 0.14, Math.sin(angle) * 0.2);
    loop.rotation.y = -angle;
    loop.rotation.x = 0.48;
    loop.scale.set(1.2, 0.82, 0.55);
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), goldRibbonMat);
  knot.position.y = 0.12;
  bowGroup.add(knot);
  lidGroup.add(bowGroup);

  root.add(lidGroup);

  // Volumetric-style radiant light beam cone from inside
  const beamGeo = new THREE.CylinderGeometry(1.5, 0.55, 4.2, 32, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffd5ea,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 3.2;
  root.add(beam);

  return { root, lidGroup, bowGroup, beam, beamMat };
}

export const ThreeGiftScene: React.FC<ThreeGiftSceneProps> = ({ opened, onClick, className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(opened);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    openedRef.current = opened;
  }, [opened]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = detectWebGL();
    if (!available) {
      setFallback(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth || 560, container.clientHeight || 440);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || 560) / (container.clientHeight || 440),
      0.1,
      40,
    );
    camera.position.set(0, 2.7, isMobile ? 6.8 : 5.8);
    camera.lookAt(0, 1.2, 0);

    scene.add(new THREE.HemisphereLight(0xf3d4ff, 0x3b1530, 1.0));
    const key = new THREE.DirectionalLight(0xfff0df, 2.1);
    key.position.set(4, 6, 5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe89bb8, 1.6);
    rim.position.set(-4, 3, -3);
    scene.add(rim);

    const burstLight = new THREE.PointLight(0xffcbe4, 0, 12, 2);
    burstLight.position.set(0, 1.8, 0.2);
    scene.add(burstLight);

    const shadowTex = createSoftGlowTexture('rgba(0,0,0,0.6)', 'rgba(0,0,0,0)');
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const { root: gift, lidGroup, bowGroup, beam, beamMat } = buildGiftBox();
    scene.add(gift);

    // Bursting 3D hearts from inside the gift box
    const heartGeo = createHeartGeometry(0.025);
    const hMats = [
      new THREE.MeshPhysicalMaterial({ color: 0xe89bb8, metalness: 0.4, roughness: 0.2, emissive: 0x6b1d40, emissiveIntensity: 0.45 }),
      new THREE.MeshPhysicalMaterial({ color: 0xb789eb, metalness: 0.45, roughness: 0.2, emissive: 0x391966, emissiveIntensity: 0.45 }),
      new THREE.MeshPhysicalMaterial({ color: 0xf0cfa0, metalness: 0.88, roughness: 0.16, emissive: 0x4a2f0e, emissiveIntensity: 0.35 }),
    ];
    const burstHearts: { mesh: THREE.Mesh; vel: THREE.Vector3; rotSpeed: number; phase: number }[] = [];
    for (let i = 0; i < (isMobile ? 14 : 24); i++) {
      const m = new THREE.Mesh(heartGeo, hMats[i % hMats.length]);
      m.position.set(0, 1.1, 0);
      m.visible = false;
      scene.add(m);
      const a = (i / 24) * Math.PI * 2 + Math.random() * 0.4;
      const spread = 1.0 + Math.random() * 2.1;
      burstHearts.push({
        mesh: m,
        vel: new THREE.Vector3(Math.cos(a) * spread, 2.2 + Math.random() * 2.4, Math.sin(a) * spread),
        rotSpeed: 1.4 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let rafId = 0;
    const timerRef = { id: 0 };
    const clock = new THREE.Clock();
    let prev = 0;
    let openProgress = 0;
    let burstAge = 0;

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const delta = Math.min(elapsed - prev, 0.05);
      prev = elapsed;

      const target = openedRef.current ? 1 : 0;
      openProgress = THREE.MathUtils.damp(openProgress, target, 2.8, delta);

      // Gentle anticipatory breathing before click
      if (!openedRef.current) {
        gift.rotation.y = Math.sin(elapsed * 0.5) * 0.45;
        gift.position.y = Math.sin(elapsed * 1.4) * 0.06;
        gift.rotation.z = Math.sin(elapsed * 2.6) * 0.025;
        burstAge = 0;
      } else {
        gift.rotation.y += delta * 0.22;
        gift.position.y = THREE.MathUtils.damp(gift.position.y, 0, 4, delta);
        gift.rotation.z = THREE.MathUtils.damp(gift.rotation.z, 0, 4, delta);
        burstAge += delta;
      }

      // Untie bow & swing lid open in 3D
      lidGroup.rotation.x = -openProgress * 2.05;
      lidGroup.position.y = 1.32 + openProgress * 0.3;
      bowGroup.scale.setScalar(1 + openProgress * 0.45);
      bowGroup.position.y = 0.4 + openProgress * 0.55;
      bowGroup.rotation.y = openProgress * 1.2;

      // Radiant burst glow
      burstLight.intensity = openProgress * (6.5 + Math.sin(elapsed * 4) * 0.9);
      beamMat.opacity = Math.min(openProgress * 0.34, 0.34) * (0.85 + Math.sin(elapsed * 3) * 0.15);
      beam.rotation.y = elapsed * 0.35;

      // Bursting hearts orbit & rise
      burstHearts.forEach((h) => {
        if (!openedRef.current) {
          h.mesh.visible = false;
          h.mesh.position.set(0, 1.1, 0);
          return;
        }
        h.mesh.visible = true;
        const t = Math.min(burstAge, 2.8);
        const ease = 1 - Math.exp(-t * 1.5);
        h.mesh.position.set(
          h.vel.x * ease * 1.15,
          1.25 + h.vel.y * ease * 0.95 + Math.sin(elapsed * 1.4 + h.phase) * 0.16,
          h.vel.z * ease * 1.15,
        );
        h.mesh.scale.setScalar(Math.min(ease * 1.25, 1.0));
        h.mesh.rotation.y = elapsed * h.rotSpeed + h.phase;
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(renderer, tick, timerRef);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerRef.id);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      shadowTex.dispose();
      disposeScene(scene);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`flex items-center justify-center rounded-2xl border border-[#f0cfa0]/30 bg-[#1a0d26] p-10 text-center transition hover:scale-[1.02] ${className}`}
      >
        <div>
          <div className="mx-auto mb-3 h-24 w-24 rounded-xl bg-gradient-to-br from-[#e89bb8] to-[#9f75d8] shadow-lg" />
          <span className="font-display text-2xl text-[#faf4f7]">{opened ? 'Happy Birthday, Aakansha Yadav' : 'Tap to Open Gift'}</span>
        </div>
      </button>
    );
  }

  return (
    <div
      ref={mountRef}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={opened ? 'Opened birthday gift box' : 'Click to open the grand finale 3D gift box'}
      className={`cursor-pointer ${className}`}
    />
  );
};
