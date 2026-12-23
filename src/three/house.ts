// EduSphere: its real sign-in page is the front of a building, and every school has a room behind it.
import * as THREE from 'three';
import front from '../assets/screens/edusphere.webp';
import { play } from './play';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, picture, type Color, type Scene } from './stage';

const WIDTH = 4.8;
const HEIGHT = 3;
const DEPTH = 1.7;
const ROOF = HEIGHT / 2 + 0.12;

function shell() {
  const wall = material('paper');
  const edge = material('red');
  const tank = (x: number, color: Color) => [
    cylinder(0.31, 0.31, 0.52, material(color), [x, ROOF + 0.46, -0.15], 32),
    cylinder(0.1, 0.3, 0.12, material(color), [x, ROOF + 0.78, -0.15], 32),
    box(0.5, 0.2, 0.5, material('deep'), [x, ROOF + 0.1, -0.15]),
  ];
  const dish = mesh(
    new THREE.SphereGeometry(0.42, 28, 14, 0, Math.PI * 2, 0, 0.95),
    material('paper', { side: THREE.DoubleSide }),
    [1.55, ROOF + 0.72, -0.1],
  );
  dish.rotation.set(2.1, 0, -0.5);
  const solid = joined(
    box(WIDTH + 0.2, 0.12, DEPTH + 0.1, wall, [0, HEIGHT / 2 + 0.06, 0]),
    box(WIDTH + 0.2, 0.12, DEPTH + 0.1, wall, [0, -HEIGHT / 2 - 0.06, 0]),
    box(WIDTH, 0.1, DEPTH, wall),
    ...[-WIDTH / 2 - 0.05, 0, WIDTH / 2 + 0.05].map((x) => box(0.1, HEIGHT, DEPTH, wall, [x, 0, 0])),
    ...[-1, 1].flatMap((side) => [
      box(WIDTH + 0.2, 0.3, 0.09, edge, [0, ROOF + 0.15, (side * DEPTH) / 2]),
      box(0.09, 0.3, DEPTH, edge, [side * (WIDTH / 2 + 0.05), ROOF + 0.15, 0]),
    ]),
    ...tank(-1.5, 'pink'),
    ...tank(-0.55, 'peach'),
    cylinder(0.035, 0.035, 0.6, material('deep'), [1.5, ROOF + 0.3, -0.2], 10),
  );
  return [solid, dish];
}

function room(color: Color, index: number) {
  const group = new THREE.Group();
  const paint = material(color);
  const ground = -HEIGHT / 4;
  group.position.set(((index % 2 ? 1 : -1) * WIDTH) / 4, ((index < 2 ? 1 : -1) * HEIGHT) / 4, 0);
  group.add(
    joined(
      box(WIDTH / 2 - 0.1, HEIGHT / 2 - 0.1, 0.06, paint, [0, 0, -DEPTH / 2 + 0.05]),
      box(WIDTH / 2 - 0.12, 0.05, DEPTH - 0.1, paint, [0, ground + 0.08, 0]),
      ...[-0.7, 0, 0.7].map((x) => box(0.36, 0.26, 0.24, material('paper'), [x, ground + 0.23, -0.35])),
    ),
  );
  const people = [0, 1, 2].map(() => {
    const person = joined(
      mesh(new THREE.CapsuleGeometry(0.13, 0.18, 6, 20), material(color === 'deep' ? 'peach' : 'deep'), [0, 0.22, 0]),
      mesh(new THREE.SphereGeometry(0.12, 20, 14), material(color === 'pink' ? 'red' : 'pink'), [0, 0.52, 0]),
    );
    group.add(person);
    return person;
  });
  // Stays in place while the room moves, so the room does not slip away from the pointer.
  const area = new THREE.Mesh(
    new THREE.BoxGeometry(WIDTH / 2, HEIGHT / 2, DEPTH),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  area.position.copy(group.position);
  return { group, people, area, ground };
}

export async function createHouse() {
  const scene = litScene(5);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const ray = new THREE.Raycaster();
  const building = new THREE.Group();
  const rooms = (['peach', 'pink', 'red', 'deep'] as const).map(room);
  building.add(...shell(), ...rooms.flatMap(({ group, area }) => [group, area]));

  const door = new THREE.Group();
  const panel = box(WIDTH + 0.1, HEIGHT + 0.1, 0.1, material('deep'));
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH - 0.02, HEIGHT),
    new THREE.MeshBasicMaterial({ map: await picture(front.src) }),
  );
  page.position.z = 0.056;
  door.add(panel, page);
  building.add(door);
  scene.add(building, floor(-1.62));

  const motion = { open: 0 };
  let opening = false;
  let shown: number | undefined;
  let time = 0;
  const slide = () => {
    opening = !opening;
    play(motion, { open: opening ? 1 : 0, duration: 1100, ease: 'inOutCubic' });
  };

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) =>
      frame(camera, aspect, new THREE.Vector3(1.7, 2, 10.4), new THREE.Vector3(-1.1, 0.12, 0), 9.3),
    enter: slide,
    click(pointer) {
      ray.setFromCamera(pointer.position, camera);
      if (ray.intersectObject(panel).length) slide();
    },
    update(seconds, pointer) {
      time += seconds;
      door.position.x = -motion.open * WIDTH * 0.6;
      door.position.z = DEPTH / 2 + 0.06 + Math.sin(motion.open * Math.PI) * 0.25;
      const turn = pointer.over ? pointer.position.x * 0.3 : Math.sin(time * 0.35) * 0.06;
      building.rotation.y = damp(building.rotation.y, turn, 3, seconds);

      let pointed: THREE.Object3D | undefined;
      if (pointer.over && motion.open > 0.6) {
        ray.setFromCamera(pointer.position, camera);
        pointed = ray.intersectObjects([panel, ...rooms.map(({ area }) => area)])[0]?.object;
      }
      rooms.forEach(({ group, people, area, ground }, i) => {
        group.position.z = damp(group.position.z, area === pointed || (i === shown && motion.open > 0.6) ? 0.75 : 0, 5, seconds);
        people.forEach((person, j) => {
          const step = time * (0.5 + 0.13 * j) + i * 1.7 + j * 2;
          person.position.set(
            Math.sin(step) * 0.85,
            ground + 0.1 + Math.abs(Math.sin(step * 6)) * 0.05,
            0.28 + Math.cos(step * 1.3) * 0.2,
          );
          person.rotation.z = Math.sin(step * 6) * 0.08;
        });
      });
    },
  };
  return {
    view,
    slide,
    /** Pulls one room out, or shuts the front when there is nothing to see. */
    answer(room?: number) {
      shown = room;
      if (opening !== (room !== undefined)) slide();
    },
  };
}
