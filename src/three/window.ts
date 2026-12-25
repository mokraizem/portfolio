// Christmas Eve: a frosted window over a snowy street, a mitten to wipe it, and a clock that moves the evening on.
import * as THREE from 'three';
import { play } from './play';
import { box, cylinder, damp, frame, joined, litScene, material, mesh, palette, type Color, type Pointer, type Scene } from './stage';

const WIDTH = 4.4;
const HEIGHT = 2.9;
const SILL = -HEIGHT / 2;
const GLOW = '#ffd84d';

/** The eight moments of the page, in minutes since midnight. The last one is the next morning. */
const MOMENTS = [1000, 1020, 1050, 1140, 1230, 1320, 1435, 1860];
const LAST = MOMENTS.length - 1;
const SKY = ['#a8354f', '#7d2850', '#571845', '#451238', '#3a0f2f', '#330c2a', '#2e0a1f', '#ffc3ae'].map((c) => new THREE.Color(c));
/** How much of the night lies over the street. */
const DARK = [0.3, 0.38, 0.46, 0.52, 0.56, 0.6, 0.64, 0];
/** How many of the windows are lit. By midnight everyone is asleep but one. */
const LIT = [0.35, 0.5, 0.7, 0.9, 1, 0.6, 0.01, 0];
const SNOW = [0.25, 0.3, 0.36, 0.48, 0.6, 0.75, 0.9, 1.25];

/** Reads a list between two of its moments. */
function between(list: number[], at: number) {
  const i = Math.min(Math.floor(at), LAST - 1);
  return THREE.MathUtils.lerp(list[i], list[i + 1], at - i);
}

// The same street, frost and snow every time, so the 3D takes over exactly where the still picture was.
function dice(seed: number) {
  return (from = 0, to = 1) => from + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (to - from);
}

/** Frost grows as ferns, three levels deep, as on the real page. */
function fern(ink: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, roll: ReturnType<typeof dice>, depth = 0) {
  const endX = x + Math.cos(angle) * length;
  const endY = y + Math.sin(angle) * length;
  ink.lineWidth = 3.4 - depth * 1.1;
  ink.beginPath();
  ink.moveTo(x, y);
  ink.lineTo(endX, endY);
  ink.stroke();
  if (depth === 2) return;
  for (let i = 1; i <= 7 - depth * 2; i++) {
    const t = i / (8 - depth * 2);
    for (const side of [1, -1])
      fern(ink, x + (endX - x) * t, y + (endY - y) * t, angle + side * roll(0.66, 0.8), length * (0.46 * (1 - t) + 0.09), roll, depth + 1);
  }
}

const PIXELS = 220; // per unit of glass

function frosted() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXELS;
  canvas.height = HEIGHT * PIXELS;
  const ink = canvas.getContext('2d')!;
  const { width, height } = canvas;
  ink.fillStyle = 'rgba(255,236,236,.62)';
  ink.fillRect(0, 0, width, height);
  ink.strokeStyle = 'rgba(255,255,255,.8)';
  ink.lineCap = 'round';
  const roll = dice(11);
  for (let i = 0; i < 26; i++) {
    const along = i / 26;
    const [x, y] =
      along < 0.3 ? [(along / 0.3) * width, 0]
      : along < 0.5 ? [width, ((along - 0.3) / 0.2) * height]
      : along < 0.8 ? [(1 - (along - 0.5) / 0.3) * width, height]
      : [0, (1 - (along - 0.8) / 0.2) * height];
    const inward = Math.atan2(height / 2 - y, width / 2 - x);
    fern(ink, x, y, inward + roll(-0.5, 0.5), roll(110, 230), roll);
  }
  return { canvas, ink };
}

