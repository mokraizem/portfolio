// The four project scenes, on the home page and on their own pages.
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

export const pulse = has('pulse') && mount('pulse', async () => (await import('../three/pulse')).createPulse());

export const bowl = has('bowl') && mount('bowl', async () => (await import('../three/bowl')).createBowl());
