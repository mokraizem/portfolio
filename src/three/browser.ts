import { box, joined, material } from './stage';

/** A browser window on a stand. */
export function browser() {
  const paper = material('paper');
  const red = material('red');
  return joined(
    box(1.7, 1.15, 0.14, material('pink'), [0, 0.95, 0]),
    box(1.7, 0.22, 0.17, red, [0, 1.42, 0.01]),
    box(0.75, 0.13, 0.17, paper, [-0.3, 1.08, 0.02]),
    box(1.2, 0.13, 0.17, paper, [-0.08, 0.86, 0.02]),
    box(0.45, 0.2, 0.18, red, [-0.45, 0.6, 0.02]),
    box(0.9, 0.1, 0.5, paper, [0, 0.05, 0]),
    box(0.16, 0.4, 0.12, paper, [0, 0.25, -0.03]),
  );
}
