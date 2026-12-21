import 'swiper/css';
import '../scss/style.scss';
import './slider.js';
import './portfolio.js';
import './about.js';

document.documentElement.classList.add('js');

const header = document.querySelector('.header');

const preloader = document.querySelector('#preloader');

if (preloader) {
  document.documentElement.classList.add('is-loading');

  let isClosing = false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minimumDisplayTime = reduceMotion ? 0 : 900;
  const exitDuration = reduceMotion ? 0 : 920;
  const startedAt = performance.now();

  const closePreloader = () => {
    if (isClosing) return;
    isClosing = true;

    const remainingTime = Math.max(0, minimumDisplayTime - (performance.now() - startedAt));

    window.setTimeout(() => {
      preloader.classList.add('is-leaving');
      preloader.setAttribute('aria-hidden', 'true');

      window.setTimeout(() => {
        preloader.hidden = true;
        document.documentElement.classList.remove('is-loading');
      }, exitDuration);
    }, remainingTime);
  };

  if (document.readyState === 'complete') {
    closePreloader();
  } else {
    window.addEventListener('load', closePreloader, { once: true });
    window.setTimeout(closePreloader, 4500);
  }
}

if (header) {
  const updateHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });
}

const revealSections = document.querySelectorAll('.intro, .team, .footer');

if (!('IntersectionObserver' in window)) {
  revealSections.forEach((section) => section.classList.add('is-visible'));
} else {
  const revealOffset = Math.round(window.innerHeight * 0.35);
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: `0px 0px -${revealOffset}px 0px`,
      threshold: 0.05,
    },
  );

  revealSections.forEach((section) => revealObserver.observe(section));
}
