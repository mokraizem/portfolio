// Whether things may move. The pause button's choice is kept for the next page and visit.
const KEY = 'movement';
const saved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

const choice = saved();
/** True when the visitor asked for less movement, or when the device is too slow for it. */
export let still = choice ? choice === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;

const listeners: (() => void)[] = [];
export const onMovementChange = (listener: () => void) => void listeners.push(listener);

export function setStill(value: boolean, remember = false) {
  still = value;
  if (remember) {
    try {
      localStorage.setItem(KEY, value ? 'off' : 'on');
    } catch {
      // Storage is blocked: the choice then lasts for this page only.
    }
  }
  listeners.forEach((listener) => listener());
}
