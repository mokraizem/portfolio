// Shared 3D setup. One WebGL renderer draws every scene, because browsers allow
// only a few at a time, and each result is copied into that section's canvas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onMovementChange, setStill, still } from '../scripts/motion-setting';

export const palette = {
  red: '#c21f3a',
  peach: '#ff9e7a',
  plum: '#571845',
  pink: '#ffd0dc',
  paper: '#fff3f1',
  deep: '#2e0a1f',
};
export type Color = keyof typeof palette;

export interface Pointer {
  position: THREE.Vector2; // -1 to 1 on both axes, as Three.js expects
  over: boolean;
}

export interface Scene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  resize(aspect: number): void;
  update(seconds: number, pointer: Pointer): void;
  /** Runs once, the first time the scene is on screen. */
  enter?(): void;
  click?(pointer: Pointer): void;
  grab?(pointer: Pointer): void;
  /** `across` is how far the pointer went, where 2 is the full width. */
  drag?(across: number, pointer: Pointer): void;
  /** The pointer let go after a `grab`. */
  drop?(): void;
}

export const damp = THREE.MathUtils.damp;

const plain = new Map<string, THREE.MeshPhysicalMaterial>();

export function material(color: Color | `#${string}`, extra?: THREE.MeshPhysicalMaterialParameters) {
  const known = !extra && plain.get(color);
  if (known) return known;
  const made = new THREE.MeshPhysicalMaterial({
    color: color in palette ? palette[color as Color] : color,
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.4,
    ...extra,
  });
  if (!extra) plain.set(color, made);
  return made;
}

type Position = [x: number, y: number, z: number];

export function mesh<Look extends THREE.Material>(
  geometry: THREE.BufferGeometry,
  look: Look,
  position: Position = [0, 0, 0],
) {
  const object = new THREE.Mesh(geometry, look);
  object.position.set(...position);
  object.castShadow = object.receiveShadow = true;
  return object;
}

export const box = <Look extends THREE.Material>(w: number, h: number, d: number, look: Look, position?: Position) =>
  mesh(new THREE.BoxGeometry(w, h, d), look, position);

export const cylinder = <Look extends THREE.Material>(
  top: number,
  bottom: number,
  height: number,
  look: Look,
  position?: Position,
  sides = 40,
) =>
  mesh(new THREE.CylinderGeometry(top, bottom, height, sides), look, position);

const painted = new THREE.MeshPhysicalMaterial({
  vertexColors: true,
  roughness: 0.5,
  clearcoat: 0.35,
  clearcoatRoughness: 0.4,
});

/** Joins parts that never move apart into one object, so they are drawn in one go. */
export function joined(...parts: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[]) {
  const pieces = parts.map((part) => {
    part.updateMatrix();
    const piece = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    piece.applyMatrix4(part.matrix);
    const { r, g, b } = part.material.color;
    const colors = new Float32Array(piece.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
    return piece.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  });
  return mesh(mergeGeometries(pieces), painted);
}

/** A surface that only shows the shadows falling on it. */
export function shadowCatcher(opacity: number) {
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity }));
  surface.receiveShadow = true;
  return surface;
}

export async function picture(url: string) {
  const texture = await new THREE.TextureLoader().loadAsync(url);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function floor(y: number) {
  const surface = shadowCatcher(0.24);
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = y;
  return surface;
}

export function litScene(shadowSize: number) {
  const scene = new THREE.Scene();
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-3.5, 7, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -shadowSize,
    right: shadowSize,
    top: shadowSize,
    bottom: -shadowSize,
    near: 0.5,
    far: 24,
  });
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8c0, 2.1), sun);
  return scene;
}

/** Points the camera from `from` to `at`, further back if `width` units would not fit. */
export function frame(
  camera: THREE.PerspectiveCamera,
  aspect: number,
  from: THREE.Vector3,
  at: THREE.Vector3,
  width: number,
) {
  const view = from.clone().sub(at);
  const needed = width / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * aspect);
  camera.aspect = aspect;
  camera.position.copy(at).add(view.multiplyScalar(Math.max(1, needed / view.length())));
  camera.lookAt(at);
  camera.updateProjectionMatrix();
}

let renderer: THREE.WebGLRenderer | undefined;

function sharedRenderer() {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
  }
  return renderer;
}

