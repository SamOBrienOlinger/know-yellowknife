// Play once after the original image is ready, following the Saggart sunrise pattern.
const scene = document.querySelector('.hero-illustration[data-aurora-state]');
const overlay = scene?.querySelector('.hero-aurora-overlay');
const still = scene?.querySelector('img');

if (scene && overlay && still) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const forcedColors = window.matchMedia('(forced-colors: active)');
  let settled = false;
  let timer;

  const finish = (state = 'complete') => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    overlay.setAttribute('hidden', '');
    scene.classList.remove('aurora-running');
    scene.dataset.auroraState = state;
    motion.removeEventListener('change', preferenceChanged);
    forcedColors.removeEventListener('change', preferenceChanged);
    document.removeEventListener('visibilitychange', visibilityChanged);
    window.removeEventListener('pagehide', pageHidden);
    overlay.removeEventListener('animationend', animationEnded);
  };
  const preferenceChanged = () => {
    if (motion.matches || forcedColors.matches) finish('skipped');
  };
  const pageHidden = () => finish('skipped');
  const animationEnded = event => {
    if (event.target === overlay && event.animationName === 'kyk-aurora-sky') finish();
  };
  const start = () => {
    if (settled || document.hidden) return;
    if (motion.matches || forcedColors.matches ||
        getComputedStyle(overlay).position !== 'absolute') return finish('skipped');
    overlay.removeAttribute('hidden');
    // Establish the revealed, transparent HTML layer before starting the animations.
    // This avoids display-to-animation coalescing differences in WebKit.
    overlay.getBoundingClientRect();
    scene.classList.add('aurora-running');
    scene.dataset.auroraState = 'running';
    // CSS restores daylight at 2500ms even if an animationend event is lost.
    timer = setTimeout(() => finish(), 2800);
  };
  let ready = false;
  const visibilityChanged = () => {
    if (document.hidden && scene.dataset.auroraState === 'running') finish('skipped');
    else if (!document.hidden && ready) start();
  };

  overlay.addEventListener('animationend', animationEnded);
  motion.addEventListener('change', preferenceChanged);
  forcedColors.addEventListener('change', preferenceChanged);
  document.addEventListener('visibilitychange', visibilityChanged);
  window.addEventListener('pagehide', pageHidden, { once: true });

  if (motion.matches || forcedColors.matches) finish('skipped');
  else still.decode().then(() => {
    if (settled) return;
    ready = true;
    start();
  }).catch(() => finish('skipped'));
}
