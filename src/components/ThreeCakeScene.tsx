import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { afterDraw, createSoftGlowTexture, detectWebGL, disposeScene } from '../utils/webgl';

interface ThreeCakeSceneProps {
  candlesLit: boolean;
  className?: string;
}

const _dummy = new THREE.Object3D();

function buildBirthdayCake() {
  const root = new THREE.Group();

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7eef2,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.9,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0cfa0,
    metalness: 0.94,
    roughness: 0.16,
  });
  const bottomFrostMat = new THREE.MeshStandardMaterial({
    color: 0xf5dce6,
    roughness: 0.62,
    metalness: 0.0,
  });
  const midFrostMat = new THREE.MeshStandardMaterial({
    color: 0xecd8f5,
    roughness: 0.58,
    metalness: 0.0,
  });
  const topFrostMat = new THREE.MeshStandardMaterial({
    color: 0xfbf4f7,
    roughness: 0.54,
    metalness: 0.0,
  });
  const waxMat = new THREE.MeshStandardMaterial({
    color: 0xfbe5d6,
    roughness: 0.42,
    metalness: 0.0,
  });

  // Pedestal base grounded at y = 0
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.14, 40), ceramicMat);
  foot.position.y = 0.07;
  foot.receiveShadow = true;
  root.add(foot);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.44, 32), goldMat);
  stem.position.y = 0.36;
  root.add(stem);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.56, 0.1, 48), ceramicMat);
  plate.position.y = 0.62;
  plate.receiveShadow = true;
  root.add(plate);

  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(1.69, 0.025, 12, 64), goldMat);
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.66;
  root.add(plateRim);

  // Bottom Tier
  const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.28, 0.78, 48), bottomFrostMat);
  tier1.position.y = 1.06;
  tier1.castShadow = true;
  tier1.receiveShadow = true;
  root.add(tier1);

  const goldBand1 = new THREE.Mesh(new THREE.TorusGeometry(1.275, 0.022, 12, 64), goldMat);
  goldBand1.rotation.x = Math.PI / 2;
  goldBand1.position.y = 0.7;
  root.add(goldBand1);

  // Middle Tier
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.68, 44), midFrostMat);
  tier2.position.y = 1.79;
  tier2.castShadow = true;
  tier2.receiveShadow = true;
  root.add(tier2);

  const goldBand2 = new THREE.Mesh(new THREE.TorusGeometry(0.935, 0.02, 12, 56), goldMat);
  goldBand2.rotation.x = Math.PI / 2;
  goldBand2.position.y = 1.46;
  root.add(goldBand2);

  // Top Tier
  const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.64, 0.56, 40), topFrostMat);
  tier3.position.y = 2.41;
  tier3.castShadow = true;
  tier3.receiveShadow = true;
  root.add(tier3);

  const goldBand3 = new THREE.Mesh(new THREE.TorusGeometry(0.635, 0.018, 10, 48), goldMat);
  goldBand3.rotation.x = Math.PI / 2;
  goldBand3.position.y = 2.14;
  root.add(goldBand3);

  // Pearl piping rings using InstancedMesh
  const pearlGeo = new THREE.SphereGeometry(0.062, 12, 10);
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: 0xfff8fa, roughness: 0.25, clearcoat: 0.8 });
  const ringConfigs = [
    { r: 1.24, y: 1.45, count: 28 },
    { r: 0.9, y: 2.13, count: 22 },
    { r: 0.6, y: 2.69, count: 16 },
  ];
  const totalPearls = ringConfigs.reduce((sum, c) => sum + c.count, 0);
  const pearls = new THREE.InstancedMesh(pearlGeo, pearlMat, totalPearls);
  let idx = 0;
  ringConfigs.forEach(({ r, y, count }) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      _dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      pearls.setMatrixAt(idx++, _dummy.matrix);
    }
  });
  pearls.computeBoundingSphere();
  root.add(pearls);

  // Five sculpted candles + flames + smoke anchors
  const flameTex = createSoftGlowTexture('#fff7d1', 'rgba(255,140,80,0)');
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.96 });
  const haloMat = new THREE.SpriteMaterial({
    map: flameTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wickMat = new THREE.MeshBasicMaterial({ color: 0x1a1218 });

  const flames: { cone: THREE.Mesh; halo: THREE.Sprite; baseY: number; phase: number; worldPos: THREE.Vector3 }[] = [];
  const candlePositions = [
    new THREE.Vector3(0, 2.69, 0),
    new THREE.Vector3(0.32, 2.69, 0.14),
    new THREE.Vector3(-0.32, 2.69, 0.14),
    new THREE.Vector3(0.2, 2.69, -0.3),
    new THREE.Vector3(-0.2, 2.69, -0.3),
  ];

  candlePositions.forEach((pos, i) => {
    const height = i === 0 ? 0.56 : 0.44;
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, height, 14), waxMat);
    candle.position.set(pos.x, pos.y + height / 2, pos.z);
    root.add(candle);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 16), goldMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.set(pos.x, pos.y + 0.01, pos.z);
    root.add(goldRing);

    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), wickMat);
    wick.position.set(pos.x, pos.y + height + 0.035, pos.z);
    root.add(wick);

    const flameGeo = new THREE.ConeGeometry(0.042, 0.16, 12);
    const cone = new THREE.Mesh(flameGeo, flameMat);
    const fy = pos.y + height + 0.12;
    cone.position.set(pos.x, fy, pos.z);
    root.add(cone);

    const halo = new THREE.Sprite(haloMat);
    halo.position.set(pos.x, fy + 0.02, pos.z);
    halo.scale.set(0.42, 0.42, 1);
    root.add(halo);

    flames.push({ cone, halo, baseY: fy, phase: i * 1.4, worldPos: new THREE.Vector3(pos.x, fy, pos.z) });
  });

  return { root, flames, flameTex };
}

