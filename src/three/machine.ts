// The intro: a big button, and the machine that answers it.
import * as THREE from 'three';
import { animate, createTimeline } from 'animejs';
import { cogGeometry } from './cog';
import { still } from '../scripts/motion-setting';
import { box, cylinder, damp, frame, litScene, material, mesh, palette, type Color, type Pointer, type Scene } from './stage';

const ANSWERS = ['Lesson opened', 'Order paid', 'Visit booked', 'Table ready'];
const BALL = 0.25;
const SECONDS_BETWEEN_PRESSES = 5.5;

function answerScreen(width: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(width, 1.2),
    new THREE.MeshBasicMaterial({ map: texture }),
  );
  const write = (text: string, lit: boolean) => {
    const ink = canvas.getContext('2d')!;
    const [first, second] = text.split(' ');
    ink.fillStyle = lit ? palette.peach : palette.paper;
    ink.fillRect(0, 0, 512, 300);
    ink.fillStyle = palette.deep;
    ink.textAlign = 'center';
    ink.font = '800 62px "Alexandria Variable", system-ui, sans-serif';
    ink.fillText(first, 256, 138);
    ink.fillText(second, 256, 212);
    texture.needsUpdate = true;
  };
  write('Press me', false);
  return { face, write };
}

/** All the parts. A narrow machine is squeezed sideways, so it fits a phone. */
function build(narrow: boolean) {
  const group = new THREE.Group();
  const x = (value: number) => value * (narrow ? 0.56 : 1);
  const look = {
    red: material('red'),
    peach: material('peach'),
    pink: material('pink'),
    paper: material('paper'),
    deep: material('deep'),
    earth: material('deep', { clearcoat: 0, roughness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.26,
      roughness: 0.1,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  };

  group.add(box(60, 14, 0.3, look.earth, [0, -7.2, -1.35]), box(60, 0.34, 3.4, look.paper, [0, -0.17, 0.2]));

  // The button
  const buttonX = x(2.1);
  const button = new THREE.Group();
  button.position.set(buttonX, 0, 0.3);
  if (narrow) button.scale.setScalar(0.8);
  const base = cylinder(1.55, 1.7, 0.42, look.deep, [0, 0.21, 0], 64);
  const cap = new THREE.Group();
  const side = cylinder(1.22, 1.22, 0.8, look.red, [0, 0.62, 0], 64);
  const dome = new THREE.SphereGeometry(1.22, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.34, 1);
  cap.add(side, mesh(dome, look.red, [0, 1.02, 0]));
  button.add(base, cap);
  group.add(button);

  // The screen
  const screenX = x(5.35);
  const screenWidth = narrow ? 0.72 : 1;
  const screen = answerScreen(2.14 * screenWidth);
  screen.face.position.set(screenX, 1.75, 0.205);
  const post = cylinder(0.13, 0.13, 1.1, look.deep, [screenX, 0.55, 0.1]);
  group.add(box(2.3 * screenWidth, 1.35, 0.2, look.deep, [screenX, 1.75, 0.1]), post, screen.face);

  // Ramps and pipes
  const ramp = (x1: number, y1: number, x2: number, y2: number) => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const part = new THREE.Group();
    part.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
    part.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    part.add(
      box(length, 0.12, 0.95, look.pink),
      box(length, 0.24, 0.08, look.pink, [0, 0.1, 0.46]),
      box(length, 0.24, 0.08, look.pink, [0, 0.1, -0.46]),
    );
    group.add(part);
    // Where the middle of a ball is when it lies on the ramp at `at`.
    return (at: number) => y1 + ((at - x1) / (x2 - x1)) * (y2 - y1) + 0.27;
  };
  const pipe = (at: number, top: number, bottom: number) => {
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, Math.abs(top - bottom), 32, 1, true),
      look.glass,
    );
    glass.position.set(at, (top + bottom) / 2, 0);
    group.add(glass);
    for (const y of [top, bottom]) {
      const ring = mesh(new THREE.TorusGeometry(0.37, 0.07, 12, 32), look.pink, [at, y, 0]);
      ring.rotation.x = Math.PI / 2;
      group.add(ring);
    }
  };
  const leftX = x(-5.75);
  const rightX = x(4.85);
  pipe(buttonX, -0.36, -1.15);
  const upper = ramp(buttonX + 0.5, -1.5, x(-5.4), -2.35);
  pipe(leftX, -2.3, -4.35);
  const lower = ramp(x(-6.1), -4.75, x(4.4), -5.25);
  pipe(rightX, 0.1, -4.95);

  // The gate that checks each ball
  const gateX = x(-0.6);
  const gate = new THREE.Group();
  gate.position.set(gateX, upper(gateX) + 0.42, 0);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI) / 2;
    arm.add(box(0.09, 0.56, 0.7, look.red, [0, 0.3, 0]));
    gate.add(arm);
  }
  const hub = cylinder(0.15, 0.15, 0.95, look.paper);
  hub.rotation.x = Math.PI / 2;
  gate.add(hub);
  group.add(gate, box(0.14, 1.1, 0.12, look.paper, [gateX, upper(gateX) + 0.95, -0.62]));

  // The cogs that do the work
  const cogShape = cogGeometry();
  const bigCog = mesh(cogShape, look.peach, [x(-4.1), -3.55, -0.55]);
  const smallCog = mesh(cogShape, look.red, [x(-4.1) + 1.42, -4.15, -0.55]);
  smallCog.scale.setScalar(0.72);
  group.add(bigCog, smallCog);

  // The drawers that keep the records
  const cabinetX = x(1.75);
  const cabinet = new THREE.Group();
  cabinet.position.set(cabinetX, narrow ? -3.4 : -3.1, -0.45);
  if (narrow) cabinet.scale.setScalar(0.72);
  cabinet.add(box(2.5, 2.2, 0.9, look.paper, [0, 0, -0.2]));
  const fronts = [look.peach, look.red, look.pink, look.peach, look.red, look.pink];
  const drawers = fronts.map((front, i) => {
    const drawer = new THREE.Group();
    drawer.position.set(i % 2 ? 0.58 : -0.58, 0.68 - Math.floor(i / 2) * 0.68, 0.25);
    const handle = cylinder(0.06, 0.06, 0.3, look.deep, [0, 0.02, 0.2]);
    handle.rotation.z = Math.PI / 2;
    drawer.add(
      box(1.06, 0.58, 0.16, front, [0, 0, 0.08]),
      box(0.92, 0.42, 0.8, look.deep, [0, -0.03, -0.35]),
      handle,
    );
    cabinet.add(drawer);
    return drawer;
  });
  group.add(cabinet);

  const stops = {
    top: [buttonX, -0.2],
    ramp: [buttonX, upper(buttonX)],
    gate: [gateX, upper(gateX)],
    cogs: [leftX, upper(x(-5.4))],
    turn: [leftX, lower(leftX)],
    drawers: [cabinetX, lower(cabinetX)],
    lift: [rightX, lower(x(4.4))],
    ground: [rightX, 0.1],
    screen: [screenX, 1.2],
  } as const;

  return { group, cap, gate, bigCog, smallCog, drawers, screen, stops };
}

