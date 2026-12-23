// HealthCareApp: a heartbeat travels through a cross of blocks.
import * as THREE from 'three';
import { play } from './play';
import { damp, frame, litScene, material, palette, shadowCatcher, type Scene } from './stage';

const SIZE = 0.27;

/** The line of a heart monitor, for `at` from 0 to 1. */
function beat(at: number) {
  const bump = (middle: number, width: number, height: number) => height * Math.exp(-(((at - middle) / width) ** 2));
  return (
    bump(0.18, 0.035, 0.22) + bump(0.34, 0.02, -0.3) + bump(0.4, 0.022, 1.5) + bump(0.46, 0.022, -0.55) + bump(0.66, 0.05, 0.36)
  );
}

export async function createPulse() {
  const scene = litScene(4);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  const cells: THREE.Vector3[] = [];
  for (let z = 0; z < 2; z++)
    for (let y = -7; y <= 7; y++)
      for (let x = -7; x <= 7; x++)
        if (Math.abs(x) <= 2 || Math.abs(y) <= 2) cells.push(new THREE.Vector3(x, y, -z).multiplyScalar(SIZE));

  const blocks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.245, 0.245, 0.245),
    material('#ffffff'),
    cells.length,
  );
  blocks.castShadow = blocks.receiveShadow = true;
  // The blocks move, so the bounds measured once would hide or miss them.
  blocks.frustumCulled = false;
  const cross = new THREE.Group().add(blocks);
  const wall = shadowCatcher(0.22);
  wall.position.z = -0.85;
  scene.add(cross, wall);

  const calm = new THREE.Color(palette.paper);
  const alive = new THREE.Color(palette.peach);
  const color = new THREE.Color();
  const block = new THREE.Object3D();
  const ray = new THREE.Raycaster();
  const front = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const touched = new THREE.Vector3(9, 9, 0);
  const hit = new THREE.Vector3();
  const away = new THREE.Vector3(9, 9, 0);
  const motion = { extra: 0 };
  let time = 0;

  const extraBeat = () => {
    play(motion, { extra: [1, 0], duration: 1600, ease: 'outCubic' });
  };

  const view: Scene = {
    scene,
    camera,
    resize: (aspect) => frame(camera, aspect, new THREE.Vector3(-2.4, 1.4, 8.6), new THREE.Vector3(), 6.8),
    click: extraBeat,
    update(seconds, pointer) {
      time += seconds;
      const { over, position } = pointer;
      cross.rotation.y = damp(cross.rotation.y, over ? position.x * 0.45 : -0.1 + Math.sin(time * 0.5) * 0.12, 3, seconds);
      cross.rotation.x = damp(cross.rotation.x, over ? position.y * -0.3 : 0, 3, seconds);
      let target = away;
      if (over) {
        ray.setFromCamera(position, camera);
        if (ray.ray.intersectPlane(front, hit)) target = cross.worldToLocal(hit);
      }
      touched.lerp(target, 1 - Math.exp(-(over ? 20 : 3) * seconds));

      const { extra } = motion;
      cells.forEach(({ x, y, z }, i) => {
        const along = THREE.MathUtils.euclideanModulo(((x + 2) / 4) * 0.62 - time * 0.42, 1);
        const height = beat(1 - along);
        const nearLine = 0.3 + Math.exp(-((y / 1.1) ** 2));
        const pressed = Math.exp(-((x - touched.x) ** 2 + (y - touched.y) ** 2) * 2.4);
        const ripple = extra * Math.sin(Math.hypot(x, y) * 4 - extra * 9) * 0.4;
        block.position.set(
          x * (1 + extra * 0.12),
          y * (1 + extra * 0.12),
          z + height * 0.6 * nearLine - pressed * 0.55 + ripple,
        );
        block.scale.setScalar(1 + Math.max(0, height) * 0.12);
        block.updateMatrix();
        blocks.setMatrixAt(i, block.matrix);
        blocks.setColorAt(i, color.copy(calm).lerp(alive, Math.min(1, Math.abs(height) * 1.2 * nearLine + pressed * 0.6)));
      });
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor!.needsUpdate = true;
    },
  };
  return { view, extraBeat };
}
