// About: a request follows the thread from the browser to the database and the queue.
import * as THREE from 'three';
import { play } from './play';
import { cogGeometry } from './cog';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, type Scene } from './stage';

const WIDE = [[-5, 0.5], [-2.35, -0.5], [0.3, 0.7], [4.9, -1.7], [3.7, 2.1]];
const NARROW = [[-1.4, -5.6], [1.5, -3.5], [-1.1, -1], [1.6, 2.4], [-1.3, 4.4]];
const DATABASE = 3;

const paper = material('paper');
const red = material('red');

function browser() {
  return joined(
    box(1.7, 1.15, 0.14, material('pink'), [0, 0.95, 0]),
    box(1.7, 0.22, 0.17, red, [0, 1.42, 0.01]),
    box(0.75, 0.13, 0.17, paper, [-0.3, 1.08, 0.02]),
    box(1.2, 0.13, 0.17, paper, [-0.08, 0.86, 0.02]),
    box(0.45, 0.2, 0.18, red, [-0.45, 0.6, 0.02]),
    box(0.9, 0.1, 0.5, paper, [0, 0.05, 0]),
    box(0.16, 0.4, 0.12, paper, [0, 0.25, -0.03]),
  );
}

/** Every part, with how it reacts when a request is `near` (0 to 1). */
function parts() {
  const bar = box(0.1, 0.1, 1.05, red, [0, 0.95, 0]);
  const gate = joined(
    box(0.32, 1.5, 0.5, paper, [0, 0.75, -0.62]),
    box(0.32, 1.5, 0.5, paper, [0, 0.75, 0.62]),
    box(0.42, 0.34, 1.9, paper, [0, 1.66, 0]),
  );

  const cogShape = cogGeometry();
  const bigCog = mesh(cogShape, material('peach'), [0, 1, 0]);
  const smallCog = mesh(cogShape, material('plum'), [0.98, 0.62, 0.05]);
  smallCog.scale.setScalar(0.6);

  const disks = (['plum', 'paper', 'plum'] as const).map((color) => cylinder(0.78, 0.78, 0.4, material(color), undefined, 48));
  const rings = (['red', 'pink', 'peach'] as const).map((color, i) => {
    const ring = mesh(new THREE.TorusGeometry(0.62 - i * 0.15, 0.13, 14, 40), material(color));
    ring.rotation.x = Math.PI / 2;
    return ring;
  });

  const still = () => {};
  const list: { objects: THREE.Object3D[]; react(near: number, seconds: number, time: number): void }[] = [
    { objects: [browser()], react: still },
    { objects: [gate, bar], react: (near) => (bar.position.y = 0.55 + near * 0.75) },
    {
      objects: [bigCog, smallCog, box(2, 0.14, 0.9, paper, [0.2, 0.07, 0])],
      react(near, seconds) {
        bigCog.rotation.z += seconds * (0.3 + near * 5);
        smallCog.rotation.z -= seconds * (0.5 + near * 8);
      },
    },
    {
      objects: disks,
      react: (near) => disks.forEach((disk, i) => (disk.position.y = 0.24 + i * (0.48 + near * 0.16))),
    },
    {
      objects: [cylinder(0.09, 0.09, 1.3, paper, [0, 0.65, 0]), ...rings],
      react: (near, _, time) =>
        rings.forEach((ring, i) => (ring.position.y = 0.2 + i * 0.3 + near * 0.3 * Math.abs(Math.sin(time * 9 + i)))),
    },
  ];
  return list.map(({ objects, react }) => ({ group: new THREE.Group().add(...objects), react, near: 0 }));
}