/** Rubs a soft line of frost away. Places are in units of the glass. */
function rub(ink: CanvasRenderingContext2D, from: THREE.Vector2, to: THREE.Vector2) {
  const steps = Math.max(1, Math.ceil(from.distanceTo(to) / 0.06));
  ink.save();
  ink.globalCompositeOperation = 'destination-out';
  for (let i = 1; i <= steps; i++) {
    const x = (THREE.MathUtils.lerp(from.x, to.x, i / steps) + WIDTH / 2) * PIXELS;
    const y = (HEIGHT / 2 - THREE.MathUtils.lerp(from.y, to.y, i / steps)) * PIXELS;
    const radius = 0.4 * PIXELS;
    const soft = ink.createRadialGradient(x, y, radius * 0.72, x, y, radius);
    soft.addColorStop(0, 'rgba(0,0,0,.9)');
    soft.addColorStop(1, 'rgba(0,0,0,0)');
    ink.fillStyle = soft;
    ink.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ink.restore();
}

/** Where the mitten goes when it cleans the glass by itself, for `at` from 0 to 1. */
const sweep = (at: number, spot: THREE.Vector2) =>
  spot.set(Math.sin(at * Math.PI * 5 - Math.PI / 2) * 1.85, 1.1 - at * 2.15);

function gable(width: number, height: number, roof: number, depth: number, look: THREE.MeshPhysicalMaterial, x: number, z: number) {
  const outline = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0),
    new THREE.Vector2(width / 2, 0),
    new THREE.Vector2(width / 2, height),
    new THREE.Vector2(0, height + roof),
    new THREE.Vector2(-width / 2, height),
  ]);
  return mesh(new THREE.ExtrudeGeometry(outline, { depth, bevelEnabled: false }), look, [x, SILL - 0.35, z - depth]);
}

function street() {
  const group = new THREE.Group();
  const roll = dice(5);
  const walls: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[] = [];
  const roofs: THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>[] = [];
  const panes: THREE.Vector3[] = [];
  const row = (z: number, from: number, to: number, small: number, colors: Color[]) => {
    for (let x = from, i = 0; x < to; i++) {
      const width = roll(1.05, 1.4) * small;
      const height = roll(1.05, 1.75) * small;
      const roof = width * 0.5;
      const middle = x + width / 2;
      const base = SILL - 0.35;
      walls.push(gable(width, height, roof, 1, material(colors[i % colors.length]), middle, z));
      walls.push(box(0.16, 0.5, 0.2, material('deep'), [middle + width * 0.26, base + height + roof * 0.62, z - 0.5]));
      for (const side of [-1, 1]) {
        const slab = box(Math.hypot(width / 2, roof) + 0.1, 0.11, 1.12, material('paper'), [middle + (side * width) / 4, base + height + roof / 2 + 0.05, z - 0.46]);
        slab.rotation.z = -side * Math.atan2(roof, width / 2);
        roofs.push(slab);
      }
      if (small === 1) walls.push(box(0.22, 0.5, 0.04, material('deep'), [middle, base + 0.25, z + 0.01]));
      for (let y = base + 0.72; y < base + height; y += 0.52)
        for (const side of [-1, 1]) panes.push(new THREE.Vector3(middle + side * width * 0.25, y, z + 0.012));
      x += width + 0.02;
    }
  };
  row(-3, -4.3, 4.2, 1, ['red', 'peach', 'plum', 'pink', 'red', 'plum', 'peach']);
  row(-5.6, -5.2, 5.2, 1.5, ['plum', 'red', 'plum']);
  group.add(joined(...walls), joined(...roofs));

  const lamp = joined(
    cylinder(0.035, 0.05, 1.35, material('deep'), [0, 0.67, 0], 12),
    cylinder(0.17, 0.02, 0.09, material('deep'), [0, 1.33, 0], 6),
    cylinder(0.02, 0.22, 0.14, material('deep'), [0, 1.72, 0], 6),
  );
  lamp.position.set(-0.95, SILL - 0.3, -1.5);
  group.add(lamp);
  return { group, panes };
}

function mitten() {
  const red = material('red');
  const palm = mesh(new THREE.SphereGeometry(0.34, 28, 20).scale(1, 1.3, 0.5), red);
  const wrist = cylinder(0.27, 0.22, 0.34, red, [0, -0.36, 0], 28);
  wrist.scale.z = 0.62;
  const thumb = mesh(new THREE.CapsuleGeometry(0.115, 0.24, 8, 18), red, [-0.34, -0.06, 0.02]);
  thumb.rotation.z = 0.62;
  const cuff = mesh(new THREE.TorusGeometry(0.22, 0.09, 14, 32).rotateX(Math.PI / 2), material('peach'), [0, -0.55, 0]);
  cuff.scale.z = 0.72;
  return joined(palm, wrist, thumb, cuff);
}

