// Logistics System: a van with its near side left out. The crates of the last stop belong by the cab.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { still } from '../scripts/motion-setting';
import { box, cylinder, damp, frame, joined, litScene, material, mesh, palette, type Color, type Pointer, type Scene } from './stage';

const SIZE = 0.84;
const GAP = 0.9; // from one crate to the next
const DECK = 0.62; // height of the van's floor, and of the dock
const COLUMNS = 3;
const LEVELS = 2;
const HOLD = -1.35; // middle of the column by the cab
const DOCK = 2.15; // middle of the dock's first column
const DOOR = HOLD + GAP * 2.5 + 0.04;
const KERB = 0.12;
const LEG = 10; // from one stop to the next
const STOPS = 3;
const PAINT: Color[] = ['peach', 'red', 'pink'];

type Place = { in: 'van' | 'dock'; column: number } | { in: 'street'; spot: number; stop: number };
interface Crate {
  stop: number;
  place: Place;
  object: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;
  /** Where it goes next, one point after the other. The last one is where it stays. */
  path: THREE.Vector3[];
}
type Job = Generator<void, void, number>;

/** What the page needs to know: which crates are in the van, and how many of a later stop block each stop. */
export interface Load {
  aboard: boolean[];
  blocked: number[];
}

function crate(stop: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ink = canvas.getContext('2d')!;
  const color = palette[PAINT[stop - 1]];
  ink.fillStyle = color;
  ink.fillRect(0, 0, 256, 256);
  ink.fillStyle = stop === 2 ? palette.paper : palette.deep;
  ink.font = '800 150px "Alexandria Variable"';
  ink.textAlign = 'center';
  ink.fillText(String(stop), 128, 182);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return mesh(new RoundedBoxGeometry(SIZE, SIZE, 1.15, 3, 0.05), material('#ffffff', { map, emissive: palette.red, emissiveIntensity: 0 }));
}

function wheel(x: number) {
  const tyre = cylinder(0.37, 0.37, 0.24, material('#160510'));
  const rim = cylinder(0.22, 0.22, 0.26, material('paper'));
  const bolts = Array.from({ length: 5 }, (_, i) => {
    const angle = (i / 5) * Math.PI * 2;
    return cylinder(0.045, 0.045, 0.28, material('deep'), [Math.cos(angle) * 0.13, 0, Math.sin(angle) * 0.13], 10);
  });
  const one = joined(tyre, rim, ...bolts);
  one.geometry.rotateX(Math.PI / 2);
  one.position.set(x, 0.37, 0.72);
  return one;
}