export async function createMachine(onAnswer: (answer: string) => void) {
  const scene = litScene(10);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  const ray = new THREE.Raycaster();
  const motion = { press: 0, cogSpeed: 0.35 };
  const balls: THREE.Mesh[] = [];
  let narrow: boolean | undefined;
  let machine: ReturnType<typeof build>;
  let next = 0;
  let idle = SECONDS_BETWEEN_PRESSES - 1.2;
  let clearScreen = 0;

  function answer(text: string) {
    machine.screen.write(text, true);
    clearTimeout(clearScreen);
    clearScreen = window.setTimeout(() => machine.screen.write('Press me', false), 2200);
  }

  function nextAnswer() {
    const index = next++ % ANSWERS.length;
    return { text: ANSWERS[index], drawer: index + 1 };
  }

  function send(tell: boolean) {
    idle = 0;
    animate(motion, { press: [1, 0], duration: 650, ease: 'outQuad' });

    let ball = balls.find((b) => !b.visible);
    if (!ball) {
      if (balls.length === 10) return;
      const colors: Color[] = ['paper', 'peach', 'red', 'pink'];
      ball = mesh(new THREE.SphereGeometry(BALL, 28, 20), material(colors[balls.length % 4]));
      balls.push(ball);
    }
    const { stops, gate, drawers } = machine;
    const { text, drawer } = nextAnswer();
    const at = ball.position;
    const to = ([x, y]: readonly [number, number], duration: number, ease = 'linear') => ({ x, y, duration, ease });
    at.set(stops.top[0], stops.top[1], 0);
    machine.group.add(ball);
    ball.visible = true;

    createTimeline({ onComplete: () => (ball.visible = false) })
      .add(at, to(stops.ramp, 350, 'inQuad'))
      .add(at, to(stops.gate, 750))
      .call(() => animate(gate.rotation, { z: `+=${Math.PI / 2}`, duration: 700, ease: 'outQuad' }))
      .add(at, to(stops.cogs, 1100))
      .call(() => animate(motion, { cogSpeed: [7, 0.35], duration: 1800, ease: 'outQuad' }))
      .add(at, to(stops.turn, 500, 'inQuad'))
      .add(at, to(stops.drawers, 1300))
      .call(() =>
        animate(drawers[drawer].position, { z: [0.25, 1, 0.25], duration: 1300, ease: 'inOutQuad' }),
      )
      .add(at, to(stops.lift, 700))
      .add(at, to(stops.ground, 800, 'inOutQuad'))
      .add(at, { x: stops.screen[0], duration: 350, ease: 'linear' })
      .add(at, { y: [stops.ground[1], 1.6, stops.screen[1]], duration: 350, ease: 'outQuad' }, '<<')
      .call(() => {
        answer(text);
        if (tell) onAnswer(text);
      });
  }

  function press() {
    if (!still) return send(true);
    // Without movement: straight to the result.
    const { text } = nextAnswer();
    machine.screen.write(text, true);
    onAnswer(text);
  }

  const overCap = (pointer: Pointer) => {
    ray.setFromCamera(pointer.position, camera);
    return ray.intersectObject(machine.cap, true).length > 0;
  };

  const view: Scene = {
    scene,
    camera,
    resize(aspect) {
      if (narrow !== aspect < 1.05) {
        narrow = aspect < 1.05;
        if (machine) scene.remove(machine.group);
        balls.length = 0;
        machine = build(narrow);
        scene.add(machine.group);
      }
      const from = new THREE.Vector3(0, narrow ? 0.6 : 1.6, 21);
      frame(camera, aspect, from, new THREE.Vector3(0, narrow ? -1.6 : -1.35, 0), narrow ? 8.4 : 13.4);
    },
    click: press,
    update(seconds, pointer) {
      // It shows by itself what the button does, until someone points at it.
      if (!still && !pointer.over && (idle += seconds) > SECONDS_BETWEEN_PRESSES) send(false);

      const { cap, group, bigCog, smallCog } = machine;
      const lean = pointer.over && overCap(pointer) ? 0.08 : 0;
      cap.position.y = damp(cap.position.y, -0.5 * motion.press - lean, 24, seconds);
      group.rotation.y = damp(group.rotation.y, pointer.over ? pointer.position.x * 0.09 : 0, 3, seconds);
      group.rotation.x = damp(group.rotation.x, pointer.over ? -pointer.position.y * 0.05 : 0, 3, seconds);
      bigCog.rotation.z += seconds * motion.cogSpeed;
      smallCog.rotation.z -= seconds * motion.cogSpeed * 1.39;
    },
  };

  return { view, press };
}
