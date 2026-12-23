import * as THREE from 'three';

export function cogGeometry() {
  const outline = new THREE.Shape();
  for (let i = 0; i < 40; i++) {
    const angle = (i / 40) * Math.PI * 2;
    const radius = i % 4 < 2 ? 0.92 : 0.72;
    outline[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  outline.holes.push(new THREE.Path().absarc(0, 0, 0.27, 0, Math.PI * 2, true));
  return new THREE.ExtrudeGeometry(outline, {
    depth: 0.3,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 2,
  }).translate(0, 0, -0.15);
}