function clock() {
  const group = new THREE.Group();
  const deep = material('deep');
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const tick = box(i % 3 ? 0.018 : 0.034, i % 3 ? 0.05 : 0.08, 0.01, deep, [Math.sin((i * Math.PI) / 6) * 0.29, Math.cos((i * Math.PI) / 6) * 0.29, 0.107]);
    tick.rotation.z = (-i * Math.PI) / 6;
    return tick;
  });
  const drum = cylinder(0.42, 0.42, 0.2, material('plum'), [0, 0, 0], 48);
  const face = cylinder(0.355, 0.355, 0.02, material('paper'), [0, 0, 0.095], 48);
  drum.rotation.x = face.rotation.x = Math.PI / 2;
  const feet = [-0.24, 0.24].map((x) => {
    const foot = cylinder(0.05, 0.03, 0.16, deep, [x, -0.42, 0], 12);
    foot.rotation.z = x * 1.6;
    return foot;
  });
  const hand = (width: number, length: number, z: number, color: Color) => {
    const pivot = new THREE.Group();
    pivot.position.z = z;
    pivot.add(box(width, length, 0.012, material(color), [0, length / 2 - 0.03, 0]));
    group.add(pivot);
    return pivot;
  };
  group.add(joined(drum, face, ...ticks, ...feet));
  return { group, hours: hand(0.042, 0.2, 0.118, 'deep'), minutes: hand(0.03, 0.3, 0.132, 'red') };
}