function van() {
  const paper = material('paper');
  const red = material('red');
  const [front, back] = [HOLD - 0.5, DOOR];
  const long = back - front;
  const middle = (front + back) / 2;
  const top = DECK + LEVELS * SIZE + 0.2;
  const outline = new THREE.Shape();
  outline.moveTo(front, 0.36);
  outline.lineTo(front - 1.42, 0.36);
  outline.quadraticCurveTo(front - 1.5, 0.36, front - 1.5, 0.5);
  outline.lineTo(front - 1.46, 0.98);
  outline.quadraticCurveTo(front - 1.42, 1.12, front - 1.24, 1.18);
  outline.lineTo(front - 1.0, 1.25);
  outline.lineTo(front - 0.62, 1.98);
  outline.quadraticCurveTo(front - 0.55, 2.1, front - 0.4, 2.12);
  outline.lineTo(front, 2.2);
  const cab = mesh(new THREE.ExtrudeGeometry(outline, { depth: 1.36, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), red, [0, 0, -0.68]);
  const pane = new THREE.Shape([
    [front - 0.9, 1.27],
    [front - 0.53, 1.95],
    [front - 0.14, 2.02],
    [front - 0.14, 1.27],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const body = new THREE.Group();
  body.add(
    joined(
      cab,
      mesh(new THREE.ExtrudeGeometry(pane, { depth: 0.02, bevelEnabled: false }), material('deep'), [0, 0, 0.73]),
      box(0.2, 0.05, 0.05, material('deep'), [front - 0.28, 1.06, 0.75]),
      // The windscreen lies on the slope between the bonnet and the roof.
      (() => {
        const glass = box(0.72, 0.03, 1.2, material('deep'), [front - 0.86, 1.63, 0]);
        glass.rotation.z = Math.atan2(0.73, 0.38);
        return glass;
      })(),
      box(0.05, 0.16, 0.26, material('peach'), [front - 1.52, 0.86, 0.45]),
      box(0.05, 0.16, 0.26, material('peach'), [front - 1.52, 0.86, -0.45]),
      box(0.16, 0.14, 1.5, material('deep'), [front - 1.47, 0.42, 0]),
      // The load space, without its near side
      box(long, 0.14, 1.5, material('plum'), [middle, DECK - 0.07, 0]),
      box(long, 0.16, 0.1, red, [middle, DECK - 0.1, 0.76]),
      box(long, top - DECK, 0.07, paper, [middle, (top + DECK) / 2, -0.72]),
      box(0.07, top - DECK, 1.5, paper, [front + 0.03, (top + DECK) / 2, 0]),
      box(long + 0.04, 0.09, 1.56, paper, [middle, top + 0.02, 0]),
      box(0.08, top - DECK, 0.08, paper, [back - 0.04, (top + DECK) / 2, 0.72]),
      box(0.06, 0.2, 0.1, red, [back + 0.01, top - 0.2, 0.7]),
      // The back door, folded round against the far side
      box(0.9, top - DECK - 0.1, 0.06, paper, [back + 0.42, (top + DECK) / 2, -0.8]),
    ),
  );
  const wheels = [front - 0.82, back - 0.72].map(wheel);
  return { body, wheels };
}

/** A low house with a flat roof and a wind tower, like the old ones by Dubai Creek. */
function house(number: number) {
  const wall = material(PAINT[number - 1]);
  const dark = material('deep');
  const side = number === 2 ? 1 : -1;
  const parts = [
    box(3.4, 1.9, 1.6, wall, [0, 0.95, 0]),
    box(3.56, 0.16, 1.76, material('paper'), [0, 1.95, 0]),
    // The wind tower
    box(1, 1.3, 1, wall, [side * 1, 2.65, -0.1]),
    box(1.16, 0.14, 1.16, material('paper'), [side * 1, 3.34, -0.1]),
    ...[-0.28, 0, 0.28].map((x) => box(0.14, 0.78, 0.04, dark, [side * 1 + x, 2.78, 0.41])),
    // The door and its frame
    box(0.94, 1.42, 0.08, material('paper'), [side * -0.4, 0.71, 0.8]),
    box(0.74, 1.3, 0.1, material('plum'), [side * -0.4, 0.65, 0.81]),
    box(0.62, 0.62, 0.08, material('paper'), [side * 1, 1.1, 0.8]),
    box(0.48, 0.48, 0.1, dark, [side * 1, 1.1, 0.81]),
  ];
  return joined(...parts);
}

function numberSign(number: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = palette.paper;
  ink.beginPath();
  ink.arc(64, 64, 62, 0, Math.PI * 2);
  ink.fill();
  ink.fillStyle = palette.deep;
  ink.font = '800 84px "Alexandria Variable"';
  ink.textAlign = 'center';
  ink.fillText(String(number), 64, 95);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ map, transparent: true }));
}

