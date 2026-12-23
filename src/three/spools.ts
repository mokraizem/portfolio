// Experience: each spool is as long as the years it covers.
import * as THREE from 'three';
import { play } from './play';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, palette, type Color, type Scene } from './stage';

const YEAR = 1.45;
const RADIUS = 0.62;
const TURN = 0.085;
const TAIL = 3.1;
const yearX = (year: number) => (year - 2020.5) * YEAR;

// In the order of the list under the picture.
const ROLES: { from: number; to: number; color: Color; y: number }[] = [
  { from: 2023, to: 2024, color: 'red', y: 1.5 },
  { from: 2020, to: 2024, color: 'plum', y: 0.05 },
  { from: 2018, to: 2019, color: 'peach', y: 1.5 },
  { from: 2017, to: 2019, color: 'pink', y: 0.05 },
];

function spool({ from, to, color, y }: (typeof ROLES)[number]) {
  const length = (to - from) * YEAR;
  const group = new THREE.Group();
  group.position.set((yearX(from) + yearX(to)) / 2, y, 0);

  const ends = [-1, 1].flatMap((side) => [
    cylinder(RADIUS + 0.18, RADIUS + 0.18, 0.13, material('deep'), [side * (length / 2 - 0.07), 0, 0]),
    ...[0, 1, 2, 3].map((i) =>
      cylinder(0.1, 0.1, 0.14, material('paper'), [
        side * (length / 2 - 0.065),
        Math.cos((i * Math.PI) / 2) * 0.5,
        Math.sin((i * Math.PI) / 2) * 0.5,
      ], 16),
    ),
  ]);
  ends.forEach((end) => (end.rotation.z = Math.PI / 2));
  const core = cylinder(0.34, 0.34, length - 0.2, material('paper'));
  core.rotation.z = Math.PI / 2;

  const count = Math.round(length / TURN);
  const turns = new THREE.InstancedMesh(new THREE.TorusGeometry(RADIUS, 0.05, 6, 32), material(color), count);
  turns.castShadow = turns.receiveShadow = true;
  const turn = new THREE.Object3D();
  turn.rotation.set(0.04, Math.PI / 2, 0);
  for (let i = 0; i < count; i++) {
    turn.position.x = -length / 2 + 0.16 + (i * (length - 0.32)) / (count - 1);
    turn.scale.setScalar(0.93 + Math.sin((i / count) * Math.PI) * 0.14);
    turn.updateMatrix();
    turns.setMatrixAt(i, turn.matrix);
  }
  group.add(joined(...ends, core), turns);

  const tail = mesh(new THREE.BufferGeometry(), material(color));
  return { group, turns, count, tail, motion: { out: 0, spin: 0 }, drawn: 0, hover: 0 };
}

/** The loose end of the thread, `out` from 0 to 1. */
function tailGeometry({ x, y }: THREE.Vector3, out: number) {
  const points = Array.from({ length: 27 }, (_, i) => {
    const along = (i / 26) * out * TAIL;
    const drop = Math.min(along, y + 2.2);
    const onFloor = along - drop;
    return new THREE.Vector3(
      x + Math.sin(along * 2.2) * 0.12 * Math.min(1, along) + onFloor * 0.7,
      y - drop,
      RADIUS + 0.05 + Math.sin(along * 1.6) * 0.1 + onFloor * 0.6,
    );
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 60, 0.05, 8);
}

function yearLabel(year: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = palette.deep;
  ink.font = '800 74px "Alexandria Variable", system-ui, sans-serif';
  ink.textAlign = 'center';
  ink.fillText(String(year), 128, 74);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.45),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
  );
  label.position.set(yearX(year), -1.55, 0.7);
  return label;
}

export async function createSpools(onPick: (role: number) => void) {
  const scene = litScene(8);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const spools = ROLES.map(spool);
  const groups = spools.map(({ group }) => group);
  const rods = [1.5, 0.05].map((y) => {
    const rod = cylinder(0.09, 0.09, YEAR * 7 + 1.2, material('deep'), [0, y, 0], 16);
    rod.rotation.z = Math.PI / 2;
    return rod;
  });
  scene.add(
    floor(-2.3),
    joined(...rods, ...[-1, 1].map((side) => box(0.2, 4.7, 0.9, material('red'), [side * (YEAR * 3.5 + 0.65), 0.05, 0]))),
    ...spools.flatMap(({ group, tail }) => [group, tail]),
    ...Array.from({ length: 8 }, (_, i) => yearLabel(2017 + i)),
  );

  const ray = new THREE.Raycaster();
  const find = (position: THREE.Vector2) => {
    ray.setFromCamera(position, camera);
    const hit = ray.intersectObjects(groups, true)[0]?.object.parent;
    return groups.findIndex((group) => group === hit);
  };
  let time = 0;

  const choose = (chosen: number) =>
    spools.forEach(({ motion }, i) => {
      if (i === chosen) play(motion, { out: 1, spin: `+=${Math.PI * 4}`, duration: 1400, ease: 'outCubic' });
      else if (motion.out) play(motion, { out: 0, duration: 700, ease: 'outCubic' });
    });

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(-2.6, 3.4, 13), new THREE.Vector3(0, 0.1, 0), 12.6),
    enter: () => choose(0),
    click({ position }) {
      const role = find(position);
      if (role >= 0) onPick(role);
    },
    update(seconds, pointer) {
      time += seconds;
      const pointed = pointer.over ? find(pointer.position) : -1;
      const side = pointer.over ? pointer.position.x * 1.6 : Math.sin(time * 0.3) * 0.5;
      camera.position.x = damp(camera.position.x, -2.6 + side, 2, seconds);
      camera.lookAt(0, 0.1, 0);
      spools.forEach((spool, i) => {
        spool.hover = damp(spool.hover, i === pointed ? 7 : 0, 5, seconds);
        spool.motion.spin += spool.hover * seconds;
        spool.group.rotation.x = spool.motion.spin;
        const { out } = spool.motion;
        if (out === spool.drawn) return;
        spool.drawn = out;
        spool.tail.visible = out > 0.02;
        spool.tail.geometry.dispose();
        if (spool.tail.visible) spool.tail.geometry = tailGeometry(spool.group.position, out);
      });
    },
  };
  return {
    view,
    choose,
    /** Winds the thread onto the spools, `progress` from 0 to 1. */
    wind: (progress: number) =>
      spools.forEach(({ turns, count }) => (turns.count = Math.max(1, Math.round(count * progress)))),
  };
}
