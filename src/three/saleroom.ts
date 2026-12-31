// Live Auction: a saleroom. Whoever raises a paddle leads, and every bid gives the room its fifteen seconds back.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { still } from '../scripts/motion-setting';
import { play } from './play';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, palette, type Color, type Pointer, type Scene } from './stage';

// The plate camera's own numbers on the real site, in dollars.
const START = 980;
const STEP = 20;
const SECONDS = 15;
const YOU = 2;
const STAGE = 0.3; // height of the platform

// An aisle in the middle keeps the lot in view. `hand` is the side the paddle is on.
const PEOPLE: { x: number; coat: Color; paddle?: string; hand?: number }[] = [
  { x: -4.15, coat: 'pink', paddle: '88' },
  { x: -2.8, coat: 'plum' },
  { x: -1.6, coat: 'paper', paddle: '12' },
  { x: 1.6, coat: 'peach', paddle: 'You', hand: -1 },
  { x: 2.8, coat: 'pink' },
  { x: 4.15, coat: 'plum', paddle: '41', hand: -1 },
];

function written(width: number, height: number, draw: (ink: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ink = canvas.getContext('2d')!;
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  draw(ink);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

function label(text: string, ground: Color | undefined, color: Color, width = 512, height = 192) {
  return written(width, height, (ink) => {
    if (ground) {
      ink.fillStyle = palette[ground];
      ink.fillRect(0, 0, width, height);
    }
    ink.fillStyle = palette[color];
    ink.font = `800 ${Math.min(height * 0.6, (width / text.length) * 1.35)}px "Alexandria Variable"`;
    ink.fillText(text, width / 2, height * 0.53);
  });
}

function person({ x, coat, paddle, hand = 1 }: (typeof PEOPLE)[number], index: number) {
  const group = new THREE.Group();
  const dark = material('deep');
  const body = joined(
    cylinder(0.15, 0.37, 0.85, material(coat), [0, 0.88, 0]),
    mesh(new THREE.SphereGeometry(0.25, 28, 20), material(coat), [0, 1.46, 0]),
  );
  const chair = joined(
    mesh(new RoundedBoxGeometry(0.92, 0.5, 0.09, 4, 0.04), dark, [0, 0.82, 0.46]),
    box(0.86, 0.09, 0.8, dark, [0, 0.45, 0.05]),
    ...[-0.38, 0.38].flatMap((side) => [
      box(0.07, 0.9, 0.07, dark, [side, 0.45, 0.46]),
      box(0.07, 0.45, 0.07, dark, [side, 0.22, -0.3]),
    ]),
  );
  group.add(body, chair);
  let sign: THREE.Group | undefined;
  if (paddle) {
    const mine = paddle === 'You';
    const map = label(paddle, mine ? 'peach' : 'paper', 'deep', 256, 256);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.44, 48), new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
    face.position.set(0, 0.62, 0.036);
    const plate = cylinder(0.48, 0.48, 0.06, material(mine ? 'peach' : 'paper'), [0, 0.62, 0], 48);
    plate.rotation.x = Math.PI / 2;
    sign = new THREE.Group();
    sign.add(joined(plate, cylinder(0.05, 0.06, 0.8, dark, [0, -0.2, 0], 16)), face);
    group.add(sign);
  }
  return { group, body, sign, x, hand, index, up: 0, lift: 0, shake: 0 };
}

/** One wheel of the counter: ten flat faces with a digit on each. */
function drum(blankZero: boolean) {
  const map = written(1760, 160, (ink) => {
    ink.fillStyle = palette.paper;
    ink.fillRect(0, 0, 1760, 160);
    ink.fillStyle = palette.deep;
    ink.font = '800 124px "Alexandria Variable"';
    for (let i = blankZero ? 1 : 0; i < 10; i++) ink.fillText(String(i), i * 176 + 88, 86);
  });
  const wheel = new THREE.Group();
  const look = new THREE.MeshStandardMaterial({ map, roughness: 0.7 });
  const tall = 2 * 0.62 * Math.tan(Math.PI / 10);
  for (let i = 0; i < 10; i++) {
    const face = new THREE.PlaneGeometry(0.44, tall);
    const uv = face.attributes.uv;
    for (let at = 0; at < uv.count; at++) uv.setX(at, (uv.getX(at) + i) / 10);
    wheel.add(new THREE.Mesh(face.translate(0, 0, 0.62).rotateX((-i * Math.PI) / 5), look));
  }
  return { wheel, turned: 0, goal: 0 };
}

function counter() {
  const group = new THREE.Group();
  const deep = material('deep');
  const drums = [true, false, false, false].map(drum);
  drums.forEach(({ wheel }, i) => {
    wheel.position.set(-0.42 + i * 0.48, 2.3, -0.5);
    group.add(wheel);
  });
  const dollar = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.5),
    new THREE.MeshBasicMaterial({ map: label('$', undefined, 'peach', 128, 160), transparent: true }),
  );
  dollar.position.set(-0.93, 2.3, 0.01);
  group.add(
    joined(
      mesh(new RoundedBoxGeometry(2.7, 1.75, 1, 4, 0.12), deep, [0, 2.16, -0.5]),
      ...[-0.95, 0.95].map((x) => box(0.12, 1.3, 0.12, deep, [x, 0.65, -0.5])),
      box(2.3, 0.1, 0.8, deep, [0, 0.05, -0.5]),
    ),
    dollar,
  );
  const on = new THREE.MeshBasicMaterial({ color: palette.peach });
  const off = material('plum');
  const pegs = Array.from({ length: SECONDS }, (_, i) => {
    const peg = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.SphereGeometry(0.055, 14, 10), on);
    peg.position.set((i - (SECONDS - 1) / 2) * 0.158, 1.53, 0.01);
    group.add(peg);
    return peg;
  });
  return { group, drums, light: (left: number) => pegs.forEach((peg, i) => (peg.material = i < left ? on : off)) };
}

