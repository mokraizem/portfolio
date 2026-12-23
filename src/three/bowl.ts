// Taybat: a bowl of fruit that can be tossed.
import * as THREE from 'three';
import { play } from './play';
import { bandMaterial } from './pattern';
import { cylinder, damp, floor, frame, joined, litScene, material, mesh, type Scene } from './stage';

const RADIUS = 1.95;
const FLAT = 0.84;
const STEP = 1 / 60;
const YELLOW = '#ffd84d';

/** Spins an outline of [radius, height] points into a solid. */
function turned(points: [number, number][]) {
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const outline = curve.getPoints(18).map(({ x, y }) => new THREE.Vector2(Math.max(0, x), y));
  return new THREE.LatheGeometry(outline, 24);
}

function bananaGeometry() {
  const along = 20;
  const bend = 2.1;
  const geometry = new THREE.TorusGeometry(0.48, 0.13, 10, along, bend).translate(-0.24, -0.38, 0);
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const at = (i % (along + 1)) / along;
    const x = -0.24 + Math.cos(at * bend) * 0.48;
    const y = -0.38 + Math.sin(at * bend) * 0.48;
    const thickness = Math.sin(Math.PI * (0.06 + at * 0.88)) ** 0.45;
    points.setXYZ(i, x + (points.getX(i) - x) * thickness, y + (points.getY(i) - y) * thickness, points.getZ(i) * thickness);
  }
  geometry.computeVertexNormals();
  return geometry.scale(0.86, 0.86, 0.86);
}

function fruits() {
  const leaf = (y: number) => {
    const shape = new THREE.SphereGeometry(0.16, 12, 8).scale(1, 0.12, 0.5).translate(0.15, 0, 0);
    const part = mesh(shape, material('plum'), [0, y, 0]);
    part.rotation.z = 0.35;
    return [part, cylinder(0.022, 0.03, 0.14, material('deep'), [0, y + 0.03, 0], 8)];
  };
  // Each one rolls as a ball of its own radius.
  const orange = {
    radius: 0.44,
    model: joined(mesh(new THREE.SphereGeometry(0.44, 24, 16).scale(1, 0.93, 1), material('#ff9a2e')), ...leaf(0.41)),
  };
  const lemon = {
    radius: 0.42,
    model: mesh(
      turned([[0, -0.52], [0.09, -0.46], [0.3, -0.25], [0.36, 0], [0.3, 0.25], [0.09, 0.46], [0, 0.52]]),
      material(YELLOW),
    ),
  };
  const pear = {
    radius: 0.43,
    model: joined(
      mesh(turned([[0, -0.4], [0.28, -0.36], [0.42, -0.12], [0.3, 0.16], [0.17, 0.36], [0.12, 0.5], [0, 0.55]]), material('red')),
      ...leaf(0.55),
    ),
  };
  const banana = { radius: 0.46, model: mesh(bananaGeometry(), material(YELLOW)) };
  return [orange, lemon, pear, orange, banana];
}

function dish() {
  const curve = (radius: number, from: number, to: number, lift = 0) =>
    Array.from({ length: 25 }, (_, i) => {
      const angle = (Math.PI / 2) * (from + ((to - from) * i) / 24);
      return new THREE.Vector2(Math.sin(angle) * radius, -Math.cos(angle) * radius * FLAT + lift);
    });
  const group = new THREE.Group();
  const rim = mesh(new THREE.TorusGeometry(RADIUS + 0.06, 0.09, 14, 80), material('paper'));
  rim.rotation.x = Math.PI / 2;
  const outline = [...curve(RADIUS + 0.12, 0, 1), ...curve(RADIUS, 1, 0, 0.02)];
  group.add(
    mesh(new THREE.LatheGeometry(outline, 72), material('plum', { side: THREE.DoubleSide })),
    mesh(
      new THREE.LatheGeometry(curve(RADIUS + 0.135, 0.5, 0.96), 72),
      bandMaterial('plum', ['red', 'peach', 'pink', 'red'], 3),
    ),
    rim,
    cylinder(0.8, 0.95, 0.24, material('deep'), [0, -1.74, 0], 48),
  );
  return group;
}

