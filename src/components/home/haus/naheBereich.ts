export type GsapModule = typeof import("@/lib/motion/gsap");

/**
 * Section lifecycle for scroll animations: `build` runs once the section is within half a viewport
 * (GSAP is loaded only then), and its returned cleanup runs when the section is far away again.
 * Returns the teardown for the effect.
 */
export function nearViewport(root: HTMLElement, build: (gsap: GsapModule) => () => void, onNear?: (near: boolean) => void) {
  let kill: (() => void) | null = null;
  let near = false;
  let gone = false;
  let loading = false;

  const start = async () => {
    if (kill || loading) return;
    loading = true;
    const mod = await import("@/lib/motion/gsap");
    loading = false;
    if (gone || !near || kill) return;
    kill = build(mod);
  };
  const stop = () => {
    kill?.();
    kill = null;
  };

  const io = new IntersectionObserver(
    (entries) => {
      near = entries[entries.length - 1]?.isIntersecting ?? false;
      onNear?.(near);
      if (near) void start();
      else stop();
    },
    { rootMargin: "50% 0px" },
  );
  io.observe(root);

  return () => {
    gone = true;
    io.disconnect();
    onNear?.(false);
    stop();
  };
}
