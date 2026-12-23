// The stitched band: rows of triangles around nested diamonds, 37 stitches high.
import * as THREE from 'three';
import { palette, type Color } from './stage';

const HEIGHT = 37;
const distance = (at: number, repeat: number) => Math.abs((((at % repeat) + repeat) % repeat) - repeat / 2);

/** Which of the four threads makes this stitch, or -1 for none. */
function thread(x: number, y: number): number {
  if (y === 0) return 0;
  if (y < 5) return y - 1 <= 3 - distance(x, 8) ? 2 : -1;
  if (y >= HEIGHT - 5) return thread(x, HEIGHT - 1 - y);
  const ring = distance(x, 26) + Math.abs(y - 18);
  if (ring <= 2) return 2;
  if (ring <= 3) return -1;
  if (ring <= 6) return 1;
  if (ring <= 7) return -1;
  if (ring <= 10) return 0;
  if (ring <= 13) return -1;
  if (ring <= 16) return 3;
  return ring <= 17 ? -1 : 1;
}

/** Draws `count` columns of cross-stitches, each `size` pixels wide. */
export function drawBand(ink: CanvasRenderingContext2D, top: number, count: number, size: number, threads: Color[]) {
  const arm = size * 0.38;
  ink.save();
  ink.lineCap = 'round';
  ink.lineWidth = size * 0.34;
  const line = (x: number, y: number, rise: number, color: string) => {
    ink.strokeStyle = color;
    ink.beginPath();
    ink.moveTo(x - arm, y + rise);
    ink.lineTo(x + arm, y - rise);
    ink.stroke();
  };
  for (let row = 0; row < HEIGHT; row++) {
    for (let column = 0; column < count; column++) {
      const used = thread(column - (count >> 1) + 13, row);
      if (used < 0) continue;
      const x = (column + 0.5) * size;
      const y = top + (row + 0.5) * size;
      const color = palette[threads[used]];
      line(x, y, arm, color);
      line(x, y, arm, 'rgba(0,0,0,.14)');
      line(x, y, -arm, color);
    }
  }
  ink.restore();
}

/** A material with the band running around it `repeats` times. */
export function bandMaterial(ground: Color, threads: Color[], repeats: number) {
  const size = 8;
  const columns = 104;
  const canvas = document.createElement('canvas');
  canvas.width = columns * size;
  canvas.height = (HEIGHT + 8) * size;
  const ink = canvas.getContext('2d')!;
  ink.fillStyle = palette[ground];
  ink.fillRect(0, 0, canvas.width, canvas.height);
  drawBand(ink, 4 * size, columns, size, threads);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.x = repeats;
  map.anisotropy = 8;
  return new THREE.MeshPhysicalMaterial({ map, roughness: 0.6, side: THREE.DoubleSide });
}
