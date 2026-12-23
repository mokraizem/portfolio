// Contact: an envelope that opens, and the letter Mohammed hopes to find in it.
import * as THREE from 'three';
import { drawBand } from './pattern';
import { play } from './play';
import { box, damp, frame, joined, litScene, material, mesh, palette, shadowCatcher, type Color, type Scene } from './stage';

const WIDTH = 4;
const HEIGHT = 2.5;

function triangle(points: [number, number][], color: Color, z: number) {
  const outline = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return mesh(new THREE.ExtrudeGeometry(outline, { depth: 0.035, bevelEnabled: false }), material(color), [0, 0, z]);
}

function sheet() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 620;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = palette.paper;
  ink.fillRect(0, 0, 1024, 620);
  drawBand(ink, 10, 171, 6, ['red', 'plum', 'peach', 'red']);
  ink.fillStyle = palette.deep;
  ink.font = '800 92px "Alexandria Variable", system-ui, sans-serif';
  ink.fillText('Hi Mohammed,', 60, 340);
  ink.font = '600 46px "Alexandria Variable", system-ui, sans-serif';
  ink.fillText('we have a backend role', 60, 424);
  ink.fillText('open on our team.', 60, 486);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const written = new THREE.Mesh(
    new THREE.PlaneGeometry(WIDTH - 0.35, 2.25),
    new THREE.MeshStandardMaterial({ map, roughness: 0.9 }),
  );
  written.position.z = 0.016;
  written.receiveShadow = true;
  return new THREE.Group().add(box(WIDTH - 0.35, 2.25, 0.03, material('paper')), written);
}

export async function createLetter() {
  const scene = litScene(5);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const [left, right, top, bottom] = [-WIDTH / 2, WIDTH / 2, HEIGHT / 2, -HEIGHT / 2];

  const seal = mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 8), material('red'), [0, -1.2, 0.2]);
  seal.rotation.x = Math.PI / 2;
  const flap = joined(triangle([[left, 0], [right, 0], [0, -1.55]], 'peach', 0.13), seal);
  flap.position.y = top;
  const page = sheet();
  page.position.z = -0.04;
  const envelope = new THREE.Group();
  envelope.rotation.set(-0.1, -0.3, 0.06);
  envelope.add(
    joined(
      box(WIDTH, HEIGHT, 0.05, material('peach'), [0, 0, -0.16]),
      triangle([[left, bottom], [right, bottom], [0, 0.25]], 'pink', 0.12),
      triangle([[left, bottom], [0, 0.02], [left, top]], 'peach', 0.07),
      triangle([[right, bottom], [0, 0.02], [right, top]], 'peach', 0.07),
    ),
    flap,
    page,
  );
  const wall = shadowCatcher(0.2);
  wall.position.z = -1.15;
  scene.add(envelope, wall);

  const motion = { open: 0 };
  let opened = false;
  let time = 0;
  const turn = (open: boolean) => {
    if (opened === open) return;
    opened = open;
    play(motion, { open: open ? 1 : 0, duration: 1500, ease: 'inOutCubic' });
  };

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(2.6, 1.3, 9.6), new THREE.Vector3(0, 0.15, 0), 7),
    enter: () => turn(true),
    click: () => turn(!opened),
    update(seconds, { over, position }) {
      time += seconds;
      // First the flap turns over, then the page rises.
      const flapped = Math.min(1, motion.open * 1.7);
      flap.rotation.x = flapped * Math.PI * 0.97;
      flap.position.z = flapped > 0.5 ? -0.16 : 0.02;
      page.position.y = Math.max(0, motion.open * 1.7 - 0.7) * 1.95;
      envelope.position.y = Math.sin(time * 0.9) * 0.09 - 0.35;
      envelope.rotation.y = damp(envelope.rotation.y, over ? position.x * 0.5 : -0.3 + Math.sin(time * 0.5) * 0.08, 3, seconds);
      envelope.rotation.x = damp(envelope.rotation.x, over ? position.y * -0.3 : -0.08, 3, seconds);
    },
  };
  return { view, open: () => turn(true) };
}