/** Everything that stands still while the van drives: the dock, the three houses, the towers and the metro track. */
function city() {
  const group = new THREE.Group();
  const from = -LEG * STOPS - 16;
  const to = 16;
  const dock = joined(
    box(2.95, DECK - 0.04, 1.6, material('pink'), [DOCK + GAP, DECK / 2 - 0.02, 0]),
    ...[-1.2, -0.4, 0.4, 1.2].map((x) => box(0.4, 0.14, 0.02, material('deep'), [DOCK + GAP + x, DECK - 0.14, 0.81])),
  );
  const parts: Parameters<typeof joined> = [];
  let seed = 7;
  const roll = (low: number, high: number) => low + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (high - low);

  const windows: THREE.Vector3[] = [];
  const shades = ['#4a143b', '#6a2055', '#571845'] as const;
  for (let x = from, i = 0; x < to; i++) {
    const width = roll(1.1, 2);
    const height = roll(2.4, 6.2);
    const z = -8 - (i % 3) * 1.1;
    const look = material(shades[i % 3]);
    parts.push(box(width, height, 1, look, [x + width / 2, height / 2, z]));
    // Some have a narrower top, as the towers on Sheikh Zayed Road do.
    if (i % 4 === 1) parts.push(box(width * 0.55, 0.9, 0.7, look, [x + width / 2, height + 0.45, z]));
    if (i % 4 === 3)
      parts.push(
        box(width * 0.62, 0.5, 0.7, look, [x + width / 2, height + 0.25, z]),
        box(width * 0.3, 0.6, 0.4, look, [x + width / 2, height + 0.8, z]),
        cylinder(0.015, 0.05, 1.5, look, [x + width / 2, height + 1.8, z], 8),
      );
    for (let y = 0.8; y < height - 0.3; y += 0.42)
      for (let across = 0.26; across < width - 0.2; across += 0.34)
        if (roll(0, 1) < 0.3) windows.push(new THREE.Vector3(x + across, y, z + 0.51));
    x += width + roll(0.1, 0.7);
  }
  const lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.2), new THREE.MeshBasicMaterial({ color: '#e08a72' }), windows.length);
  const at = new THREE.Matrix4();
  windows.forEach((window, i) => lights.setMatrixAt(i, at.makeTranslation(window)));
  lights.frustumCulled = false;

  // The metro runs on legs, above the road.
  const track = material('#8d5c7c');
  parts.push(box(to - from, 0.2, 0.9, track, [(from + to) / 2, 3.0, -5]));
  for (let x = from; x < to; x += 5) parts.push(cylinder(0.2, 0.26, 2.9, track, [x + 1.4, 1.45, -5], 16));

  for (let stop = 1; stop <= STOPS; stop++) {
    const home = house(stop);
    home.position.set(DOCK + 0.9 - stop * LEG, KERB, -2.65);
    const sign = numberSign(stop);
    sign.position.set(home.position.x + (stop === 2 ? -1.27 : 1.27), KERB + 1.15, -1.82);
    group.add(home, sign);
  }
  for (let x = from; x < to; x += 1.7) parts.push(box(0.85, 0.01, 0.09, material('paper'), [x, 0.006, 1.75]));
  group.add(dull(joined(...parts)), lights, dock);
  return group;
}

function metro() {
  const parts = [-1.75, 0, 1.75].flatMap((x) => [
    box(1.68, 0.62, 0.7, material('paper'), [x, 0, 0]),
    box(1.5, 0.24, 0.72, material('deep'), [x, 0.08, 0]),
    box(1.68, 0.07, 0.72, material('red'), [x, -0.18, 0]),
  ]);
  const train = joined(...parts);
  train.position.set(0, 3.44, -5);
  return train;
}

// Without a shine, or the night would look grey.
const matte = new THREE.MeshLambertMaterial({ vertexColors: true });
function dull(object: THREE.Mesh) {
  object.material = matte;
  return object;
}

const ease = (t: number) => t * t * (3 - 2 * t);