function buildBalloons() {
  const group = new THREE.Group();
  const configs = [
    { x: -2.4, y: 2.3, z: -0.9, c: 0xe89bb8 },
    { x: -2.85, y: 1.55, z: -1.4, c: 0xa678e0 },
    { x: 2.45, y: 2.45, z: -0.8, c: 0xf0cfa0 },
    { x: 2.9, y: 1.65, z: -1.35, c: 0xd97ca8 },
    { x: -1.75, y: 3.15, z: -1.65, c: 0xbf98f0 },
    { x: 1.85, y: 3.05, z: -1.6, c: 0xf4b6cf },
  ];

  const balloons: { mesh: THREE.Group; baseY: number; phase: number }[] = [];
  const stringMat = new THREE.LineBasicMaterial({ color: 0xf0d2a8, transparent: true, opacity: 0.45 });

  configs.forEach((cfg, idx) => {
    const b = new THREE.Group();
    const mat = new THREE.MeshPhysicalMaterial({
      color: cfg.c,
      roughness: 0.2,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 22), mat);
    sphere.scale.set(0.92, 1.12, 0.92);
    b.add(sphere);

    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 10), mat);
    knot.position.y = -0.49;
    b.add(knot);

    const strPts = [
      new THREE.Vector3(0, -0.52, 0),
      new THREE.Vector3(0.08 * (idx % 2 === 0 ? 1 : -1), -1.1, 0),
      new THREE.Vector3(-0.06 * (idx % 2 === 0 ? 1 : -1), -1.85, 0),
    ];
    const strGeo = new THREE.BufferGeometry().setFromPoints(strPts);
    b.add(new THREE.Line(strGeo, stringMat));

    b.position.set(cfg.x, cfg.y, cfg.z);
    group.add(b);
    balloons.push({ mesh: b, baseY: cfg.y, phase: idx * 1.15 });
  });

  return { group, balloons };
}

