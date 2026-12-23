/** True when the visitor asked for less movement, or when the device is too slow for it. */
export let still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const whenStopped: (() => void)[] = [];

/** Runs `finish` if movement stops later, for anything that would be left half done. */
export const onStop = (finish: () => void) => void whenStopped.push(finish);

export function stopMovement() {
  still = true;
  whenStopped.splice(0).forEach((finish) => finish());
}