/** Lot 1: a folding plate camera on a tripod. */
function plateCamera() {
  const wood = material('peach');
  const dark = material('deep');
  const legs = [0.5, 2.6, 4.7].map((angle) => {
    const leg = cylinder(0.035, 0.028, 1.15, wood, [Math.sin(angle) * 0.24, 0.53, Math.cos(angle) * 0.24], 12);
    leg.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(-Math.sin(angle) * 0.36, 1, -Math.cos(angle) * 0.36).normalize(),
    );
    return leg;
  });
  const folds = Array.from({ length: 9 }, (_, i) => {
    const size = 0.78 - i * 0.032 - (i % 2) * 0.07;
    return box(size, size, 0.062, material(i % 2 ? 'plum' : 'pink'), [0, 1.62, -0.2 + i * 0.062]);
  });
  const barrel = (radius: number, long: number, look: Color, z: number) => {
    const ring = cylinder(radius, radius, long, material(look), [0, 1.62, z]);
    ring.rotation.x = Math.PI / 2;
    return ring;
  };
  return joined(
    ...legs,
    cylinder(0.17, 0.17, 0.08, dark, [0, 1.1, 0]),
    box(0.62, 0.07, 1.05, wood, [0, 1.17, 0.05]),
    box(0.94, 0.94, 0.2, wood, [0, 1.62, -0.34]),
    box(0.78, 0.78, 0.06, dark, [0, 1.62, -0.46]),
    ...folds,
    box(0.62, 0.72, 0.08, wood, [0, 1.56, 0.38]),
    barrel(0.21, 0.16, 'paper', 0.48),
    barrel(0.17, 0.3, 'deep', 0.54),
    barrel(0.2, 0.05, 'paper', 0.7),
    barrel(0.13, 0.02, 'plum', 0.73),
    cylinder(0.05, 0.05, 0.12, material('paper'), [0.4, 2.13, -0.34], 16),
  );
}

function rostrum() {
  const group = new THREE.Group();
  const auctioneer = joined(
    cylinder(0.17, 0.42, 1.2, material('deep'), [0, 1.35, 0]),
    mesh(new THREE.SphereGeometry(0.29, 28, 20), material('pink'), [0, 2.16, 0]),
    box(0.26, 0.1, 0.06, material('peach'), [0, 1.86, 0.17]),
  );
  auctioneer.position.z = -0.75;
  const gavel = new THREE.Group();
  const head = cylinder(0.13, 0.13, 0.42, material('deep'), [-0.62, 0.13, 0], 24);
  const rings = [-0.14, 0.14].map((y) => cylinder(0.14, 0.14, 0.04, material('peach'), [-0.62, 0.13 + y, 0], 24));
  const handle = cylinder(0.035, 0.05, 0.62, material('peach'), [-0.28, 0.13, 0], 12);
  handle.rotation.z = Math.PI / 2;
  // The head strikes with its end, so it stands upright on the block.
  gavel.add(joined(head, ...rings, handle));
  gavel.position.set(0.52, 1.72, 0.08);
  group.add(
    joined(
      box(1.35, 1.35, 0.7, material('paper'), [0, 0.68, 0]),
      box(1.6, 0.12, 0.95, material('deep'), [0, 1.4, 0]),
      box(1.05, 0.98, 0.04, material('pink'), [0, 0.68, 0.36]),
      cylinder(0.2, 0.23, 0.12, material('peach'), [-0.1, 1.52, 0.08]),
    ),
    auctioneer,
    gavel,
  );
  return { group, auctioneer, gavel };
}