export const ThreeCakeScene: React.FC<ThreeCakeSceneProps> = ({ candlesLit, className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const candlesLitRef = useRef(candlesLit);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    candlesLitRef.current = candlesLit;
  }, [candlesLit]);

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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 480);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || 640) / (container.clientHeight || 480),
      0.1,
      40,
    );
    camera.position.set(0, 2.55, isMobile ? 8.2 : 6.9);
    camera.lookAt(0, 1.55, 0);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xf3d8ff, 0x3b1830, 0.95));

    const key = new THREE.DirectionalLight(0xfff1e0, 1.9);
    key.position.set(4, 6.5, 4.5);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc28be8, 1.4);
    rim.position.set(-4, 3, -3.5);
    scene.add(rim);

    const candleLight = new THREE.PointLight(0xffb86c, 2.6, 8, 2);
    candleLight.position.set(0, 3.55, 0.35);
    scene.add(candleLight);

    // Soft radial contact shadow beneath pedestal
    const shadowTex = createSoftGlowTexture('rgba(0,0,0,0.58)', 'rgba(0,0,0,0)');
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 4.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.72 }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.01;
    scene.add(shadowPlane);

    const { root: cake, flames, flameTex } = buildBirthdayCake();
    scene.add(cake);

    const { group: balloonGroup, balloons } = buildBalloons();
    scene.add(balloonGroup);

    // Rising smoke puff system triggered when candles go out
    const smokeTex = createSoftGlowTexture('rgba(240,226,245,0.65)', 'rgba(240,226,245,0)');
    const smokePuffs: { sprite: THREE.Sprite; age: number; maxAge: number; vx: number; vy: number; origin: THREE.Vector3 }[] = [];
    for (let i = 0; i < 15; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0, depthWrite: false }),
      );
      scene.add(sp);
      const origin = flames[i % flames.length].worldPos;
      smokePuffs.push({
        sprite: sp,
        age: i * 0.12,
        maxAge: 2.3 + (i % 3) * 0.4,
        vx: (Math.random() - 0.5) * 0.18,
        vy: 0.55 + Math.random() * 0.3,
        origin,
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let dragVel = 0;
    let isDragging = false;
    let lastPointerX = 0;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      dragVel = dx * 0.012;
      cake.rotation.y += dragVel;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    dom.addEventListener('webglcontextlost', onContextLost);

    let disposed = false;
    let rafId = 0;
    const timerRef = { id: 0 };
    const clock = new THREE.Clock();
    let prevElapsed = 0;
    let litStrength = 1;
    let smokeTimer = 0;

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      const delta = Math.min(elapsed - prevElapsed, 0.05);
      prevElapsed = elapsed;

      // Gentle auto-rotation + drag inertia
      if (!isDragging) {
        dragVel *= 0.94;
        cake.rotation.y += delta * 0.34 + dragVel;
      }

      const targetLit = candlesLitRef.current ? 1 : 0;
      litStrength = THREE.MathUtils.damp(litStrength, targetLit, 7, delta);

      candleLight.intensity = litStrength * (2.5 + Math.sin(elapsed * 14) * 0.28 + Math.cos(elapsed * 9) * 0.16);

      flames.forEach((f) => {
        const flicker = 1 + Math.sin(elapsed * 16 + f.phase) * 0.16 + Math.cos(elapsed * 11 + f.phase) * 0.1;
        f.cone.scale.set(litStrength * 0.95, litStrength * flicker, litStrength * 0.95);
        f.cone.visible = litStrength > 0.03;
        f.halo.scale.set(0.42 * litStrength * flicker, 0.42 * litStrength * flicker, 1);
        f.halo.visible = litStrength > 0.03;
      });

      // Float balloons up joyfully once candles are blown!
      const riseOffset = candlesLitRef.current ? 0 : 1.15;
      balloons.forEach((b) => {
        const targetY = b.baseY + riseOffset + Math.sin(elapsed * 1.15 + b.phase) * 0.18;
        b.mesh.position.y = THREE.MathUtils.damp(b.mesh.position.y, targetY, 1.4, delta);
        b.mesh.rotation.z = Math.sin(elapsed * 0.8 + b.phase) * 0.06;
      });

      // Rising smoke particles after blow-out
      if (!candlesLitRef.current) {
        smokeTimer += delta;
        smokePuffs.forEach((p) => {
          p.age += delta;
          if (p.age > p.maxAge) {
            if (smokeTimer < 5.5) {
              p.age = 0;
            } else {
              p.sprite.material.opacity = 0;
              return;
            }
          }
          const t = p.age / p.maxAge;
          p.sprite.position.set(
            p.origin.x + p.vx * p.age * 2.2 + Math.sin(elapsed * 2 + p.age) * 0.08,
            p.origin.y + p.vy * p.age * 1.4,
            p.origin.z,
          );
          const s = 0.22 + t * 0.65;
          p.sprite.scale.set(s, s, 1);
          p.sprite.material.opacity = Math.sin(t * Math.PI) * 0.55;
        });
      } else {
        smokeTimer = 0;
        smokePuffs.forEach((p) => {
          p.sprite.material.opacity = 0;
        });
      }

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
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('webglcontextlost', onContextLost);
      flameTex.dispose();
      shadowTex.dispose();
      smokeTex.dispose();
      disposeScene(scene);
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, []);

  if (fallback) {
    return (
      <div className={`flex items-center justify-center rounded-2xl bg-[#180d22] p-8 ${className}`}>
        <div className="text-center">
          <div className="mx-auto mb-3 h-24 w-24 rounded-full bg-gradient-to-br from-[#e89bb8]/40 to-[#9f75d8]/40" />
          <p className="font-display text-2xl text-[#faf4f7]">Aakansha Yadav&apos;s Birthday Cake</p>
          <p className="mt-1 text-sm text-[#e8d5e1]/75">{candlesLit ? 'Make a wish and blow out the candles' : 'Wish granted!'}</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className={`cursor-grab active:cursor-grabbing ${className}`} aria-label="Interactive 3D birthday cake" />;
};
