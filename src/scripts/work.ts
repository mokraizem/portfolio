// The seven project scenes, on the home page and on their own pages.
import type { Load } from '../three/van';
import { mount } from './mount';

const has = (name: string) => document.querySelector(`[data-scene="${name}"]`);

export const house = has('house') && mount('house', async () => (await import('../three/house')).createHouse());

export const market =
  has('market') &&
  mount('market', async () => {
    const orders = document.querySelectorAll<HTMLElement>('[data-order]');
    const { createMarket } = await import('../three/market');
    const market = await createMarket((count) => orders.forEach((order, i) => (order.hidden = i >= count)));
    // On its own page the street is already in view, so there is no way to scroll past it.
    if (document.getElementById('work')) {
      const { onScroll } = await import('./scroll');
      onScroll('market', 'top 85%', 'bottom 15%', (_, change) => market.scroll(change));
    }
    return market;
  });

export const saleroom =
  has('saleroom') && mount('saleroom', async () => (await import('../three/saleroom')).createSaleroom());

let load: ((load: Load) => void) | undefined;
/** Hears what is in the van, and what blocks each stop. */
export const onLoad = (listener: typeof load) => void (load = listener);

export const van =
  has('van') && mount('van', async () => (await import('../three/van')).createVan((now) => load?.(now)));

export const pulse = has('pulse') && mount('pulse', async () => (await import('../three/pulse')).createPulse());

export const bowl = has('bowl') && mount('bowl', async () => (await import('../three/bowl')).createBowl());

let tell: ((moment: number) => void) | undefined;
/** Hears which of the eight moments of Christmas Eve the clock is going to. */
export const onMoment = (listener: typeof tell) => void (tell = listener);

export const evening =
  has('window') &&
  mount('window', async () => {
    const { createWindow } = await import('../three/window');
    const evening = await createWindow((moment) => tell?.(moment));
    // Scrolling moves the clock on the real page as well. On its own page here, the slider does it.
    if (document.getElementById('work')) {
      const { onScroll } = await import('./scroll');
      onScroll('window', 'top 60%', 'bottom 40%', (_, change) => evening.scroll(change));
    }
    return evening;
  });
