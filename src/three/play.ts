import { animate, type AnimationParams, type TargetsParam } from 'animejs';
import { still } from '../scripts/motion-setting';

/** Plays a one-off animation, or jumps to its end when movement is off. */
export function play(target: TargetsParam, values: AnimationParams) {
  const animation = animate(target, values);
  if (still) animation.complete();
  return animation;
}
