import type { Scene } from '../three/stage';
import { onMovementChange, still } from './motion-setting';

/**
 * Swaps a section's still picture for its 3D scene, shortly before it is reached.
 * Buttons with `data-action` call the scene's method of that name.
 * Returns a function that hands the scene over once it is there.
 */
export function mount<Made extends { view: Scene }>(name: string, make: () => Promise<Made>) {
  const host = document.querySelector<HTMLElement>(`[data-scene="${name}"]`)!;
  const buttons = host.closest('header, article, section, main')!.querySelectorAll<HTMLButtonElement>('[data-action]');

  async function load() {
    const [{ show }, made] = await Promise.all([
      import('../three/stage'),
      // The scenes write on canvases, which do not wait for a font by themselves.
      document.fonts.load('800 62px "Alexandria Variable"').then(make),
    ]);
    const { settle } = show(host, made.view);
    host.querySelector('picture')!.style.visibility = 'hidden';
    return { made, settle };
  }

  let scene: ReturnType<typeof load> | undefined;
  const ready = () =>
    (scene ??= load().catch((error) => {
      // Without WebGL the still picture stays, and these buttons would do nothing.
      buttons.forEach((button) => (button.hidden = true));
      throw error;
    }));

  async function use(change: (made: Made) => void) {
    const { made, settle } = await ready();
    change(made);
    settle();
  }

  buttons.forEach((button) =>
    button.addEventListener('click', () =>
      use((made) => (made as unknown as Record<string, () => void>)[button.dataset.action!]()),
    ),
  );

  let watching = false;
  const begin = () => {
    if (still || watching) return;
    watching = true;
    const watch = () =>
      new IntersectionObserver(
        (entries, observer) => {
          if (!entries.at(-1)!.isIntersecting) return;
          observer.disconnect();
          setTimeout(() => ready().catch(console.warn), 200);
        },
        { rootMargin: '600px' },
      ).observe(host);
    if (document.readyState === 'complete') watch();
    else addEventListener('load', watch, { once: true });
  };
  begin();
  onMovementChange(begin);
  return use;
}
