const aboutSection = document.querySelector('.about');

if (aboutSection) {
  if (!('IntersectionObserver' in window)) {
    aboutSection.classList.add('is-visible');
  } else {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(aboutSection);
  }
}
