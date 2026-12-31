// Skills: a hanging mobile. Every piece weighs as much as its level, and every arm hangs from its
// own centre of gravity, so taking one piece away really tips the rest.
import * as THREE from 'three';
import { damp, floor, frame, litScene, material, mesh, palette, type Color, type Pointer, type Scene } from './stage';

export interface Skill {
  name: string;
  level: string;
  /** 0 to 100. */
  weight: number;
}

type Shape = 'disc' | 'plate' | 'nut' | 'drum' | 'bubble';
interface Hung {
  cord: number;
  piece?: number;
  /** Where the piece hangs. An arm has no `x`: it hangs from the centre of gravity of its load. */
  x?: number;
  arm?: Hung[];
}

// The order of the skills in Skills.astro.
const LOOKS: [Shape, Color, Color][] = [
  ['disc', 'red', 'paper'], // Java
  ['plate', 'red', 'paper'], // Laravel
  ['disc', 'red', 'paper'], // PHP
  ['nut', 'red', 'paper'], // RESTful APIs
  ['drum', 'plum', 'paper'], // MySQL & SQL
  ['disc', 'peach', 'deep'], // JavaScript
  ['plate', 'peach', 'deep'], // TypeScript
  ['nut', 'peach', 'deep'], // Node.js
  ['plate', 'peach', 'deep'], // React / Next.js
  ['disc', 'deep', 'paper'], // Python
  ['disc', 'deep', 'paper'], // C#
  ['plate', 'peach', 'deep'], // Vue
  ['nut', 'plum', 'paper'], // Git & GitHub
  ['bubble', 'paper', 'deep'], // Arabic
  ['bubble', 'paper', 'deep'], // English
];

const p = (piece: number, x: number, cord: number): Hung => ({ piece, x, cord });
const a = (cord: number, ...arm: Hung[]): Hung => ({ cord, arm });
const WIDE = a(
  0,
  a(0.5, p(0, -5.5, 0.5), p(2, -3.95, 1.5), p(1, -2.5, 0.45), a(1.75, p(4, -2.45, 0.75), p(3, -0.75, 0.5))),
  a(0.45, p(13, -0.55, 0.35), p(6, 0.4, 2.05), p(14, 1.3, 0.55)),
  a(
    0.75,
    a(1.6, p(12, 1.5, 0.5), p(10, 2.95, 0.95)),
    p(5, 2.8, 0.4),
    p(7, 4.2, 0.95),
    a(2.15, p(9, 4.3, 0.7), p(11, 5.7, 0.4)),
    p(8, 5.85, 0.4),
  ),
);
const TALL = a(
  0,
  p(13, -1.75, 0.35),
  p(14, 1.75, 0.45),
  a(
    1.75,
    p(0, -2.15, 0.45),
    p(1, 0.8, 0.6),
    p(2, 2.25, 0.4),
    a(
      2.2,
      p(3, -2.26, 0.45),
      p(4, -0.85, 0.55),
      p(12, 2.1, 0.5),
      a(2.05, p(5, -2.26, 0.45), p(7, -0.83, 0.72), p(8, 2.1, 0.45), a(2.15, p(9, -2.15, 0.45), p(6, -0.7, 0.6), p(10, 0.75, 0.45), p(11, 2.15, 0.6))),
    ),
  ),
);

const DEPTH = 0.2;
/** From the middle of a piece to its upper edge, as a share of its radius. */
const TOP: Record<Shape, number> = { disc: 1, plate: 0.88, nut: 0.97, drum: 0.8, bubble: 0.72 };
const radius = (weight: number) => THREE.MathUtils.mapLinear(weight, 60, 100, 0.5, 0.78);