export async function createBowl() {
  const scene = litScene(5);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const bowl = dish();
  scene.add(bowl, floor(-1.86));

  // The same start every time, so the 3D takes over exactly where the still picture was.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const kinds = fruits();
  const pieces = Array.from({ length: 26 }, (_, i) => {
    const { model, radius } = kinds[i % kinds.length];
    const piece = model.clone();
    piece.position.set((random() - 0.5) * 2, 1 + i * 0.22, (random() - 0.5) * 2);
    piece.rotation.set(random() * 1.2, random() * 6, random() * 1.6);
    scene.add(piece);
    return { piece, radius, at: piece.position, speed: new THREE.Vector3() };
  });

  const between = new THREE.Vector3();
  function step() {
    for (const { at, speed } of pieces) {
      speed.y -= 11 * STEP;
      speed.multiplyScalar(0.995);
      at.addScaledVector(speed, STEP);
    }
    for (let round = 0; round < 3; round++) {
      for (let i = 0; i < pieces.length; i++) {
        for (let j = i + 1; j < pieces.length; j++) {
          const a = pieces[i];
          const b = pieces[j];
          between.subVectors(b.at, a.at);
          const distance = between.length() || 1;
          const overlap = a.radius + b.radius - distance;
          if (overlap <= 0) continue;
          between.divideScalar(distance);
          a.at.addScaledVector(between, -overlap / 2);
          b.at.addScaledVector(between, overlap / 2);
          const closing = b.speed.dot(between) - a.speed.dot(between);
          if (closing >= 0) continue;
          a.speed.addScaledVector(between, closing * 0.55);
          b.speed.addScaledVector(between, closing * -0.55);
        }
      }
      for (const { at, speed, radius } of pieces) {
        const limit = RADIUS - radius;
        if (at.y < 0) {
          // Inside the bowl: push back from its curved wall.
          between.set(at.x, at.y / FLAT, at.z);
          const distance = between.length();
          if (distance <= limit) continue;
          between.divideScalar(distance);
          at.set(between.x * limit, between.y * limit * FLAT, between.z * limit);
          const outward = speed.dot(between);
          if (outward > 0) speed.addScaledVector(between, outward * -1.25);
          speed.multiplyScalar(0.985);
        } else {
          // Above it: keep the fruit from falling outside.
          const distance = Math.hypot(at.x, at.z);
          if (distance <= limit) continue;
          at.x *= limit / distance;
          at.z *= limit / distance;
          speed.x *= -0.3;
          speed.z *= -0.3;
        }
      }
    }
  }
  for (let i = 0; i < 420; i++) step();

  const motion = { lift: 0 };
  let owed = 0;
  const toss = () => {
    play(motion, { lift: [0, 0.35, 0], duration: 520, ease: 'inOutQuad' });
    for (const { speed } of pieces) {
      speed.x += (Math.random() - 0.5) * 2;
      speed.y += 4.2 + Math.random() * 2.6;
      speed.z += (Math.random() - 0.5) * 2;
    }
  };

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(0, 3.7, 8.6), new THREE.Vector3(0, 0.05, 0), 5.6),
    click: toss,
    update(seconds, pointer) {
      for (owed += seconds; owed > STEP; owed -= STEP) step();
      const lean = pointer.over ? pointer.position.x * 0.16 : 0;
      bowl.rotation.z = damp(bowl.rotation.z, -lean, 4, seconds);
      bowl.position.y = motion.lift;
      for (const { piece, speed, radius } of pieces) {
        speed.x += lean * seconds * 14;
        piece.rotation.z -= (speed.x * seconds) / radius;
        piece.rotation.x += (speed.z * seconds) / radius;
      }
    },
  };
  return { view, toss };
}