export async function createVan(onLoad?: (load: Load) => void) {
  const scene = litScene(8);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const world = city();
  const train = metro();
  const { body, wheels } = van();
  const ground = dull(joined(
    box(80, 0.3, 9, material('#45133a'), [0, -0.15, 2.9]),
    box(80, 0.3, 8, material('#6b2356'), [0, KERB - 0.15, -5.6]),
  ));
  const crates: Crate[] = [3, 3, 2, 1, 1, 2].map((stop, i) => ({
    stop,
    place: i < 2 ? { in: 'van', column: 0 } : { in: 'dock', column: (i - 2) >> 1 },
    object: crate(stop),
    path: [],
  }));
  // The list above changes order as crates are stacked. The page counts them in this one.
  const fixed = [...crates];
  // Shows where the crate in hand would go.
  const ghost = new THREE.Mesh(
    new THREE.BoxGeometry(SIZE, SIZE, 1.15),
    new THREE.MeshBasicMaterial({ color: palette.plum, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  ghost.visible = false;
  scene.add(world, train, ground, body, ...wheels, ghost, ...crates.map(({ object }) => object));

  let driven = 0; // how far the van is from the dock
  let speed = 0;
  let bump = 0;
  let time = 0;
  let job: Job | undefined;
  let resting = false; // without movement, the round waits at each stop for the next press
  let held: Crate | undefined;
  let carried = false;
  let lit = 0;
  const start = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const base = new THREE.Vector3();
  let aim = 0; // the height the camera looks at

  const stack = (where: 'van' | 'dock', column: number) =>
    crates.filter(({ place }) => place.in === where && place.column === column);
  const levelOf = (one: Crate) => (one.place.in === 'street' ? 0 : stack(one.place.in, one.place.column).indexOf(one));
  const aboard = (one: Crate) => one.place.in === 'van';

  /** Where a crate rests. The dock and the street move past while the van drives. */
  function rest(one: Crate, into = new THREE.Vector3()) {
    const { place } = one;
    if (place.in === 'street')
      return into.set(DOCK + 0.2 + place.spot * GAP - place.stop * LEG + driven, KERB + SIZE / 2, -1.1);
    const y = DECK + SIZE / 2 + levelOf(one) * (SIZE + 0.01);
    if (place.in === 'van') return into.set(HOLD + place.column * GAP, y, 0);
    return into.set(DOCK + place.column * GAP + driven, y, 0);
  }

  /** Crates of later stops that have to come out first: on top of it, or between it and the door. */
  function inTheWay(one: Crate) {
    if (one.place.in !== 'van') return [];
    const { column } = one.place;
    const level = levelOf(one);
    return crates.filter(
      (other) =>
        other.place.in === 'van' &&
        other.stop > one.stop &&
        ((other.place.column === column && levelOf(other) > level) ||
          (other.place.column > column && levelOf(other) === level)),
    );
  }

  const report = () =>
    onLoad?.({
      aboard: fixed.map(aboard),
      blocked: Array.from({ length: STOPS }, (_, i) =>
        new Set(crates.filter(({ stop }) => stop === i + 1).flatMap(inTheWay)).size,
      ),
    });

  /** Puts a crate on top of a column. Whatever stood on it comes down by itself. */
  function put(one: Crate, place: Place, through = true) {
    const wasAboard = aboard(one);
    const level = one.object.position.y;
    crates.splice(crates.indexOf(one), 1);
    one.place = place;
    crates.push(one);
    const door = (y: number) => new THREE.Vector3(DOOR + 0.55, y, 0);
    one.path = [];
    if (through && wasAboard !== aboard(one)) one.path.push(door(wasAboard ? level : rest(one).y));
  }
  const free = (where: 'van' | 'dock', near = 0) =>
    Array.from({ length: COLUMNS }, (_, column) => column)
      .filter((column) => stack(where, column).length < LEVELS)
      .sort((a, b) => Math.abs(a - near) - Math.abs(b - near) || a - b)[0];

  const moving = () => crates.some(({ path }) => path.length > 0);
  function* pause(seconds: number): Job {
    for (let t = 0; t < seconds; ) t += yield;
  }
  function* calm(): Job {
    do yield;
    while (moving());
    yield* pause(0.25);
  }
  function* travel(to: number, seconds: number): Job {
    const from = driven;
    for (let t = 0; t < 1; ) {
      t = Math.min(1, t + (yield) / seconds);
      driven = THREE.MathUtils.lerp(from, to, ease(t));
    }
  }

  /** Last stop first. What already stands in its place stays there. */
  function* packing(): Job {
    const own = ({ stop }: Crate) => STOPS - stop;
    const wrong = fixed.filter((one) => one.place.in === 'van' && one.place.column !== own(one));
    for (const one of wrong) {
      put(one, { in: 'dock', column: free('dock')! });
      yield* pause(0.12);
    }
    if (wrong.length) yield* calm();
    for (const one of fixed.filter((one) => !aboard(one)).sort((a, b) => b.stop - a.stop)) {
      put(one, { in: 'van', column: own(one) });
      yield* pause(0.32);
    }
    yield* calm();
    report();
  }

  function* round(): Job {
    if (!crates.some(aboard)) yield* packing();
    for (let stop = 1; stop <= STOPS; stop++) {
      yield* travel(stop * LEG, 2.3);
      lit = stop;
      let spot = 0;
      for (;;) {
        // The one that is easiest to reach goes first.
        const one = crates
          .filter((other) => aboard(other) && other.stop === stop)
          .sort((a, b) => inTheWay(a).length - inTheWay(b).length || rest(b).x - rest(a).x || rest(b).y - rest(a).y)[0];
        if (!one) break;
        const blocking = inTheWay(one).sort((a, b) => rest(b).x - rest(a).x || rest(b).y - rest(a).y);
        const columns = blocking.map(({ place }) => (place as { column: number }).column);
        for (const [i, other] of blocking.entries()) {
          put(other, { in: 'street', spot: i, stop });
          other.path.push(new THREE.Vector3(DOCK + i * GAP, SIZE / 2, 1.55));
          other.path.push(new THREE.Vector3(Infinity, 0, 0));
          yield* pause(0.3);
        }
        if (blocking.length) yield* pause(0.5);
        put(one, { in: 'street', spot: spot++, stop });
        yield* pause(0.45);
        for (const i of [...blocking.keys()].reverse()) {
          put(blocking[i], { in: 'van', column: columns[i] });
          yield* pause(0.3);
        }
      }
      yield* calm();
      lit = 0;
      resting = still;
      yield;
    }
    // Back to the dock, where the same crates are waiting for the next day.
    yield* travel(0, 2.6);
    for (const one of fixed.filter(({ place }) => place.in === 'street')) {
      put(one, { in: 'dock', column: free('dock')! });
      rest(one, one.object.position).y += 3.4;
      yield* pause(0.1);
    }
    yield* calm();
    report();
  }

  const begin = (next: () => Job) => {
    resting = false;
    if (job) return;
    drop();
    job = next();
    job.next();
  };
  const toggle = (index: number) => {
    if (job) return;
    const one = fixed[index];
    if (aboard(one)) put(one, { in: 'dock', column: free('dock')! });
    else put(one, { in: 'van', column: free('van')! });
    report();
  };

  const ray = new THREE.Raycaster();
  const face = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.58);
  const hit = new THREE.Vector3();
  const under = ({ position }: Pointer) => {
    if (job) return;
    ray.setFromCamera(position, camera);
    const [first] = ray.intersectObjects(crates.map(({ object }) => object), false);
    return first && crates.find(({ object }) => object === first.object);
  };
  /** The column nearest to where the crate in hand is. Its own is free, whatever stands in it. */
  function nearest(one: Crate): Place {
    const { x } = one.object.position;
    const where = x < DOOR + 0.2 ? 'van' : 'dock';
    const from = where === 'van' ? HOLD : DOCK;
    const column = THREE.MathUtils.clamp(Math.round((x - from) / GAP), 0, COLUMNS - 1);
    if (one.place.in === where && one.place.column === column) return one.place;
    return { in: where, column: free(where, column)! };
  }
  function drop() {
    if (held && carried) {
      put(held, nearest(held), false);
      report();
    }
    held = undefined;
    carried = false;
  }

  const spot = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      const wide = aspect > 1.6;
      aim = wide ? 1.78 : 2.5;
      frame(camera, aspect, new THREE.Vector3(1.9, wide ? 2.75 : 3.9, 11.4), new THREE.Vector3(0.75, aim, 0), 9);
      base.copy(camera.position);
    },
    grab(pointer) {
      held = under(pointer);
      if (!held || !ray.ray.intersectPlane(face, hit)) return;
      start.copy(hit);
      offset.subVectors(held.object.position, hit);
    },
    drag(_, { position }) {
      if (!held) return;
      ray.setFromCamera(position, camera);
      if (!ray.ray.intersectPlane(face, hit)) return;
      carried ||= hit.distanceTo(start) > 0.15;
    },
    drop,
    click(pointer) {
      const one = under(pointer);
      if (one) toggle(fixed.indexOf(one));
    },
    update(seconds, pointer) {
      time += seconds;
      const before = driven;
      if (job && !resting && seconds && job.next(seconds).done) job = undefined;
      const now = seconds ? (driven - before) / seconds : 0;
      const push = seconds ? THREE.MathUtils.clamp((now - speed) / seconds, -12, 12) : 0;
      speed = now;
      world.position.x = driven;
      // It passes every twelve seconds or so.
      train.position.x = THREE.MathUtils.euclideanModulo(time * 3.6 + 21, 44) - 22 + driven * 0.4;

      // The body leans back when it sets off and forward when it brakes, and hums on the road.
      body.rotation.z = damp(body.rotation.z, push * -0.003, 6, seconds);
      bump = damp(bump, 0, 7, seconds);
      body.position.y = Math.sin(time * 38) * Math.min(1, Math.abs(speed)) * 0.008 - bump;
      for (const one of wheels) one.rotation.z += (driven - before) / 0.37;

      const hovered = pointer.over && !held ? under(pointer) : held;
      ghost.visible = carried && !!held;
      for (const one of crates) {
        const { object, path } = one;
        if (one === held && carried) {
          goal.copy(hit).add(offset);
          goal.y = Math.max(goal.y, DECK + SIZE / 2);
          goal.z = 1.25;
          object.position.lerp(goal, 1 - Math.exp(-20 * seconds));
          object.rotation.z = damp(object.rotation.z, THREE.MathUtils.clamp((object.position.x - goal.x) * 0.5, -0.3, 0.3), 10, seconds);
          const { place } = one;
          const to = nearest(one);
          // Its own column has it in the list already.
          const same = to === place;
          const level = same ? levelOf(one) : stack(to.in as 'van' | 'dock', (to as { column: number }).column).length;
          rest({ ...one, place: to }, spot).y = DECK + SIZE / 2 + level * (SIZE + 0.01);
          ghost.position.copy(spot);
          continue;
        }
        rest(one, spot);
        // A point at Infinity means: wait here until the next `put`.
        const next = path[0] && path[0].x !== Infinity ? path[0] : undefined;
        if (next) {
          object.position.lerp(next, 1 - Math.exp(-13 * seconds));
          if (object.position.distanceTo(next) < 0.16) path.shift();
        } else if (!path.length) {
          const far = object.position.distanceTo(spot);
          if (one.place.in !== 'van' && Math.abs(speed) > 0.01) object.position.copy(spot);
          else object.position.lerp(spot, 1 - Math.exp(-11 * seconds));
          if (far > 0.12 && object.position.distanceTo(spot) <= 0.12 && aboard(one)) bump = 0.035;
        }
        if (aboard(one) && !path.length) object.position.y += body.position.y * 0.5;
        object.rotation.z = damp(object.rotation.z, aboard(one) ? body.rotation.z : 0, 12, seconds);
        object.scale.setScalar(damp(object.scale.x, hovered?.stop === one.stop && !job ? 1.05 : 1, 12, seconds));
        // The ones that have to make way glow.
        const wait = path[0]?.x === Infinity || (lit > 0 && one.place.in === 'street' && one.stop > lit);
        object.material.emissiveIntensity = damp(object.material.emissiveIntensity, wait ? 0.55 : 0, 8, seconds);
      }

      const lean = pointer.over && !held ? pointer.position : { x: 0, y: 0 };
      camera.position.x = damp(camera.position.x, base.x + lean.x * 0.9, 3, seconds);
      camera.position.y = damp(camera.position.y, base.y + lean.y * 0.4, 3, seconds);
      camera.lookAt(0.75, aim, 0);
    },
  };
  for (const one of crates) rest(one, one.object.position);
  report();
  return { view, pack: () => begin(packing), drive: () => begin(round), toggle };
}