function outline(shape: Shape, r: number) {
  const path = new THREE.Shape();
  if (shape === 'nut') {
    for (let i = 0; i < 6; i++) {
      const at = (i * Math.PI) / 3;
      path[i ? 'lineTo' : 'moveTo'](Math.cos(at) * r * 1.12, Math.sin(at) * r * 1.12);
    }
    path.closePath();
  } else if (shape === 'disc') {
    path.absarc(0, 0, r, 0, Math.PI * 2);
  } else {
    const w = shape === 'bubble' ? r * 1.05 : r * 0.98;
    const h = shape === 'bubble' ? r * 0.72 : r * 0.88;
    const c = 0.2;
    path.moveTo(-w + c, h);
    path.lineTo(w - c, h);
    path.quadraticCurveTo(w, h, w, h - c);
    path.lineTo(w, -h + c);
    path.quadraticCurveTo(w, -h, w - c, -h);
    if (shape === 'bubble') {
      path.lineTo(-w * 0.15, -h);
      path.lineTo(-w * 0.55, -h - 0.26);
      path.lineTo(-w * 0.5, -h);
    }
    path.lineTo(-w + c, -h);
    path.quadraticCurveTo(-w, -h, -w, -h + c);
    path.lineTo(-w, h - c);
    path.quadraticCurveTo(-w, h, -w + c, h);
  }
  return path;
}

/** The name in as many lines as it has words, and the level under it. */
function label({ name, level }: Skill, ink: Color) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d')!;
  const lines = name.split('|');
  pen.fillStyle = palette[ink];
  pen.textAlign = 'center';
  const font = (weight: number, size: number) => `${weight} ${size}px "Alexandria Variable", system-ui, sans-serif`;
  let size = lines.length > 1 ? 50 : 60;
  pen.font = font(800, size);
  size *= Math.min(1, 212 / Math.max(...lines.map((line) => pen.measureText(line).width)));
  const top = 128 - ((lines.length - 1) * size + 46) / 2 + size * 0.36;
  pen.font = font(800, size);
  lines.forEach((line, i) => pen.fillText(line, 128, top + i * size));
  pen.font = font(600, 36);
  pen.fillText(level, 128, top + (lines.length - 1) * size + 46);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
}

function build(skill: Skill, [shape, color, ink]: (typeof LOOKS)[number]) {
  const r = radius(skill.weight);
  const body = new THREE.Group();
  const face = label(skill, ink);
  if (shape === 'drum') {
    const drum = mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, r * 1.6, 48), material(color));
    // Turned so that the middle of the label looks at the camera.
    const print = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.87, r * 0.87, r * 1.6, 32, 1, true, -1.1, 2.2), face);
    body.add(drum, print);
  } else {
    const solid = new THREE.ExtrudeGeometry(outline(shape, r - 0.04), {
      depth: DEPTH,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 4,
      curveSegments: 40,
    });
    const print = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.9, r * 1.9), face);
    print.position.z = DEPTH / 2 + 0.045;
    body.add(mesh(solid.translate(0, 0, -DEPTH / 2), material(color)), print);
  }
  return { body, top: r * TOP[shape] };
}

const FLOOR = { wide: -6.2, tall: -11.7 };

