type Tick = (time: number) => void;
type Direction = "down" | "up";

type AutoScroll = {
  direction: Direction;
  onStop?: () => void;
};

const AUTO_SCROLL_SPEED = 0.78;

const subscribers = new Set<Tick>();
let raf = 0;
let lastSet = 0;
let lastAutoTime = 0;
let reducedMotion = false;
let auto: AutoScroll | null = null;
let listenersAttached = false;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const maxScroll = () =>
  Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

function stopAuto(invokeCallback = true) {
  if (!auto) return;
  const callback = auto.onStop;
  auto = null;
  lastAutoTime = 0;
  if (invokeCallback) callback?.();
}

function onWheel() {
  stopAuto();
}

function onTouchStart() {
  stopAuto();
}

function onNativeScroll() {
  const y = window.scrollY;
  if (Math.abs(y - lastSet) > 2) {
    stopAuto();
  }
  lastSet = y;
}

function attachListeners() {
  if (listenersAttached) return;
  window.addEventListener("wheel", onWheel, { passive: true });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  listenersAttached = true;
}

function detachListeners() {
  if (!listenersAttached) return;
  window.removeEventListener("wheel", onWheel);
  window.removeEventListener("touchstart", onTouchStart);
  window.removeEventListener("scroll", onNativeScroll);
  listenersAttached = false;
}

/** One rAF loop for the landing page. Native scrolling handles all user input. */
export function startLandingScroll(reduced = false): () => void {
  reducedMotion = reduced;
  attachListeners();

  lastSet = window.scrollY;

  const loop = (time: number) => {
    if (auto) {
      const max = maxScroll();
      const delta = lastAutoTime ? Math.min(32, time - lastAutoTime) : 16;
      lastAutoTime = time;
      const speed = reducedMotion ? 5.6 : 1;
      const step = delta * speed * AUTO_SCROLL_SPEED;
      const y = window.scrollY;
      const next = clamp(
        y + (auto.direction === "down" ? step : -step),
        0,
        max
      );

      const reachedEnd =
        auto.direction === "down" ? next >= max - 1 : next <= 1;

      lastSet = next;
      window.scrollTo(0, next);

      if (reachedEnd) stopAuto();
    }

    subscribers.forEach((fn) => fn(time));
    raf = requestAnimationFrame(loop);
  };

  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    stopAuto(false);
    detachListeners();
  };
}

export function onFrame(fn: Tick): () => void {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}

export function startAutoScroll(
  direction: Direction,
  onStop?: () => void
) {
  stopAuto(false);
  lastSet = window.scrollY;
  auto = { direction, onStop };
}

export function stopAutoScroll() {
  stopAuto();
}

export function scrollToHash(hash: string) {
  stopAuto();

  if (hash === "#top") {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    history.replaceState(null, "", " ");
    return;
  }

  const node = document.querySelector<HTMLElement>(hash);
  if (!node) return;

  const offset = node.getBoundingClientRect().top + window.scrollY - 76;
  window.scrollTo({
    top: clamp(offset, 0, maxScroll()),
    behavior: reducedMotion ? "auto" : "smooth",
  });
  history.replaceState(null, "", hash);
}
