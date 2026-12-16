/** Progressive enhancement for static homepage content only.
 * Never hides content before intersection, changes layout, or scrolls the page.
 * Interactive product cards, dialogs, sticky header and checkout are not targets.
 */
const headingSelector = [
  '.usp-text',
  '.shop-category-heading > div:first-child',
  '.editor-picks .section-heading > div:first-child',
  '.best-sellers-heading > div:first-child',
  '.shop-look-heading > div:first-child',
  '.recently-viewed-heading > div:first-child',
  '.story-strip > div > .eyebrow',
  '.story-strip > div > h2',
  '.story-strip > div > p',
].join(',');
const imageSelector = '.shop-category-card .shop-category-media, .story-strip > img';
const selector = `${headingSelector}, ${imageSelector}`;

export function installScrollReveal(root: HTMLElement): () => void {
  if (typeof IntersectionObserver === 'undefined' ||
      typeof MutationObserver === 'undefined' ||
      typeof Element.prototype.animate !== 'function' ||
      typeof window.matchMedia !== 'function') return () => {};

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet<HTMLElement>();
  const pending = new Set<HTMLElement>();
  const running = new Map<HTMLElement, Animation>();
  let stopped = false;

  function cancelAnimation(element: HTMLElement) {
    const animation = running.get(element);
    if (!animation) return;
    running.delete(element);
    animation.onfinish = null;
    animation.oncancel = null;
    animation.cancel();
  }

  function reveal(element: HTMLElement) {
    if (preference.matches || stopped || !root.contains(element)) return;
    const image = element.matches(imageSelector);
    // Category thumbnails stagger in DOM order, with a bounded delay.
    const siblings = element.closest('.shop-category-grid');
    const index = siblings ? Array.from(siblings.querySelectorAll('.shop-category-media')).indexOf(element) : 0;
    const delay = Math.min(Math.max(index, 0) * 30, 120);
    const frames: Keyframe[] = image
      ? [{ opacity: .72, clipPath: 'inset(0 0 7% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0% 0)' }]
      : [{ opacity: .68, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }];
    // No fill-forwards: release transform/clip-path/stacking context at the end.
    const animation = element.animate(frames, {
      duration: image ? 420 : 320,
      delay,
      easing: 'cubic-bezier(.22, 1, .36, 1)',
      fill: 'backwards',
    });
    running.set(element, animation);
    animation.onfinish = () => { if (running.get(element) === animation) cancelAnimation(element); };
    animation.oncancel = () => { if (running.get(element) === animation) running.delete(element); };
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      if (!entry.isIntersecting || !pending.has(element)) continue;
      observer.unobserve(element);
      pending.delete(element);
      seen.add(element);
      reveal(element);
    }
  }, { threshold: 0.01 });

  function scan() {
    if (stopped) return;
    for (const element of pending) {
      if (!root.contains(element)) { observer.unobserve(element); pending.delete(element); }
    }
    for (const element of running.keys()) {
      if (!root.contains(element)) cancelAnimation(element);
    }
    if (preference.matches) return;
    for (const element of root.querySelectorAll<HTMLElement>(selector)) {
      if (seen.has(element) || pending.has(element)) continue;
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      // Leave initially visible (and already passed) content alone, including
      // newly rendered results after a filter or an API response.
      if (rect.top < window.innerHeight) { seen.add(element); continue; }
      pending.add(element);
      observer.observe(element);
    }
  }

  const mutation = new MutationObserver(scan);
  mutation.observe(root, { childList: true, subtree: true });
  function onPreferenceChange() {
    if (preference.matches) {
      observer.disconnect();
      pending.clear();
      for (const element of running.keys()) cancelAnimation(element);
    } else scan();
  }
  preference.addEventListener('change', onPreferenceChange);
  scan();

  return () => {
    stopped = true;
    observer.disconnect();
    mutation.disconnect();
    preference.removeEventListener('change', onPreferenceChange);
    pending.clear();
    for (const element of running.keys()) cancelAnimation(element);
  };
}
