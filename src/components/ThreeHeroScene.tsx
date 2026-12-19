import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { afterDraw, createHeartGeometry, createSoftGlowTexture, detectWebGL, disposeScene } from '../utils/webgl';

interface ThreeHeroSceneProps {
  className?: string;
}

const _targetRot = { x: 0, y: 0 };

function buildStethoscope(): THREE.Group {
  const group = new THREE.Group();

  const roseGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8a598,
    metalness: 0.94,
    roughness: 0.16,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  });

  const darkTubingMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f40,
    metalness: 0.1,
    roughness: 0.56,
  });

  const siliconeMat = new THREE.MeshStandardMaterial({
    color: 0x24122d,
    metalness: 0.05,
    roughness: 0.72,
  });

  // Main sweeping heart-like acoustic tubing
  const tubingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, -1.15, 0.08),
    new THREE.Vector3(-0.42, -0.95, 0.16),
    new THREE.Vector3(-0.88, -0.35, -0.02),
    new THREE.Vector3(-0.82, 0.48, -0.1),
    new THREE.Vector3(-0.28, 0.96, 0.04),
    new THREE.Vector3(0.0, 0.52, 0.08),
  ]);
  const tubingGeo = new THREE.TubeGeometry(tubingCurve, 48, 0.048, 12, false);
  const tubingMesh = new THREE.Mesh(tubingGeo, darkTubingMat);
  group.add(tubingMesh);

  // Y-junction rose gold sleeve
  const junctionGeo = new THREE.CylinderGeometry(0.068, 0.058, 0.24, 20);
  const junction = new THREE.Mesh(junctionGeo, roseGoldMat);
  junction.position.set(0, 0.52, 0.08);
  group.add(junction);

  // Left & right metal binaural tubes
  [-1, 1].forEach((side) => {
    const binCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.62, 0.08),
      new THREE.Vector3(side * 0.22, 0.92, 0.08),
      new THREE.Vector3(side * 0.48, 1.48, 0.06),
      new THREE.Vector3(side * 0.34, 1.88, 0.04),
      new THREE.Vector3(side * 0.16, 1.96, 0.04),
    ]);
    const binGeo = new THREE.TubeGeometry(binCurve, 28, 0.028, 10, false);
    const binMesh = new THREE.Mesh(binGeo, roseGoldMat);
    group.add(binMesh);

    // Silicone eartip
    const tipGeo = new THREE.SphereGeometry(0.058, 16, 12);
    tipGeo.scale(1.15, 0.85, 0.85);
    const tip = new THREE.Mesh(tipGeo, siliconeMat);
    tip.position.set(side * 0.13, 1.96, 0.04);
    tip.rotation.z = side * -0.25;
    group.add(tip);
  });

  // Tension spring bar
  const springCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 1.16, 0.08),
    new THREE.Vector3(0, 0.88, 0.08),
    new THREE.Vector3(0.34, 1.16, 0.08),
  ]);
  const springMesh = new THREE.Mesh(new THREE.TubeGeometry(springCurve, 20, 0.014, 8, false), roseGoldMat);
  group.add(springMesh);

  // Dual-sided chestpiece assembly
  const chestGroup = new THREE.Group();
  chestGroup.position.set(0.0, -1.16, 0.1);
  chestGroup.rotation.set(0.32, 0.2, 0);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.26, 16), roseGoldMat);
  stem.rotation.z = Math.PI / 2;
  stem.position.x = -0.14;
  chestGroup.add(stem);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.14, 36), roseGoldMat);
  rim.rotation.x = Math.PI / 2;
  chestGroup.add(rim);

  const diaphragmMat = new THREE.MeshStandardMaterial({
    color: 0x201329,
    metalness: 0.2,
    roughness: 0.36,
  });
  const diaphragm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 32), diaphragmMat);
  diaphragm.rotation.x = Math.PI / 2;
  diaphragm.position.z = 0.068;
  chestGroup.add(diaphragm);

  const ringAccent = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.024, 14, 42), roseGoldMat);
  ringAccent.position.z = 0.062;
  chestGroup.add(ringAccent);

  const rearBell = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.1, 32), roseGoldMat);
  rearBell.rotation.x = Math.PI / 2;
  rearBell.position.z = -0.09;
  chestGroup.add(rearBell);

  group.add(chestGroup);
  return group;
}

