import 'swiper/css';
import 'swiper/css/pagination';
import '../scss/style.scss';
import './slider.js';
import './portfolio.js';
import './about.js';
import { Modals } from './modals.js';

document.documentElement.classList.add('js');

const header = document.querySelector('.header');

if (header) {
  const menuToggle = header.querySelector('.header__toggle');
  const mobileMenu = header.querySelector('.header__mobile-menu');

  if (menuToggle && mobileMenu) {
    const setMenuOpen = (isOpen) => {
      header.classList.toggle('is-menu-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      mobileMenu.inert = !isOpen;
      Modals.syncScrollLock();
    };

    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a, [data-modal-id]')) setMenuOpen(false);
    });

    document.addEventListener('click', (event) => {
      if (menuToggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }
}

const preloader = document.querySelector('#preloader');

if (preloader) {
  const root = document.documentElement;
  root.classList.remove('is-loading');
  Modals.lockScroll();
  root.classList.add('is-loading');

  let isClosing = false;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minimumDisplayTime = reduceMotion ? 0 : 900;
  const exitDuration = reduceMotion ? 0 : 920;
  const startedAt = performance.now();
  const introImage = document.querySelector('.intro__image img');

  const waitForImage = (image) => {
    if (!image || image.complete) return Promise.resolve();

    return new Promise((resolve) => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    });
  };

  const closePreloader = () => {
    if (isClosing) return;
    isClosing = true;

    const remainingTime = Math.max(0, minimumDisplayTime - (performance.now() - startedAt));

    window.setTimeout(() => {
      preloader.classList.add('is-leaving');
      preloader.setAttribute('aria-hidden', 'true');

      window.setTimeout(() => {
        preloader.hidden = true;
        root.classList.remove('is-loading');
        Modals.unlockScroll();
      }, exitDuration);
    }, remainingTime);
  };

  const pageReady = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

  Promise.all([pageReady, waitForImage(introImage)]).then(closePreloader);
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
