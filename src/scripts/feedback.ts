// Press and hover feedback for every button. This is Motion's one job on the site.
import { hover, press } from 'motion';
import { animate } from 'motion/mini';
import { still } from './motion-setting';

if (!still) {
  const scale = (element: Element, to: number) =>
    animate(element, { transform: `scale(${to})` }, { duration: 0.18, ease: 'easeOut' });
  hover('.button', (element) => {
    scale(element, 1.04);
    return () => scale(element, 1);
  });
  press('.button', (element) => {
    scale(element, 0.95);
    return () => scale(element, element.matches(':hover') ? 1.04 : 1);
  });
}