/** `place` receives where each part's name belongs, in percent of the canvas. */
export async function createPath(place: (part: number, left: number, top: number) => void) {
  const scene = litScene(8);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const stops = parts();
  const groups = stops.map(({ group }) => group);
  const thread = material('peach');
  // Two threads, and a bead on each. They share the way to the cogs, and part there.
  const threads = [3, 4].map((end) => ({
    end,
    curve: new THREE.CatmullRomCurve3(),
    tube: mesh(new THREE.BufferGeometry(), thread),
    bead: mesh(new THREE.SphereGeometry(0.22, 28, 20), red),
  }));
  scene.add(floor(0), ...groups, ...threads.flatMap(({ tube, bead }) => [tube, bead]));

  const motion = { sent: 0 };
  let narrow: boolean | undefined;
  let time = 0;

  const label = new THREE.Vector3();
  function rewire() {
    const at = groups.map(({ position }) => position);
    const over = (part: number) => at[part].clone().setY(0.32);
    const sag = (from: number, to: number, bend: number) => {
      const middle = at[from].clone().lerp(at[to], 0.5);
      return middle.set(middle.x, 0.08, middle.z + bend);
    };
    for (const { end, curve, tube } of threads) {
      curve.points = [
        over(0),
        sag(0, 1, 0.7),
        over(1),
        sag(1, 2, -0.6),
        over(2),
        sag(2, end, end === DATABASE ? -0.5 : 0.5),
        over(end),
      ];
      curve.updateArcLengths();
      tube.geometry.dispose();
      tube.geometry = new THREE.TubeGeometry(curve, 120, 0.075, 8);
    }
    at.forEach((position, i) => {
      label.copy(position);
      if (i === DATABASE && !narrow) label.y += 2.25;
      else label.z += narrow ? 1.25 : 1.15;
      label.project(camera);
      place(i, (label.x + 1) * 50, (1 - label.y) * 50);
    });
  }

  function move(part: number, x: number, z: number) {
    groups[part].position.set(
      THREE.MathUtils.clamp(x, narrow ? -2.2 : -6, narrow ? 2.2 : 6),
      0,
      THREE.MathUtils.clamp(z, narrow ? -6 : -2.6, narrow ? 5 : 3),
    );
    rewire();
  }

  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const point = new THREE.Vector3();
  const offset = new THREE.Vector3();
  let held = -1;

  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      const turned = narrow !== aspect < 1.1;
      narrow = aspect < 1.1;
      if (turned) (narrow ? NARROW : WIDE).forEach(([x, z], i) => groups[i].position.set(x, 0, z));
      const from = narrow ? new THREE.Vector3(0, 12, 9.5) : new THREE.Vector3(0, 6.4, 11.2);
      frame(camera, aspect, from, new THREE.Vector3(0, 0.15, 0.2), narrow ? 6.6 : 13);
      camera.updateMatrixWorld();
      rewire();
    },
    grab({ position }) {
      ray.setFromCamera(position, camera);
      let part: THREE.Object3D | null | undefined = ray.intersectObjects(groups, true)[0]?.object;
      while (part && !groups.includes(part as THREE.Group)) part = part.parent;
      held = part ? groups.indexOf(part as THREE.Group) : -1;
      if (held >= 0 && ray.ray.intersectPlane(ground, point)) offset.subVectors(groups[held].position, point);
    },
    drag(_, { position }) {
      if (held < 0) return;
      ray.setFromCamera(position, camera);
      if (ray.ray.intersectPlane(ground, point)) move(held, point.x + offset.x, point.z + offset.z);
    },
    click: () => void play(motion, { sent: [0, 1], duration: 4000, ease: 'inOutSine' }),
    update(seconds) {
      time += seconds;
      for (const { curve, bead } of threads) {
        curve.getPointAt(motion.sent, bead.position);
        bead.position.y += 0.16;
      }
      for (const stop of stops) {
        const reached = threads.some(({ bead }) => bead.position.distanceTo(stop.group.position) < 0.75);
        stop.near = damp(stop.near, reached ? 1 : 0, 7, seconds);
        stop.group.scale.setScalar(1 + stop.near * 0.12);
        stop.react(stop.near, seconds, time);
      }
    },
  };
  return {
    view,
    nudge(part: number, x: number, z: number) {
      const { position } = groups[part];
      move(part, position.x + x, position.z + z);
    },
    scrollTo: (progress: number) => (motion.sent = progress),
  };
}