export async function createSaleroom() {
  const scene = litScene(8);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  const people = PEOPLE.map(person);
  const bidders = people.filter(({ sign }) => sign);
  const board = counter();
  const desk = rostrum();
  const platform = mesh(new RoundedBoxGeometry(1, STAGE, 3, 3, 0.05), material('plum'), [0, STAGE / 2, -1.2]);

  const plinth = joined(
    cylinder(0.72, 0.78, 0.7, material('paper'), [0, 0.35, 0], 64),
    cylinder(0.8, 0.8, 0.07, material('deep'), [0, 0.03, 0], 64),
  );
  const lot = new THREE.Group().add(
    cylinder(0.66, 0.66, 0.07, material('peach'), [0, 0.035, 0], 64),
    plateCamera().translateY(0.07),
  );
  lot.position.y = 0.7;
  // The card on the plinth turns over when the lot is sold.
  const card = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.4), new THREE.MeshBasicMaterial({ map: label('Lot 1', undefined, 'paper'), transparent: true }));
  const back = new THREE.Mesh(front.geometry, new THREE.MeshBasicMaterial());
  front.position.z = 0.026;
  back.position.z = -0.026;
  back.rotation.x = Math.PI;
  card.add(box(1.12, 0.46, 0.05, material('deep')), front, back);
  card.position.set(0, 0.36, 0.98);
  const sale = new THREE.Group().add(plinth, lot, card);
  scene.add(floor(0), platform, board.group, sale, desk.group, ...people.map(({ group }) => group));

  const results = bidders.map(({ index }) => {
    const name = PEOPLE[index].paddle!;
    return label(name === 'You' ? 'Sold to you' : `Sold to ${name}`, 'peach', 'deep');
  });

  let price = START + STEP * 2;
  let leader = 1; // the place in `bidders`, or -1 before the first bid
  let left = SECONDS;
  let limit = 0; // where the others stop
  let answer = 3; // seconds until someone else bids
  let sold = false;
  let since = 0; // seconds since the sale
  let hurried = false;
  let time = 0;
  let spin = 0.35;
  let held: 'lot' | 'paddle' | undefined;
  const base = new THREE.Vector3();
  const goal = new THREE.Vector3();

  const newLimit = () => (limit = START + STEP * (6 + Math.floor(Math.random() * 6)));
  const showPrice = () =>
    board.drums.forEach((one, i) => {
      const digit = Math.floor(price / 10 ** (3 - i)) % 10;
      one.goal += THREE.MathUtils.euclideanModulo(digit - one.goal, 10);
    });
  const knock = (hard = false) =>
    play(desk.gavel.rotation, { z: [{ to: hard ? -1.15 : -0.5, duration: 190, ease: 'outQuad' }, { to: 0, duration: 110, ease: 'inQuad' }] });

  function open() {
    sold = hurried = false;
    price = START;
    leader = -1;
    left = SECONDS;
    answer = 2.5;
    newLimit();
    showPrice();
    play(card.rotation, { x: 0, duration: 700, ease: 'inOutCubic' });
  }
  function bid(who: number) {
    if (sold) open();
    // The server refuses a bid from whoever is leading already.
    if (leader === who) return void (bidders[who].shake = 1);
    if (leader >= 0) price += STEP;
    leader = who;
    left = SECONDS;
    hurried = false;
    showPrice();
    answer = who === YOU ? 1.2 + Math.random() * 1.2 : 4 + Math.random() * 5;
  }
  function close() {
    sold = true;
    since = 0;
    knock(true);
    if (leader < 0) return;
    back.material.map = results[leader];
    back.material.needsUpdate = true;
    play(card.rotation, { x: Math.PI, duration: 800, delay: 260, ease: 'inOutCubic' });
  }
  function hammer() {
    if (sold) return;
    if (leader < 0) bid(0);
    hurried = true;
    left = Math.min(left, 6);
  }
  function run(seconds: number) {
    if (sold) {
      since += seconds;
      if (since > 6 && !still) open();
      return;
    }
    // Without movement nobody hurries the visitor: only an answer to their bid, or the hammer they asked for.
    if (!still || hurried) {
      const before = left;
      left -= seconds * (hurried ? 2 : 1);
      if ((before > 4 && left <= 4) || (before > 2 && left <= 2)) knock();
      if (left <= 0) return close();
    }
    if (hurried || price >= limit || (still && leader !== YOU)) return;
    answer -= seconds;
    if (answer > 0) return;
    const others = [0, 1, 3].filter((who) => who !== leader);
    bid(others[Math.floor(Math.random() * others.length)]);
  }

  const ray = new THREE.Raycaster();
  /** Which bidder is under the pointer, or the desk. */
  function under({ position }: Pointer) {
    ray.setFromCamera(position, camera);
    const [first] = ray.intersectObjects([...bidders.map(({ group }) => group), desk.group, sale, board.group], true);
    if (!first) return;
    let object: THREE.Object3D | null = first.object;
    while (object) {
      if (object === desk.group) return 'desk' as const;
      const who = bidders.findIndex(({ group }) => group === object);
      if (who >= 0) return who;
      object = object.parent;
    }
  }

  let grabbed = 0;
  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      const wide = aspect > 1.45;
      platform.scale.x = wide ? 10.2 : 5.6;
      board.group.position.set(wide ? -3.3 : -0.85, wide ? STAGE : STAGE + 1.55, wide ? -0.9 : -2);
      sale.position.set(wide ? 0 : -0.95, STAGE, wide ? -0.7 : -0.5);
      desk.group.position.set(wide ? 3.35 : 1.45, STAGE, -0.7);
      for (const { group, x, sign } of people) {
        group.visible = wide || !!sign;
        // On a phone only the four with a paddle fit.
        group.position.set(wide ? x : Math.sign(x) * (Math.abs(x) < 2 ? 0.8 : 1.85), 0, 2.7);
        sign?.scale.setScalar(wide ? 1 : 0.8);
        group.scale.setScalar(wide ? 1 : 0.86);
      }
      goal.set(0, wide ? 1.72 : 2.1, 0);
      frame(camera, aspect, new THREE.Vector3(0, wide ? 3.5 : 3.9, 12.6), goal, wide ? 12.4 : 6.1);
      base.copy(camera.position);
    },
    grab(pointer) {
      held = under(pointer) === YOU ? 'paddle' : 'lot';
      grabbed = pointer.position.y;
    },
    drag(across, { position }) {
      if (held === 'lot') {
        spin = across * 40;
        lot.rotation.y += across * 4;
      } else bidders[YOU].lift = THREE.MathUtils.clamp((position.y - grabbed) * 2.2, 0, 1);
    },
    drop() {
      // Raised by hand, high enough for the auctioneer to see it.
      if (held === 'paddle' && bidders[YOU].lift > 0.45) bid(YOU);
      bidders[YOU].lift = 0;
      held = undefined;
    },
    click(pointer) {
      const what = under(pointer);
      if (what === 'desk') hammer();
      else if (what !== undefined) bid(what);
    },
    update(seconds, pointer) {
      time += seconds;
      if (seconds) run(seconds);
      const hovered = pointer.over && !held ? under(pointer) : undefined;

      for (const one of board.drums) {
        one.turned = damp(one.turned, one.goal, 7, seconds);
        one.wheel.rotation.x = (one.turned * Math.PI) / 5;
      }
      board.light(sold ? 0 : Math.ceil(left));

      spin = damp(spin, held ? 0 : 0.35, 1.6, seconds);
      if (held !== 'lot') lot.rotation.y += spin * seconds;

      bidders.forEach((one, who) => {
        const leads = who === leader;
        one.up = damp(one.up, Math.max(one.lift, leads ? 1 : hovered === who ? 0.3 : 0), 9, seconds);
        one.shake = damp(one.shake, 0, 3, seconds);
        const wave = leads && sold ? Math.sin(time * 9) * 0.22 * Math.max(0, 1 - since / 3) : 0;
        one.sign!.position.set(0.58 * one.hand, 0.95 + one.up * 1.05, 0.1);
        one.sign!.rotation.set(0, 0, one.hand * (one.up * 0.26 - 0.3) + wave + Math.sin(time * 40) * one.shake * 0.12);
      });
      // The room turns to whoever leads, and so does the auctioneer.
      const at = leader < 0 ? 0 : bidders[leader].group.position.x;
      for (const { body, group, index } of people) {
        body.rotation.z = damp(body.rotation.z, THREE.MathUtils.clamp((group.position.x - at) * 0.035, -0.12, 0.12), 4, seconds);
        body.position.y = Math.sin(time * 1.4 + index * 1.9) * 0.012;
      }
      desk.auctioneer.rotation.z = damp(desk.auctioneer.rotation.z, (desk.group.position.x - at) * 0.022, 4, seconds);
      desk.auctioneer.rotation.x = damp(desk.auctioneer.rotation.x, left < 4 && !sold ? 0.16 : 0, 5, seconds);

      const lean = pointer.over && !held ? pointer.position : { x: 0, y: 0 };
      camera.position.x = damp(camera.position.x, base.x + lean.x * 1.1, 3, seconds);
      camera.position.y = damp(camera.position.y, base.y + lean.y * 0.4, 3, seconds);
      camera.lookAt(goal);
    },
  };
  newLimit();
  showPrice();
  for (const one of board.drums) one.turned = one.goal;
  bidders[leader].up = 1;
  lot.rotation.y = 0.55;
  return { view, bid: () => bid(YOU), hammer, raise: (you: boolean) => bid(you ? YOU : 0) };
}