/** `onChange` receives a piece and whether it hangs. */
export async function createBalance(skills: Skill[], onChange: (piece: number, hangs: boolean) => void) {
  const scene = litScene(9);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 90);
  const ground = floor(0);
  scene.add(ground);
  const wire = material('deep');

  const pieces = skills.map((skill, i) => {
    const { body, top } = build(skill, LOOKS[i]);
    scene.add(body);
    return {
      body,
      top,
      mass: (skill.weight / 60) ** 2,
      hangs: true,
      hook: new THREE.Vector3(),
      turn: 0,
      spin: 0,
      swing: 0,
      speed: 0,
      fall: new THREE.Vector3(),
      back: 1, // 0 when it lies on the floor, 1 when it is on its hook
      from: new THREE.Vector3(),
    };
  });
  type Piece = (typeof pieces)[number];

  interface Load {
    x: number;
    length: number;
    cord: THREE.Mesh;
    piece?: Piece;
    arm?: Arm;
  }
  interface Arm {
    loads: Load[];
    rod: THREE.Mesh;
    tilt: number;
    speed: number;
    phase: number;
  }

  const thread = new THREE.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, -0.5, 0);
  let rig: THREE.Group | undefined;
  let top: Arm;
  let main: THREE.Mesh;
  let arms: Arm[] = [];

  const full = (hung: Hung): number =>
    hung.arm ? hung.arm.reduce((sum, each) => sum + full(each), 0) : pieces[hung.piece!].mass;
  const centre = (hung: Hung): number =>
    hung.arm ? hung.arm.reduce((sum, each) => sum + full(each) * centre(each), 0) / full(hung) : hung.x!;

  function assemble(plan: Hung): Arm {
    const loads = plan.arm!;
    const middle = centre(plan);
    const xs = loads.map((hung) => centre(hung) - middle);
    const [left, right] = [Math.min(...xs), Math.max(...xs)];
    const bow = Math.min(0.32, (right - left) * 0.06);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(left, 0, 0),
      new THREE.Vector3((left + right) / 2, bow * 2, 0),
      new THREE.Vector3(right, 0, 0),
    );
    const height = (x: number) => curve.getPoint((x - left) / (right - left)).y;
    const rod = mesh(new THREE.TubeGeometry(curve, 40, 0.045, 10).translate(0, -height(0), 0), wire);
    rod.rotation.order = 'YXZ';
    rig!.add(rod);
    const arm: Arm = { rod, tilt: 0, speed: 0, phase: arms.length * 1.9, loads: [] };
    arms.push(arm);
    arm.loads = loads.map((hung, i) => {
      const cord = mesh(thread, wire);
      cord.receiveShadow = false;
      rig!.add(cord);
      return {
        x: xs[i],
        length: hung.cord,
        cord,
        piece: hung.piece === undefined ? undefined : pieces[hung.piece],
        arm: hung.arm && assemble(hung),
      };
    });
    // The hooks sit on the bowed rod.
    arm.loads.forEach((load) => (load.cord.userData.y = height(load.x) - height(0)));
    return arm;
  }

  let tall: boolean | undefined;
  let side = 0;
  function hang(isTall: boolean) {
    if (tall === isTall) return;
    tall = isTall;
    if (rig) {
      scene.remove(rig);
      rig.traverse((part) => part instanceof THREE.Mesh && part.geometry !== thread && part.geometry.dispose());
    }
    rig = new THREE.Group();
    arms = [];
    top = assemble(tall ? TALL : WIDE);
    main = mesh(thread, wire);
    main.scale.y = 6;
    main.position.y = 6;
    rig.add(main);
    scene.add(rig);
    side = -centre(tall ? TALL : WIDE);
    ground.position.y = tall ? FLOOR.tall : FLOOR.wide;
  }
  hang(false);

  const mass = (load: Load): number =>
    load.arm ? load.arm.loads.reduce((sum, each) => sum + mass(each), 0) + 0.05 : load.piece!.hangs ? load.piece!.mass : 0;

  let time = 0;
  const hook = new THREE.Vector3();
  function pose(arm: Arm, at: THREE.Vector3, seconds: number) {
    let weight = 0;
    let turn = 0;
    for (const load of arm.loads) {
      const m = mass(load);
      weight += m;
      turn += m * load.x;
    }
    const lean = weight ? -Math.atan(turn / (weight * 2.4)) : 0;
    const goal = THREE.MathUtils.clamp(lean, -0.62, 0.62);
    arm.speed += ((goal - arm.tilt) * 14 - arm.speed * 2.2) * seconds;
    arm.tilt += arm.speed * seconds;
    arm.rod.position.copy(at);
    arm.rod.rotation.set(0, Math.sin(time * 0.35 + arm.phase) * (tall ? 0.1 : 0.16), arm.tilt);
    arm.rod.updateMatrixWorld();
    for (const load of arm.loads) {
      const from = hook.set(load.x, load.cord.userData.y, 0).applyMatrix4(arm.rod.matrixWorld).clone();
      load.cord.position.copy(from);
      load.cord.scale.y = load.length;
      load.cord.rotation.z = load.piece ? load.piece.swing : 0;
      if (load.arm) pose(load.arm, from.setY(from.y - load.length), seconds);
      else if (load.piece) {
        const { hook: end, swing } = load.piece;
        end.set(from.x + Math.sin(swing) * load.length, from.y - Math.cos(swing) * load.length, from.z);
      }
    }
  }

  const ray = new THREE.Raycaster();
  const point = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const find = ({ position }: Pointer) => {
    ray.setFromCamera(position, camera);
    const hit = ray.intersectObjects(pieces.map(({ body }) => body))[0];
    return hit ? pieces.findIndex(({ body }) => body === hit.object.parent) : -1;
  };

  let held = -1;
  let moved = false;
  let hot = -1;
  let pointerX = 0;
  function put(i: number, hangs: boolean) {
    const piece = pieces[i];
    if (piece.hangs === hangs) return;
    piece.hangs = hangs;
    piece.fall.set((Math.random() - 0.5) * 0.8, 1.2, 0);
    piece.from.copy(piece.body.position);
    piece.back = 0;
    onChange(i, hangs);
  }

  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      hang(aspect < 0.9);
      const [from, at, width] = tall ? [-5.1, -5.45, 6.2] : [-2.3, -3, 13.4];
      frame(camera, aspect, new THREE.Vector3(side, from, 10), new THREE.Vector3(side, at, 0), width);
    },
    enter() {
      arms.forEach((arm, i) => (arm.tilt = (i % 2 ? -1 : 1) * 0.42));
      pieces.forEach((piece, i) => (piece.swing = (i % 2 ? 1 : -1) * 0.5));
    },
    grab(pointer) {
      held = find(pointer);
      moved = false;
    },
    drag(across, { position }) {
      if (held < 0) return;
      moved ||= Math.abs(across) > 0.004;
      if (!moved) return;
      ray.setFromCamera(position, camera);
      if (!ray.ray.intersectPlane(plane, point)) return;
      put(held, false);
      pieces[held].body.position.set(point.x, Math.max(point.y, ground.position.y + 0.8), 0.9);
      pieces[held].fall.set(0, 0, 0);
    },
    drop() {
      held = -1;
    },
    click(pointer) {
      const i = find(pointer);
      if (i < 0) return;
      if (!pieces[i].hangs) return put(i, true);
      pieces[i].spin += 14;
      pieces[i].speed += 2;
    },
    update(seconds, pointer) {
      time += seconds;
      const before = hot;
      hot = pointer.over && held < 0 ? find(pointer) : -1;
      const push = THREE.MathUtils.clamp((pointer.position.x - pointerX) * 12, -2.4, 2.4);
      pointerX = pointer.position.x;
      if (hot >= 0 && hot !== before) {
        pieces[hot].speed += push;
        pieces[hot].spin += push * 1.5;
      }
      pose(top, new THREE.Vector3(), seconds);
      pieces.forEach((piece, i) => {
        const { body, fall, hook: end } = piece;
        piece.speed += (-piece.swing * 9 - piece.speed * 1.1) * seconds;
        piece.swing += piece.speed * seconds;
        piece.spin += (-Math.sin(piece.turn) * 6 - piece.spin * 1.3) * seconds;
        piece.turn += piece.spin * seconds;
        if (piece.hangs) {
          piece.back = Math.min(1, piece.back + seconds * 1.8);
          const eased = 1 - (1 - piece.back) ** 3;
          point.set(end.x + Math.sin(piece.swing) * piece.top, end.y - Math.cos(piece.swing) * piece.top, end.z);
          body.position.lerpVectors(piece.back < 1 ? piece.from : point, point, eased);
          body.rotation.set(damp(body.rotation.x, 0, 8, seconds), piece.turn + Math.sin(time * 0.5 + i) * 0.12, piece.swing);
        } else if (i !== held) {
          const rest = ground.position.y + piece.top + 0.02;
          fall.y -= 14 * seconds;
          body.position.addScaledVector(fall, seconds);
          if (body.position.y < rest) {
            body.position.y = rest;
            fall.y = Math.abs(fall.y) > 1 ? -fall.y * 0.35 : 0;
            fall.x *= 0.7;
            fall.z *= 0.7;
          }
          body.rotation.x = damp(body.rotation.x, -0.12, 5, seconds);
          body.rotation.y = damp(body.rotation.y, 0, 5, seconds);
          body.rotation.z = damp(body.rotation.z, 0, 5, seconds);
        }
      });
    },
  };

  return {
    view,
    toggle: (i: number) => put(i, !pieces[i].hangs),
    /** A tug on one piece, to show which one is meant. */
    tug(i: number) {
      pieces[i].speed += 5;
      pieces[i].spin += 12;
    },
    hangAll: () => pieces.forEach((_, i) => put(i, true)),
  };
}