function buildButterfly(wingMat: THREE.MeshStandardMaterial, bodyMat: THREE.MeshStandardMaterial) {
  const bGroup = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.18, 8), bodyMat);
  body.rotation.x = Math.PI / 2;
  bGroup.add(body);

  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.12, 0.16, 0.26, 0.14, 0.2, 0.02);
  wingShape.bezierCurveTo(0.24, -0.08, 0.1, -0.14, 0, -0.04);
  wingShape.closePath();

  const wingGeo = new THREE.ShapeGeometry(wingShape);

  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.rotation.x = -Math.PI / 2;
  leftWing.scale.x = -1;

  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.rotation.x = -Math.PI / 2;

  bGroup.add(leftWing);
  bGroup.add(rightWing);
  bGroup.userData = { leftWing, rightWing };
  return bGroup;
}

export const ThreeHeroScene: React.FC<ThreeHeroSceneProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = detectWebGL();
    if (!available) {
      setFallback(true);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e0714, 0.085);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      50,
    );
    camera.position.set(0, 0.2, isMobile ? 7.6 : 6.2);

    // 3-point warm/cool luxury lighting rig
    const hemi = new THREE.HemisphereLight(0xd9b8f0, 0x3b172c, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffead6, 2.2);
    keyLight.position.set(4.5, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc98be8, 1.8);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const pinkPoint = new THREE.PointLight(0xe89bb8, 1.5, 14, 2);
    pinkPoint.position.set(2.5, -1.5, 3);
    scene.add(pinkPoint);

    // Hero composite pivot
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    // 3D Medical Stethoscope positioned gracefully toward the right on desktop
    const steth = buildStethoscope();
    steth.position.set(isMobile ? 0 : 2.15, isMobile ? 0.5 : 0.05, -0.35);
    steth.rotation.set(0.15, -0.45, -0.22);
    steth.scale.setScalar(isMobile ? 0.72 : 0.92);
    heroGroup.add(steth);

    // Rotating golden helical ribbons
    const ribbonGroup = new THREE.Group();
    const goldRibbonMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0d2a8,
      metalness: 0.92,
      roughness: 0.18,
      emissive: 0x3b240c,
      emissiveIntensity: 0.25,
    });
    for (let r = 0; r < 2; r++) {
      const pts: THREE.Vector3[] = [];
      const radius = r === 0 ? 3.2 : 2.55;
      const offsetAngle = r * Math.PI;
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        const angle = t * Math.PI * 2 + offsetAngle;
        pts.push(
          new THREE.Vector3(
            Math.cos(angle) * radius,
            Math.sin(angle * 2) * (r === 0 ? 0.85 : 0.55),
            Math.sin(angle) * (radius * 0.65) - 0.8,
          ),
        );
      }
      const rGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.016, 8, true);
      const rMesh = new THREE.Mesh(rGeo, goldRibbonMat);
      rMesh.rotation.x = r === 0 ? 0.28 : -0.35;
      ribbonGroup.add(rMesh);
    }
    heroGroup.add(ribbonGroup);

    // Floating 3D beveled hearts
    const heartGeo = createHeartGeometry(0.022);
    const heartMaterials = [
      new THREE.MeshPhysicalMaterial({
        color: 0xe89bb8,
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 1,
        emissive: 0x5c1936,
        emissiveIntensity: 0.35,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xb183e6,
        metalness: 0.45,
        roughness: 0.2,
        clearcoat: 1,
        emissive: 0x311459,
        emissiveIntensity: 0.35,
      }),
    ];
    const hearts: { mesh: THREE.Mesh; baseY: number; speed: number; phase: number }[] = [];
    const heartCount = isMobile ? 5 : 9;
    for (let i = 0; i < heartCount; i++) {
      const mesh = new THREE.Mesh(heartGeo, heartMaterials[i % 2]);
      const angle = (i / heartCount) * Math.PI * 2;
      const dist = 2.4 + (i % 3) * 0.85;
      const baseY = -1.3 + (i % 4) * 0.9;
      mesh.position.set(Math.cos(angle) * dist, baseY, Math.sin(angle) * 1.6 - 0.9);
      mesh.scale.setScalar(0.65 + (i % 3) * 0.38);
      heroGroup.add(mesh);
      hearts.push({ mesh, baseY, speed: 0.55 + (i % 4) * 0.14, phase: i * 1.1 });
    }

    // Glowing 3D butterflies
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xf4b6cf,
      emissive: 0xc26ba0,
      emissiveIntensity: 0.55,
      roughness: 0.3,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
    });
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf0d2a8, metalness: 0.8, roughness: 0.25 });
    const butterflies: { group: THREE.Group; radius: number; speed: number; phase: number; yOff: number }[] = [];
    const bCount = isMobile ? 2 : 4;
    for (let i = 0; i < bCount; i++) {
      const b = buildButterfly(wingMat, bodyMat);
      b.scale.setScalar(0.72 + i * 0.12);
      heroGroup.add(b);
      butterflies.push({
        group: b,
        radius: 2.2 + i * 0.6,
        speed: 0.28 + i * 0.06,
        phase: i * 1.65,
        yOff: -0.6 + i * 0.55,
      });
    }

    // Magical drifting particle field
    const pCount = isMobile ? 90 : 180;
    const pPositions = new Float32Array(pCount * 3);
    const pColors = new Float32Array(pCount * 3);
    const palette = [new THREE.Color(0xf2b8d0), new THREE.Color(0xb68be8), new THREE.Color(0xf0d2a8)];
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const glowTex = createSoftGlowTexture('#fff0f6', 'rgba(255,240,246,0)');
    const pMat = new THREE.PointsMaterial({
      size: 0.14,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      _targetRot.x = ((e.clientY / window.innerHeight) - 0.5) * 0.22;
      _targetRot.y = ((e.clientX / window.innerWidth) - 0.5) * 0.34;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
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
    let lastTime = 0;

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const delta = Math.min(elapsed - lastTime, 0.05);
      lastTime = elapsed;

      if (!reducedMotion) {
        steth.rotation.y = THREE.MathUtils.damp(steth.rotation.y, -0.42 + _targetRot.y * 0.9 + Math.sin(elapsed * 0.55) * 0.14, 3.5, delta);
        steth.rotation.x = THREE.MathUtils.damp(steth.rotation.x, 0.12 + _targetRot.x * 0.7 + Math.cos(elapsed * 0.45) * 0.06, 3.5, delta);
        steth.position.y = (isMobile ? 0.5 : 0.05) + Math.sin(elapsed * 0.9) * 0.12;

        ribbonGroup.rotation.y = elapsed * 0.16;
        ribbonGroup.rotation.z = Math.sin(elapsed * 0.22) * 0.12;

        for (let i = 0; i < hearts.length; i++) {
          const h = hearts[i];
          h.mesh.position.y = h.baseY + Math.sin(elapsed * h.speed + h.phase) * 0.24;
          h.mesh.rotation.y = elapsed * 0.55 + h.phase;
          h.mesh.rotation.z = Math.sin(elapsed * 0.8 + h.phase) * 0.16;
        }

        for (let i = 0; i < butterflies.length; i++) {
          const b = butterflies[i];
          const a = elapsed * b.speed + b.phase;
          b.group.position.set(
            Math.cos(a) * b.radius,
            b.yOff + Math.sin(a * 2.1) * 0.45,
            Math.sin(a) * (b.radius * 0.52) - 0.5,
          );
          b.group.rotation.y = -a;
          const flap = Math.sin(elapsed * 9.5 + b.phase) * 0.82;
          const { leftWing, rightWing } = b.group.userData as { leftWing: THREE.Mesh; rightWing: THREE.Mesh };
          leftWing.rotation.y = flap;
          rightWing.rotation.y = -flap;
        }

        particles.rotation.y = elapsed * 0.028;
        heroGroup.rotation.x = THREE.MathUtils.damp(heroGroup.rotation.x, _targetRot.x * 0.4, 2.5, delta);
        heroGroup.rotation.y = THREE.MathUtils.damp(heroGroup.rotation.y, _targetRot.y * 0.4, 2.5, delta);
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;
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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      glowTex.dispose();
      disposeScene(scene);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        className={`pointer-events-none absolute inset-0 ${className}`}
        style={{
          background:
            'radial-gradient(circle at 72% 40%, rgba(232,155,184,0.22), transparent 46%), radial-gradient(circle at 26% 70%, rgba(159,117,216,0.2), transparent 50%)',
        }}
      />
    );
  }

  return <div ref={mountRef} className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true" />;
};
