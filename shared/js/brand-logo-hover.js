// Keep the wordmark sharp with a short, restrained hover response.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function emphasize(event) {
  if (document.documentElement.dataset.site !== 'ceosuite' || reduced.matches) return;
  if (event.type === 'pointerover' && event.pointerType !== 'mouse') return;
  const link = event.target.closest('header .logo > a,header .site-logo');
  if (!link || link.contains(event.relatedTarget)) return;
  const logo = link.querySelector('img:not(.transparent-logo)');
  if (!logo) return;
  for (const animation of logo.getAnimations()) animation.cancel();
  logo.animate([{ opacity: 1 }, { opacity: .85 }, { opacity: 1 }], {
    duration: 280,
    easing: 'ease-out'
  });
}
document.addEventListener('pointerover', emphasize);
document.addEventListener('focusin', emphasize);
