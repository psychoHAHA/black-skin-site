import Swiper from 'swiper';
import { Navigation, Pagination } from 'swiper/modules';

const teamSlider = document.querySelector('.team__slider');
const portfolioSlider = document.querySelector('.portfolio__slider');

const paginationOptions = (slider) => ({
  el: slider?.querySelector('.slider-pagination'),
  clickable: true,
  dynamicBullets: true,
  dynamicMainBullets: 3,
});

const initializeSlider = (slider, controls, options) => {
  if (!slider || !controls) return;

  const swiper = new Swiper(slider, {
    modules: [Navigation, Pagination],
    watchOverflow: true,
    navigation: {
      prevEl: controls.querySelector('.slider-controls__button--prev'),
      nextEl: controls.querySelector('.slider-controls__button--next'),
    },
    ...options,
  });

  const updateControlsVisibility = () => {
    controls.hidden = swiper.isLocked;
  };

  swiper.on('lock', updateControlsVisibility);
  swiper.on('unlock', updateControlsVisibility);
  updateControlsVisibility();
};

initializeSlider(teamSlider, document.querySelector('[data-slider-controls="team"]'), {
  slidesPerView: 1.12,
  spaceBetween: 16,
  pagination: paginationOptions(teamSlider),
  breakpoints: {
    769: {
      slidesPerView: 4,
      spaceBetween: 24,
      pagination: {
        enabled: false,
      },
    },
  },
});

initializeSlider(portfolioSlider, document.querySelector('[data-slider-controls="portfolio"]'), {
  slidesPerView: 1.08,
  spaceBetween: 18,
  breakpoints: {
    601: {
      slidesPerView: 2,
      spaceBetween: 20,
    },
    769: {
      slidesPerView: 2,
      spaceBetween: 20,
      pagination: {
        enabled: false,
      },
    },
    1201: {
      slidesPerView: 3,
      spaceBetween: 24,
      pagination: {
        enabled: false,
      },
    },
  },
  pagination: paginationOptions(portfolioSlider),
});
