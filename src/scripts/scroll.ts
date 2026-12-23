// Everything tied to scrolling: GSAP says how far, Lenis makes the mouse wheel smooth.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onStop, still } from './motion-setting';

gsap.registerPlugin(ScrollTrigger);

if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const { default: Lenis } = await import('lenis');
  const lenis = new Lenis({ anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((seconds) => lenis.raf(seconds * 1000));
  gsap.ticker.lagSmoothing(0);
}

/** Reports how far a scene has been scrolled, from 0 to 1, and the change since the last report. */
export function onScroll(
  name: string,
  start: string,
  end: string,
  report: (progress: number, change: number) => void,
) {
  if (still) return report(1, 0);
  let last = 0;
  const update = ({ progress }: ScrollTrigger) => {
    report(progress, progress - last);
    last = progress;
  };
  // The refresh reports a scene that is already part of the way through when it is added.
  const trigger = ScrollTrigger.create({ trigger: `[data-scene="${name}"]`, start, end, onUpdate: update, onRefresh: update });
  onStop(() => {
    trigger.kill();
    report(1, 0);
  });
}
