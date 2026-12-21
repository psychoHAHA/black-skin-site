import Swiper from 'swiper';

const teamSlider = document.querySelector('.team__slider');

if (teamSlider) {
  new Swiper(teamSlider, {
    slidesPerView: 1,
    spaceBetween: 16,
    breakpoints: {
      769: {
        slidesPerView: 4,
        spaceBetween: 24,
      },
    },
  });
}
