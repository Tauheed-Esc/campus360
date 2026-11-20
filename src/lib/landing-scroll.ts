type Tick = (time: number) => void;
type Direction = "down" | "up";

type AutoScroll = {
  direction: Direction;
  onStop?: () => void;
  reachedEnd: boolean;
};

const AUTO_SCROLL_SPEED = 0.78;

const subscribers = new Set<Tick>();
let raf = 0;
let target = 0;
let current = 0;
let lastSet = 0;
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
  if (invokeCallback) callback?.();
}

function onWheel(event: WheelEvent) {
  if (event.ctrlKey || event.metaKey) return;
  if (reducedMotion) return;

  const node = event.target as HTMLElement | null;
  if (node?.closest("input, textarea, select, [data-native-scroll]")) return;

  event.preventDefault();
  stopAuto();

  let delta = event.deltaY;
  if (event.deltaMode === 1) delta *= 16;
  if (event.deltaMode === 2) delta *= window.innerHeight;

  target = clamp(target + delta * 0.9, 0, maxScroll());
}

function onTouchStart() {
  stopAuto();
}

function onNativeScroll() {
  const y = window.scrollY;
  if (Math.abs(y - lastSet) > 2) {
    stopAuto();
    target = y;
    current = y;
  }
}

function attachListeners() {
  if (listenersAttached) return;
  window.addEventListener("wheel", onWheel, { passive: false });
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

/** One rAF loop for the landing page. Scroll driven sections write styles directly. */
export function startLandingScroll(reduced = false): () => void {
  reducedMotion = reduced;
  attachListeners();

  target = window.scrollY;
  current = target;
  lastSet = target;

  const loop = (time: number) => {
    const max = maxScroll();

    if (auto) {
      const step = (reducedMotion ? 90 : 16) * AUTO_SCROLL_SPEED;
      target = clamp(
        target + (auto.direction === "down" ? step : -step),
        0,
        max
      );
      auto.reachedEnd =
        auto.direction === "down" ? target >= max - 1 : target <= 1;
    }

    if (!reducedMotion) {
      if (Math.abs(target - current) > 0.2) {
        current += (target - current) * 0.12;
        if (Math.abs(target - current) < 0.4) current = target;
      } else {
        current = target;
      }

      if (Math.abs(current - window.scrollY) > 0.5) {
        lastSet = current;
        window.scrollTo(0, current);
      }
    } else {
      current = target;
      lastSet = current;
      if (Math.abs(window.scrollY - current) > 1) {
        window.scrollTo(0, current);
      }
    }

    if (auto?.reachedEnd && Math.abs(current - target) < 1.5) {
      stopAuto();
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
  target = window.scrollY;
  current = window.scrollY;
  auto = { direction, onStop, reachedEnd: false };
}

export function stopAutoScroll() {
  stopAuto();
}

export function scrollToHash(hash: string) {
  stopAuto();

  if (hash === "#top") {
    target = 0;
    if (reducedMotion) {
      current = 0;
      window.scrollTo(0, 0);
    }
    history.replaceState(null, "", " ");
    return;
  }

  const node = document.querySelector<HTMLElement>(hash);
  if (!node) return;

  const offset = node.getBoundingClientRect().top + window.scrollY - 76;
  target = clamp(offset, 0, maxScroll());
  if (reducedMotion) {
    current = target;
    window.scrollTo(0, target);
  }
  history.replaceState(null, "", hash);
}
