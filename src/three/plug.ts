// The 404 page: the cable between the browser and the records has come out of its socket.
import * as THREE from 'three';
import { browser } from './browser';
import { play } from './play';
import { box, cylinder, damp, floor, frame, joined, litScene, material, mesh, type Scene } from './stage';

const HEIGHT = 0.42;
const LOOSE = new THREE.Vector3(0.1, HEIGHT, 1.3);
const SOCKET = new THREE.Vector3(1.75, HEIGHT, 0.2);
const CLOSE = 0.75;

function plug() {
  const body = cylinder(0.2, 0.26, 0.5, material('peach'), [-0.35, 0, 0], 32);
  const prongs = [-0.1, 0.1].map((z) => cylinder(0.035, 0.035, 0.3, material('deep'), [0.05, 0, z], 12));
  [body, ...prongs].forEach((part) => (part.rotation.z = -Math.PI / 2));
  return joined(body, ...prongs);
}

/** `onChange` receives whether the plug is in. */
export async function createPlug(onChange: (joined: boolean) => void) {
  const scene = litScene(6);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);

  const page = browser();
  page.position.set(-2.4, 0, -0.2);
  page.rotation.y = 0.25;
  const disks = (['plum', 'paper', 'plum'] as const).map((color) =>
    cylinder(0.78, 0.78, 0.4, material(color), [2.75, 0, 0.2], 48),
  );
  const outlet = joined(
    box(0.2, 0.7, 0.7, material('red'), [1.9, HEIGHT, 0.2]),
    box(0.22, 0.1, 0.1, material('deep'), [1.89, HEIGHT, 0.1]),
    box(0.22, 0.1, 0.1, material('deep'), [1.89, HEIGHT, 0.3]),
  );
  const end = plug();
  end.position.copy(LOOSE);
  const cable = mesh(new THREE.BufferGeometry(), material('peach'));
  scene.add(floor(0), page, ...disks, outlet, end, cable);

  const start = new THREE.Vector3(-2.4, 0.1, 0.1);
  const drawn = new THREE.Vector3(Infinity, 0, 0);
  function layCable() {
    if (drawn.equals(end.position)) return;
    drawn.copy(end.position);
    const back = end.position.clone().setX(end.position.x - 0.55);
    const middle = start.clone().lerp(back, 0.5).setY(0.08);
    // The slack lies on the floor in a wider bend the closer the plug is to the browser.
    middle.z += THREE.MathUtils.clamp(2.2 - start.distanceTo(back) * 0.45, 0.2, 1.6);
    const curve = new THREE.CatmullRomCurve3([start, middle, back.clone().setX(back.x - 0.3), back]);
    cable.geometry.dispose();
    cable.geometry = new THREE.TubeGeometry(curve, 60, 0.075, 8);
  }

  let joinedUp = false;
  let held = false;
  let moved = false;
  let near = 0;
  let time = 0;
  const go = (to: THREE.Vector3, duration: number) =>
    play(end.position, { x: to.x, y: to.y, z: to.z, duration, ease: 'inOutCubic' });
  const set = (value: boolean) => {
    joinedUp = value;
    onChange(value);
    return go(value ? SOCKET : LOOSE, 900);
  };

  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -HEIGHT);
  const point = new THREE.Vector3();

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(0.6, 4, 9), new THREE.Vector3(0.35, 0.55, 0.2), 7.8),
    grab({ position }) {
      ray.setFromCamera(position, camera);
      held = ray.intersectObjects([end, cable]).length > 0;
      moved = false;
    },
    drag(_, { position }) {
      if (!held) return;
      ray.setFromCamera(position, camera);
      if (!ray.ray.intersectPlane(ground, point)) return;
      moved = true;
      end.position.set(THREE.MathUtils.clamp(point.x, -1.4, SOCKET.x), HEIGHT, THREE.MathUtils.clamp(point.z, -1.2, 2.6));
      const close = end.position.distanceTo(SOCKET) < CLOSE;
      if (close !== joinedUp) {
        joinedUp = close;
        onChange(close);
      }
    },
    drop() {
      if (held && moved && joinedUp) go(SOCKET, 200);
      held = false;
    },
    click: () => void set(!joinedUp),
    update(seconds) {
      time += seconds;
      layCable();
      near = damp(near, joinedUp ? 1 : 0, 5, seconds);
      disks.forEach((disk, i) => (disk.position.y = 0.24 + i * (0.48 + near * 0.1 * (1 + Math.sin(time * 5 + i)))));
      page.scale.setScalar(1 + near * 0.1);
    },
  };
  return { view, plugIn: () => void set(!joinedUp) };
}