const SLOW_FRAME = 0.05;
const FRAMES_TO_JUDGE = 60;

/**
 * Adds a canvas to `host` and draws the scene in it while it is on screen.
 * When movement is off, it draws the end result, and again only after a change.
 */
export function show(host: HTMLElement, view: Scene) {
  const gl = sharedRenderer();
  const canvas = document.createElement('canvas');
  const target = canvas.getContext('2d')!;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:${view.drag ? 'grab' : 'pointer'}`;

  const draw = () => {
    const { width, height } = canvas;
    // The renderer only grows, so scenes of different sizes do not resize it on every frame.
    const size = gl.getSize(new THREE.Vector2());
    if (size.x < width || size.y < height) gl.setSize(Math.max(size.x, width), Math.max(size.y, height), false);
    const bottom = gl.domElement.height - height;
    gl.setViewport(0, 0, width, height);
    gl.setScissor(0, 0, width, height);
    gl.setScissorTest(true);
    gl.render(view.scene, view.camera);
    target.clearRect(0, 0, width, height);
    target.drawImage(gl.domElement, 0, bottom, width, height, 0, 0, width, height);
  };

  const pointer: Pointer = { position: new THREE.Vector2(), over: false };
  /** Without movement, runs the scene ahead to where it comes to rest. */
  const settle = () => {
    if (!still) return;
    for (let i = 0; i < 120; i++) view.update(1 / 30, pointer);
    draw();
  };

  let held = false;
  let travelled = 0;
  const track = (event: PointerEvent) => {
    const area = canvas.getBoundingClientRect();
    const before = pointer.position.x;
    pointer.position.set(
      ((event.clientX - area.left) / area.width) * 2 - 1,
      1 - ((event.clientY - area.top) / area.height) * 2,
    );
    pointer.over = event.pointerType !== 'touch' && !still;
    return pointer.position.x - before;
  };
  canvas.addEventListener('pointerdown', (event) => {
    track(event);
    held = true;
    travelled = 0;
    view.grab?.(pointer);
    if (view.drag) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const before = pointer.position.clone();
    const across = track(event);
    if (!held) return;
    travelled += before.distanceTo(pointer.position);
    view.drag?.(across, pointer);
    if (view.drag) settle();
  });
  const release = () => {
    held = false;
    view.drop?.();
    if (view.drag) settle();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => (pointer.over = false));
  canvas.addEventListener('click', () => {
    if (travelled > 0.02) return;
    view.click?.(pointer);
    settle();
  });

  const fit = () => {
    const scale = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(host.clientWidth * scale);
    canvas.height = Math.round(host.clientHeight * scale);
    if (!canvas.width || !canvas.height) return;
    view.resize(canvas.width / canvas.height);
    view.update(0, pointer);
    draw();
  };
  host.append(canvas);
  fit();
  new ResizeObserver(fit).observe(host);

  let request = 0;
  let last = 0;
  let frames = 0;
  let spent = 0;
  const loop = (now: number) => {
    const seconds = Math.max(0, now - last) / 1000;
    last = now;
    // The first frames also prepare the shaders, so they do not count.
    if (++frames > 10 && frames <= 10 + FRAMES_TO_JUDGE) spent += Math.min(seconds, 0.2);
    if (spent > SLOW_FRAME * FRAMES_TO_JUDGE) setStill(true);
    if (still) return settle();
    view.update(Math.min(seconds, 0.05), pointer);
    draw();
    request = requestAnimationFrame(loop);
  };
  let entered = false;
  const enter = () => {
    if (!entered) view.enter?.();
    entered = true;
  };
  let visible = false;
  const start = () => {
    cancelAnimationFrame(request);
    if (!visible || still) return;
    last = performance.now();
    request = requestAnimationFrame(loop);
  };
  new IntersectionObserver((entries) => {
    // Several changes can arrive at once. The last one is how things are now.
    visible = entries.at(-1)!.isIntersecting;
    if (visible) {
      enter();
      settle();
    }
    start();
  }).observe(host);
  onMovementChange(() => {
    // Someone who presses play wants the movement, however slow the device is.
    if (!still) {
      frames = Infinity;
      spent = 0;
    }
    start();
  });
  if (still) {
    enter();
    settle();
  }

  return { settle };
}
