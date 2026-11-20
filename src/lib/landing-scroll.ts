type Tick = (time: number) => void;

const subscribers = new Set<Tick>();
let raf = 0;

/** One rAF loop for the landing page. Scroll driven components write styles directly. */
export function startLandingScroll(): () => void {
  const loop = (time: number) => {
    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    cancelAnimationFrame(raf);
    subscribers.clear();
  };
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  return () => subscribers.delete(fn);
}
