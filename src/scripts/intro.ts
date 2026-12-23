import { mount } from './mount';

const spoken = document.querySelector<HTMLElement>('[data-answer]')!;
mount('machine', async () =>
  (await import('../three/machine')).createMachine((answer) => (spoken.textContent = answer)),
);
