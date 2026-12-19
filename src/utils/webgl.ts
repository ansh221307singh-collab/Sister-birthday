import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;
let cachedWebglAvailable: boolean | null = null;

export function detectWebGL(): { available: boolean; isSoftwareGl: boolean } {
  if (cachedSoftwareGl !== null && cachedWebglAvailable !== null) {
    return { available: cachedWebglAvailable, isSoftwareGl: cachedSoftwareGl };
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { available: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedWebglAvailable = false;
      cachedSoftwareGl = true;
      return { available: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedWebglAvailable = true;
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { available: true, isSoftwareGl: cachedSoftwareGl };
  } catch {
    cachedWebglAvailable = false;
    cachedSoftwareGl = true;
    return { available: false, isSoftwareGl: true };
  }
}

/** Paced next-frame callback for software WebGL to keep main thread responsive */
export function afterDraw(renderer: THREE.WebGLRenderer, cb: () => void, timerRef: { id: number }) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  if (!gl || typeof gl.fenceSync !== 'function') {
    timerRef.id = window.setTimeout(cb, 80);
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
    if (state === gl.UNSIGNALED) {
      timerRef.id = window.setTimeout(poll, 5);
    } else {
      if (sync) gl.deleteSync(sync);
      timerRef.id = window.setTimeout(cb, 80);
    }
  };
  timerRef.id = window.setTimeout(poll, 5);
}

/** Creates a crisp soft circular glow sprite texture in memory */
export function createSoftGlowTexture(innerColor = '#ffd8e8', outerColor = 'rgba(232,155,184,0)'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.35, innerColor);
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates a reusable beveled 3D heart ExtrudeGeometry */
export function createHeartGeometry(scale = 0.04): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 2.5 * scale);
  s.bezierCurveTo(0, 2.5 * scale, -0.5 * scale, 5 * scale, -3 * scale, 5 * scale);
  s.bezierCurveTo(-6.5 * scale, 5 * scale, -6.5 * scale, 0.5 * scale, -6.5 * scale, 0.5 * scale);
  s.bezierCurveTo(-6.5 * scale, -2.5 * scale, -3.5 * scale, -5.5 * scale, 0, -8 * scale);
  s.bezierCurveTo(3.5 * scale, -5.5 * scale, 6.5 * scale, -2.5 * scale, 6.5 * scale, 0.5 * scale);
  s.bezierCurveTo(6.5 * scale, 0.5 * scale, 6.5 * scale, 5 * scale, 3 * scale, 5 * scale);
  s.bezierCurveTo(0.5 * scale, 5 * scale, 0, 2.5 * scale, 0, 2.5 * scale);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 2.2 * scale,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.7 * scale,
    bevelThickness: 0.7 * scale,
  });
  geo.center();
  return geo;
}

/** Cleanly disposes all geometries, materials, and textures in a scene */
export function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mats = mesh.material;
    if (mats) {
      const list = Array.isArray(mats) ? mats : [mats];
      list.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        std.emissiveMap?.dispose();
        m.dispose();
      });
    }
  });
}