/** `onMoment` receives the number of the moment the clock is going to. */
export async function createWindow(onMoment?: (moment: number) => void) {
  const scene = litScene(5);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  // An unseen wall with a hole for the glass. It hides the parts of the street beside the window.
  const wall = new THREE.Shape([[-30, -30], [30, -30], [30, 30], [-30, 30]].map(([x, y]) => new THREE.Vector2(x, y)));
  const [w, h] = [WIDTH / 2 + 0.05, HEIGHT / 2 + 0.05];
  wall.holes.push(new THREE.Path([[-w, -h], [-w, h], [w, h], [w, -h]].map(([x, y]) => new THREE.Vector2(x, y))));
  const mask = new THREE.Mesh(new THREE.ShapeGeometry(wall), new THREE.MeshBasicMaterial({ colorWrite: false }));
  mask.renderOrder = -1;
  mask.position.z = -0.04;

  const red = material('red');
  const wood = joined(
    ...[-1, 1].map((side) => box(0.26, HEIGHT + 0.52, 0.34, red, [side * (WIDTH / 2 + 0.13), 0, 0.02])),
    ...[-1, 1].map((side) => box(WIDTH + 0.52, 0.26, 0.34, red, [0, side * (HEIGHT / 2 + 0.13), 0.02])),
    box(0.1, HEIGHT, 0.12, red, [0, 0, 0]),
    box(WIDTH, 0.1, 0.12, red, [0, 0.42, 0]),
    box(WIDTH + 1, 0.16, 1.15, material('peach'), [0, SILL - 0.2, 0.55]),
  );

  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({ color: SKY[0].clone() }));
  sky.position.z = -10;
  const { group: houses, panes } = street();
  const ground = mesh(new THREE.SphereGeometry(1, 40, 20).scale(9, 1, 3.6), material('paper'), [0, SILL - 1.4, -4]);
  scene.add(mask, wood, sky, houses, ground);

  // The night is one sheet of colour in front of the street. What shines is drawn after it.
  const night = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 12),
    new THREE.MeshBasicMaterial({ color: palette.deep, transparent: true, depthWrite: false }),
  );
  night.position.z = -0.6;
  night.renderOrder = 1;
  const shining = (geometry: THREE.BufferGeometry, color: string, order = 2) => {
    const light = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true }));
    light.renderOrder = order;
    return light;
  };
  const moon = shining(new THREE.CircleGeometry(0.62, 48), palette.paper);
  const lantern = shining(new THREE.CylinderGeometry(0.17, 0.1, 0.3, 6), GLOW);
  lantern.position.set(-0.95, SILL + 1.21, -1.5);

  const lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.2, 0.27), new THREE.MeshBasicMaterial({ transparent: true }), panes.length);
  lights.renderOrder = 2;
  const roll = dice(3);
  const place = new THREE.Matrix4();
  // The order in which the windows light up. Each fades in over its own short part of the evening.
  const turns = panes.map((at, i) => {
    lights.setMatrixAt(i, place.makeTranslation(at));
    return roll(0.02, 1);
  });
  // The one that is still awake at midnight, over the red door
  const awake = panes.findIndex(({ x, y, z }) => x > 1 && y > -0.9 && z > -4);
  turns[awake] = 0;

  const FLAKES = 170;
  const flakes = Array.from({ length: FLAKES }, () => ({
    at: new THREE.Vector3(roll(-4, 4), roll(-2, 3), roll(-4.5, -0.7)),
    speed: roll(0.28, 0.6),
    size: roll(0.5, 1.2),
  }));
  const snow = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.026, 1), new THREE.MeshBasicMaterial({ color: palette.paper, transparent: true }), FLAKES);
  snow.renderOrder = 3;
  snow.frustumCulled = lights.frustumCulled = false;
  scene.add(night, moon, lantern, lights, snow);

  const { canvas, ink } = frosted();
  // Someone has already wiped here, so it is clear what the mitten is for.
  const [here, there] = [new THREE.Vector2(-1.55, -0.55), new THREE.Vector2(0.35, -0.32)];
  rub(ink, here, there);
  rub(ink, there.clone().set(0.3, -0.72), here.clone().set(-1.3, -0.95));
  const fresh = document.createElement('canvas');
  fresh.width = canvas.width;
  fresh.height = canvas.height;
  fresh.getContext('2d')!.drawImage(canvas, 0, 0);
  const frost = new THREE.CanvasTexture(canvas);
  frost.colorSpace = THREE.SRGBColorSpace;
  frost.generateMipmaps = false;
  frost.minFilter = THREE.LinearFilter;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, HEIGHT), new THREE.MeshBasicMaterial({ map: frost, transparent: true, depthWrite: false }));
  glass.position.z = -0.02;
  glass.renderOrder = 4;
  scene.add(glass);

  const glove = mitten();
  const { group: alarm, hours, minutes } = clock();
  alarm.position.set(1.62, SILL + 0.37, 0.72);
  alarm.rotation.y = -0.22;
  scene.add(glove, alarm);

  const ray = new THREE.Raycaster();
  const onGlass = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  const rest = new THREE.Vector2(0.62, -0.72);
  const hand = rest.clone();
  const target = rest.clone();
  const last = new THREE.Vector2();
  const motion = { sweep: 1, ring: 0 };
  let swept = 1;
  let held = false;
  let sinceWipe = Infinity;
  let sinceFrost = 0;
  let at = 0;
  let goal = 0;
  let moment = 0;
  let time = 0;

  const point = ({ position }: Pointer, into: THREE.Vector2) => {
    ray.setFromCamera(position, camera);
    if (!ray.ray.intersectPlane(onGlass, hit)) return;
    into.set(
      THREE.MathUtils.clamp(hit.x, -WIDTH / 2 + 0.2, WIDTH / 2 - 0.2),
      THREE.MathUtils.clamp(hit.y, SILL + 0.2, HEIGHT / 2 - 0.2),
    );
  };
  const onClock = ({ position }: Pointer) => {
    ray.setFromCamera(position, camera);
    return ray.intersectObject(alarm).length > 0;
  };
  const wiped = (from: THREE.Vector2, to: THREE.Vector2) => {
    rub(ink, from, to);
    frost.needsUpdate = true;
    sinceWipe = 0;
  };
  const wipe = () => {
    swept = 0;
    motion.sweep = 0;
    play(motion, { sweep: 1, duration: 2400, ease: 'inOutSine' });
  };
  const later = () => {
    goal = goal > LAST - 0.5 ? 0 : Math.floor(goal + 0.5) + 1;
    play(motion, { ring: [1, 0], duration: 700, ease: 'outQuad' });
  };

  const color = new THREE.Color();
  const unlit = new THREE.Color(palette.deep);
  const lit = new THREE.Color(GLOW);
  const base = new THREE.Vector3();

  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      frame(camera, aspect, new THREE.Vector3(0.5, 0.55, 9), new THREE.Vector3(0, -0.12, 0), 6.3);
      base.copy(camera.position);
    },
    grab(pointer) {
      if (onClock(pointer)) return;
      held = true;
      motion.sweep = swept = 1;
      point(pointer, last);
      target.copy(last);
      wiped(last, last);
    },
    drag(_, pointer) {
      if (!held) return;
      point(pointer, target);
      wiped(last, target);
      last.copy(target);
    },
    drop: () => void (held = false),
    click: (pointer) => {
      if (onClock(pointer)) later();
    },
    update(seconds, pointer) {
      time += seconds;
      at = damp(at, goal, 3.2, seconds);
      if (Math.abs(at - goal) < 0.002) at = goal;
      if (Math.round(goal) !== moment) onMoment?.((moment = Math.round(goal)));

      // The street through the evening
      const early = Math.min(Math.floor(at), LAST - 1);
      sky.material.color.lerpColors(SKY[early], SKY[early + 1], at - early);
      night.material.opacity = between(DARK, at);
      const depth = between(SNOW, at);
      ground.position.y = SILL - 1.5 + depth * 0.34;
      // It comes up behind the roofs, and is gone by the morning.
      const risen = THREE.MathUtils.clamp((at - 1) / 5, 0, 1);
      moon.position.set(2.5 - risen * 1.2, -0.6 + risen * 2.25, -9);
      const shine = THREE.MathUtils.clamp((LAST - at) * 2, 0, 1);
      moon.material.opacity = shine;
      lantern.material.color.lerpColors(unlit, lit, shine);
      const share = between(LIT, at);
      turns.forEach((turn, i) => {
        color.lerpColors(unlit, lit, THREE.MathUtils.clamp((share - turn) * 12 + (turn ? 0 : 0.9), 0, 1));
        lights.setColorAt(i, color);
      });
      lights.instanceColor!.needsUpdate = true;
      flakes.forEach(({ at: flake, speed, size }, i) => {
        flake.y -= speed * seconds;
        if (flake.y < -2) flake.y += 5;
        place.makeScale(size, size, size).setPosition(flake.x + Math.sin(time * speed * 2 + i) * 0.12, flake.y, flake.z);
        snow.setMatrixAt(i, place);
      });
      snow.instanceMatrix.needsUpdate = true;

      const clockTime = between(MOMENTS, at);
      minutes.rotation.z = (-clockTime / 60) * Math.PI * 2;
      hours.rotation.z = (-clockTime / 720) * Math.PI * 2;
      alarm.rotation.z = Math.sin(motion.ring * 42) * motion.ring * 0.1;

      // The mitten: cleaning by itself, held, following the pointer, or waiting
      const busy = swept < 1;
      if (busy) {
        const next = motion.sweep;
        for (let step = swept; step < next; ) {
          sweep(step, last);
          step = Math.min(next, step + 0.01);
          wiped(last, sweep(step, target));
        }
        swept = next;
      } else if (!held) {
        if (pointer.over && !onClock(pointer)) point(pointer, target);
        else target.copy(rest);
      }
      const before = hand.x;
      hand.x = damp(hand.x, target.x, held || busy ? 26 : 9, seconds);
      hand.y = damp(hand.y, target.y, held || busy ? 26 : 9, seconds);
      const speed = seconds ? (hand.x - before) / seconds : 0;
      // Its fingers are what touches the glass, so the middle hangs a little lower.
      glove.position.set(hand.x + 0.05, hand.y - 0.12, damp(glove.position.z, held || busy ? 0.24 : 0.5, 10, seconds));
      glove.rotation.z = damp(glove.rotation.z, THREE.MathUtils.clamp(speed * -0.09, -0.5, 0.5) - 0.12, 8, seconds);
      glove.rotation.x = damp(glove.rotation.x, held || busy ? 0.02 : -0.22, 8, seconds);

      // The frost creeps back a while after the last wipe.
      sinceWipe += seconds;
      sinceFrost += seconds;
      if (sinceWipe > 7 && sinceWipe < 40 && sinceFrost > 0.25) {
        sinceFrost = 0;
        ink.globalAlpha = 0.05;
        ink.drawImage(fresh, 0, 0);
        ink.globalAlpha = 1;
        frost.needsUpdate = true;
      }

      // Leaning over shows more of the street on the other side.
      const lean = pointer.over ? pointer.position : { x: 0, y: 0 };
      camera.position.x = damp(camera.position.x, base.x + lean.x * 0.7, 3, seconds);
      camera.position.y = damp(camera.position.y, base.y + lean.y * 0.3, 3, seconds);
      camera.lookAt(0, -0.12, 0);
    },
  };
  return {
    view,
    wipe,
    later,
    /** Moves the clock to one of the eight moments. */
    set: (to: number) => void (goal = to),
    /** `change` is how much of the way across the screen was scrolled since the last call. */
    scroll: (change: number) => void (goal = THREE.MathUtils.clamp(goal + change * LAST, 0, LAST)),
  };
}
