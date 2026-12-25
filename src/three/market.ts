// E-Commerce System: a street of stalls, one basket, and one till at the end.
import * as THREE from 'three';
import till from '../assets/screens/e-commerce-system.webp';
import { bandMaterial } from './pattern';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, picture, type Color, type Scene } from './stage';

const GAP = 2.75;
const AWNINGS: Color[] = ['red', 'plum', 'peach', 'deep', 'red', 'plum', 'peach'];
const GOODS: Color[] = ['peach', 'red', 'pink', 'plum', 'paper'];
const stallX = (index: number) => (index - (AWNINGS.length - 1) / 2) * GAP;
const START = stallX(0);
const END = stallX(AWNINGS.length - 1) + 3.5;

const shapes = [
  new THREE.SphereGeometry(0.15, 20, 14),
  new THREE.CylinderGeometry(0.11, 0.15, 0.3, 18),
  new THREE.BoxGeometry(0.25, 0.25, 0.25),
  new THREE.TorusGeometry(0.12, 0.055, 12, 24),
  new THREE.CapsuleGeometry(0.1, 0.16, 6, 16),
];

function awning(color: Color) {
  const count = 8;
  const width = 2.3 / count;
  const scallop = new THREE.CylinderGeometry(width / 2, width / 2, 0.05, 20, 1, false, 0, Math.PI).rotateY(-Math.PI / 2);
  const roof = joined(
    ...Array.from({ length: count }, (_, i) => {
      const paint = material(i % 2 ? 'paper' : color);
      const x = -1.15 + width * (i + 0.5);
      const edge = mesh(scallop, paint, [x, 0, 1.26]);
      edge.rotation.x = Math.PI / 2 - 0.1;
      return [box(width, 0.05, 1.3, paint, [x, 0, 0.62]), edge];
    }).flat(),
  );
  roof.position.set(0, 2.62, -0.42);
  return roof;
}

function stall(color: Color, index: number) {
  const group = new THREE.Group();
  group.position.x = stallX(index);
  const goods = Array.from({ length: 6 }, (_, i) =>
    mesh(shapes[(index + (i % 2)) % 5], material(GOODS[(index + i) % 5]), [-0.75 + i * 0.3, 1.09, 0.12 + (i % 2) * 0.2]),
  );
  const [bought] = goods.splice(2, 1);
  bought.position.x += group.position.x;
  const pole = material('deep');
  const roof = awning(color);
  group.add(
    roof,
    joined(
      box(2, 0.85, 0.8, material(color), [0, 0.43, 0]),
      box(2.15, 0.08, 0.95, material('paper'), [0, 0.89, 0]),
      ...[-0.98, 0.98].flatMap((x) => [
        cylinder(0.035, 0.035, 2.35, pole, [x, 1.17, 0.42], 10),
        cylinder(0.035, 0.035, 2.7, pole, [x, 1.35, -0.4], 10),
      ]),
      ...goods,
    ),
  );
  return { group, roof, bought, home: bought.position.clone(), x: group.position.x, inBasket: 0 };
}

/** `onCount` receives how many stalls have something in the basket. */
export async function createMarket(onCount?: (stalls: number) => void) {
  const scene = litScene(9);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const stalls = AWNINGS.map(stall);
  scene.add(floor(0), ...stalls.flatMap(({ group, bought }) => [group, bought]));

  const frameColor = material('deep');
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.06),
    new THREE.MeshBasicMaterial({ map: await picture(till.src) }),
  );
  page.position.set(END, 1.75, 0.065);
  scene.add(
    page,
    joined(
      box(3.5, 2.24, 0.12, frameColor, [END, 1.75, 0]),
      ...[-1.3, 1.3].map((x) => box(0.12, 0.7, 0.12, frameColor, [END + x, 0.35, 0])),
    ),
  );

  const basket = new THREE.Group();
  const handle = mesh(new THREE.TorusGeometry(0.47, 0.035, 10, 32, Math.PI), material('red'), [0, 0.5, 0]);
  basket.add(
    mesh(
      new THREE.CylinderGeometry(0.5, 0.36, 0.42, 32, 1, true),
      bandMaterial('paper', ['red', 'plum', 'peach', 'red'], 1),
      [0, 0.31, 0],
    ),
    cylinder(0.36, 0.36, 0.04, material('paper'), [0, 0.1, 0], 32),
    handle,
  );
  scene.add(basket);

  let x = START + GAP + 0.9;
  let goal = x;
  let time = 0;
  let counted = 0;
  const spot = new THREE.Vector3();
  const walk = (distance: number) => (goal = THREE.MathUtils.clamp(goal + distance, START, END));

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(0, 2.6, 9.4), new THREE.Vector3(0, 1.28, 0), 4.6),
    drag: (across) => walk(across * -4.2),
    update(seconds) {
      time += seconds;
      const before = x;
      x = damp(x, goal, 4, seconds);
      const speed = seconds ? (x - before) / seconds : 0;
      camera.position.x = x + 0.5;
      camera.lookAt(x, 1.28, 0);
      basket.position.set(x, Math.abs(Math.sin(x * 3)) * 0.06, 1.75);
      basket.rotation.z = THREE.MathUtils.clamp(speed * -0.06, -0.2, 0.2);
      handle.rotation.x = THREE.MathUtils.clamp(speed * 0.05, -0.6, 0.6);

      let count = 0;
      stalls.forEach((stall, i) => {
        stall.roof.rotation.x = 0.3 + Math.sin(time * 1.3 + i) * 0.018;
        stall.inBasket = damp(stall.inBasket, x > stall.x + 0.2 ? 1 : 0, 5, seconds);
        const radius = count ? 0.22 : 0;
        spot.set(x + Math.cos(count * 2.4) * radius, 0.36 + count * 0.055, 1.75 + Math.sin(count * 2.4) * radius);
        if (stall.inBasket > 0.5) count++;
        stall.bought.position.lerpVectors(stall.home, spot, stall.inBasket);
        stall.bought.position.y += Math.sin(stall.inBasket * Math.PI) * 0.9;
        stall.bought.rotation.x = stall.inBasket * 5;
      });
      if (count !== counted) onCount?.((counted = count));
    },
  };
  return {
    view,
    back: () => walk(-GAP),
    on: () => walk(GAP),
    /** `change` is how much of the way across the screen was scrolled since the last call. */
    scroll: (change: number) => walk(change * (END - START)),
  };
}
